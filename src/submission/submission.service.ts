import { Injectable, Logger } from '@nestjs/common'; // Import Logger
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SUBMISSION_STATUS } from '@prisma/client';
import { PrismaService } from 'src/app-prisma/prisma.service';
import {
  PERPAGE_ITEMS,
  QUEUE_JOB_OPTIONS,
  SUBMISSION_INTENT,
  TXN_EMAIL_QUEUE,
} from 'src/constants';
import { AUDIT_ACTION, AUDIT_MODEL } from 'src/constants/audit';
import { EVENTS, JOBS } from 'src/constants/events';
import {
  convertXmlToJson,
  createNabilPaymentUrl,
  splitFullName,
} from 'src/utils';
import { createNabilOrder } from 'src/utils/nabil';
import { paginate } from 'src/utils/paginate';
import { Stripe } from 'stripe';
import {
  CreateSubmissionDto,
  GeneratePaymentUrlDto,
  ListMySubmissionDto,
  ListSubmissionDto,
  UpdateSubmissionDto,
  WalletPaymentDto,
} from './dto';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { UsersService } from 'src/users/users.service';
import { CUI } from 'src/user-management/decorator/current-user.decorator';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { TransactionService } from 'src/transaction/transaction.service';
import { PAYMENT_METHOD } from 'src/constants';
import { TXN_STATUS_ENUM } from 'src/constants/enum';
import { CreateTransactionDto } from 'src/common/common.dto';
import { v4 as uuidv4 } from 'uuid';
import { CountryService } from 'src/country/country.service';
const APP_URL = process.env.APP_WEB_URL;
const PAYMENT_SUCCESS_URL = APP_URL + '/payment-success';
const PAYMENT_CANCEL_URL = APP_URL + '/payment-cancel';
const PAYMENT_DECLINE_URL = APP_URL + '/payment-decline';

interface INabilOrder {
  TKKPG: {
    Response: {
      Operation: string;
      Status: string;
      Order: {
        OrderID: string;
        SessionID: string;
        URL: string;
      };
    };
  };
}

@Injectable()
export class SubmissionService {
  private readonly logger = new Logger(SubmissionService.name); // Create a logger instance
  private stripe: Stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private eWalletBalanceService: EwalletBalanceSerivce,
    @InjectQueue(TXN_EMAIL_QUEUE) private queue: Queue,
    private readonly userService: UsersService,
    private txnService: TransactionService, // <-- Inject TransactionService
    private countryService: CountryService,
  ) {}

  emitStripeSessionCreated(sessionData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.STRIPE_SESSION_CREATED, {
      action: AUDIT_ACTION.STRIPE_SESSION_CREATED,
      targetModel: AUDIT_MODEL.NONE,
      data: sessionData,
    });
  }

  getCountryByName(name: string) {
    return this.prisma.country.findUnique({
      where: {
        name: name,
      },
    });
  }

  async createStripeCheckoutSession(dto: GeneratePaymentUrlDto, cu?: CUI) {
    let visaAmount = dto.amount;
    const applyingFrom = await this.getCountryByName(dto.country);
    if (!applyingFrom) throw new Error('Country not found');
    const isAgent = await this.userService.findIsAgent(cu.uuid as string);
    if (isAgent) {
      const submission = await this.findOne(dto.submissionId);
      const visa = await this.getVisaDetails(submission.visaId);
      if (!visa) throw new Error('Visa not found');
      visaAmount = visa.agentPrice;
    }
    const session = await this.stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: applyingFrom.currency,
            product_data: {
              name: dto.description,
            },
            unit_amount: visaAmount * 100,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: PAYMENT_SUCCESS_URL,
      cancel_url: PAYMENT_CANCEL_URL,
      metadata: {
        productId: dto.submissionId,
      },
    });
    this.emitStripeSessionCreated(session);
    return session.url;
  }

  async getVisaDetails(visaId: string) {
    return this.prisma.visa.findUnique({ where: { uuid: visaId } });
  }

  async create(dto: CreateSubmissionDto, cu: CUI) {
    const { intent, ...rest } = dto;
    // Check if a draft submission already exists for this user and visa
    let rData = await this.prisma.submission.findFirst({
      where: {
        submittedBy: cu.uuid,
        visaId: rest.visaId,
        status: SUBMISSION_STATUS.DRAFT,
        hasPaid: false,
      },
    });

    // If no draft exists, create a new submission
    if (!rData) {
      rData = await this.prisma.submission.create({
        data: {
          ...rest,
          submittedBy: cu.uuid,
          lastUpdatedBy: cu.uuid,
        },
      });
      this.eventEmitter.emit(EVENTS.SUBMISSION_CREATED);
    } else {
      // Update existing draft with new data
      rData = await this.prisma.submission.update({
        where: { uuid: rData.uuid },
        data: {
          ...rest,
          lastUpdatedBy: cu.uuid,
        },
      });
    }

    const visa = await this.getVisaDetails(rData.visaId);
    if (!visa) throw new Error('Visa not found');
    let visaAmount = visa.price;
    const isAgent = await this.userService.findIsAgent(cu.uuid as string);

    if (isAgent || cu.roleId === 1) visaAmount = visa.agentPrice;

    if (intent === SUBMISSION_INTENT.NABIL_PAYMENT) {
      // For Nabil payment, we'll send email after webhook confirmation
      // The email will be sent from the webhook handler in app.service.ts
      return this.generateNabilPaymentUrl(
        {
          amount: visaAmount,
          submissionId: rData.uuid,
          description: visa.name,
        },
        cu,
      );
    }
    if (intent === SUBMISSION_INTENT.STRIPE_PAYMENT) {
      // For Stripe payment, we'll send email after webhook confirmation
      // The email will be sent from the webhook handler in app.service.ts
      return this.createStripeCheckoutSession(
        {
          amount: visaAmount,
          submissionId: rData.uuid,
          description: visa.name,
          country: visa.sourceCountry,
        },
        cu,
      );
    }
    if (intent === SUBMISSION_INTENT.WALLET_PAYMENT) {
      const walletResult = await this.walletPayment(
        {
          amount: visaAmount,
          submissionId: rData.uuid, // Pass submissionId to walletPayment
        },
        cu,
      );
      if (walletResult.success) {
        // Update the submission as paid and set status
        await this.prisma.submission.update({
          where: { uuid: rData.uuid },
          data: {
            hasPaid: true,
            status: SUBMISSION_STATUS.PENDING,
          },
        });

        // --- Create transaction record for wallet payment (just like Stripe/Nabil) ---
        const txnPayload: CreateTransactionDto = {
          txnId: uuidv4(),
          txnSource: PAYMENT_METHOD.WALLET,
          currency: visa.currency || 'NPR',
          customerId: cu.uuid,
          txnAmount: visaAmount,
          commisionAmount: 0, // Adjust if you have logic for this
          txnFee: 0, // Adjust if you have logic for this
          submissionId: rData.uuid,
          txnData: {
            paymentMethod: 'WALLET',
            walletPayment: walletResult,
            user: cu,
            visa: {
              name: visa.name,
              destination: visa.destinationCountry,
            },
          },
          status: TXN_STATUS_ENUM.SUCCESS,
        };
        await this.txnService.create(txnPayload);
        // --- End transaction record ---

        // Send email notification to user about successful payment and visa application
        const user = await this.getUserById(cu.uuid);
        if (user) {
          // Send visa applied email to user
          this.queue.add(
            JOBS.EMAIL.VISA_APPLIED,
            {
              customerName: user.name,
              email: user.email,
              visaType: visa.name,
              destination: visa.destinationCountry,
              applicationDate: new Date().toLocaleDateString(),
              referenceId: rData.uuid,
            },
            QUEUE_JOB_OPTIONS,
          );

          // Also notify admin about the payment
          this.queue.add(
            JOBS.EMAIL.NOTIFY_ADMIN,
            {
              name: user.name,
              email: user.email,
            },
            QUEUE_JOB_OPTIONS,
          );
        }
      }
      return walletResult;
    }
    return rData;
  }

  async findMySubmissions(query: ListMySubmissionDto, cu: CUI) {
    const { page, perPage, userId } = query;
    const isAgent = await this.userService.findIsAgent(cu.uuid);
    return paginate(
      this.prisma.submission,
      {
        where: {
          submittedBy: userId,
        },
        orderBy: { createdAt: 'desc' },
        include: {
          visa: {
            select: {
              name: true,
              type: true,
              currency: true,
              price: isAgent || cu.roleId === 1 ? undefined : true,
              agentPrice: isAgent || cu.roleId === 1 ? true : undefined,
            },
          },
        },
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  findAll(query: ListSubmissionDto) {
    const { page, perPage, name, phone, status, isPaid } = query;
    const filter = {} as any;

    if (status) filter.status = status;

    // ✅ Convert isPaid string to boolean
    if (isPaid?.toLowerCase() === 'paid') {
      filter.hasPaid = true;
    } else if (isPaid?.toLowerCase() === 'unpaid') {
      filter.hasPaid = false;
    }
    if (phone) {
      filter.phone = {
        contains: phone,
        mode: 'insensitive',
      };
    }

    if (name) {
      const { firstName, lastName } = splitFullName(name);
      if (firstName) {
        filter.firstName = {
          contains: firstName,
          mode: 'insensitive',
        };
      }
      if (lastName) {
        filter.lastName = {
          contains: lastName,
          mode: 'insensitive',
        };
      }
    }

    return paginate(
      this.prisma.submission,
      {
        where: filter,
        orderBy: { createdAt: 'desc' },
        include: {
          visa: {
            select: {
              name: true,
              type: true,
              currency: true,
              price: true,
            },
          },
          User: {
            select: {
              name: true,
            },
          },
        },
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  findOne(uuid: string) {
    return this.prisma.submission.findUnique({ where: { uuid } });
  }

  async update(uuid: string, dto: UpdateSubmissionDto) {
    const row = await this.findOne(uuid);
    if (!row) throw new Error('Submission not found!');
    const rData = await this.prisma.submission.update({
      where: { uuid },
      data: {
        ...dto,
        status: (dto.status as SUBMISSION_STATUS) || row.status,
      },
    });

    console.log('STATUS', rData.status);
    if (rData.status === SUBMISSION_STATUS.VISA_GRANTED) {
      const user = await this.getUserById(row.submittedBy);
      this.queue.add(
        JOBS.EMAIL.VISA_GRANTED,
        {
          email: user.email,
          name: user.name,
        },
        QUEUE_JOB_OPTIONS,
      );
    }
    this.eventEmitter.emit(EVENTS.SUBMISSION_UPDATED);
    return rData;
  }

  async getUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { uuid: userId },
      select: { email: true, name: true },
    });
  }

  async generateNabilPaymentUrl(dto: GeneratePaymentUrlDto, cu: CUI) {
    try {
      const isAgent = await this.userService.findIsAgent(cu.uuid as string);
      if (isAgent) {
        const submission = await this.findOne(dto.submissionId);
        const visa = await this.getVisaDetails(submission.visaId);
        if (!visa) throw new Error('Visa not found');
        dto.amount = visa.agentPrice;
      }
      this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_ORDER_REQUEST_CREATED, {
        action: AUDIT_ACTION.CREATE_NABIL_ORDER_REQUEST,
        targetModel: AUDIT_MODEL.NONE,
        data: dto,
      });
      const rData = await createNabilOrder(dto);
      console.log('OrderData', rData);
      this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_ORDER_RESPONSE_FETCHED, {
        action: AUDIT_ACTION.CREATE_NABIL_ORDER_RESPONSE,
        targetModel: AUDIT_MODEL.NONE,
        data: { xmlData: rData },
      });
      const jsonData = (await convertXmlToJson(rData)) as INabilOrder;
      console.log('NabilOrderJson', jsonData);
      return createNabilPaymentUrl(jsonData.TKKPG.Response.Order);
    } catch (err) {
      console.log('NabilErrror', err);
    }
  }

  async walletPayment(dto: WalletPaymentDto, cu: CUI) {
    try {
      this.logger.log(`Wallet payment initiated for user ${cu.uuid}`);
      let toBeReducedAmount = null;
      const isAgent = await this.userService.findIsAgent(cu.uuid as string);
      if (isAgent || cu.roleId === 1) {
        const submission = await this.findOne(dto.submissionId);
        const visa = await this.getVisaDetails(submission.visaId);
        if (!visa) throw new Error('Visa not found');
        toBeReducedAmount = visa.agentPrice;
      } else {
        toBeReducedAmount = dto.amount;
      }

      // ✅ Fetch VisaPackage to compare currency
      const submission = await this.prisma.submission.findUnique({
        where: { uuid: dto.submissionId },
        select: { visaId: true },
      });

      if (!submission) {
        return {
          success: false,
          message: 'Submission not found',
          redirectUrl: PAYMENT_DECLINE_URL,
        };
      }

      const visa = await this.getVisaDetails(submission.visaId);
      if (!visa) {
        return {
          success: false,
          message: 'Visa not found',
          redirectUrl: PAYMENT_DECLINE_URL,
        };
      }

      // ✅ Get user's wallet currency from their country
      const user = await this.prisma.user.findUnique({
        where: { uuid: cu.uuid },
        include: {
          Country: {
            select: { currency: true },
            take: 1,
          },
        },
      });

      let country = null;
      const extras = user.extras as any;
      if (extras?.countryId) {
        try {
          country = await this.countryService.findOne(extras.countryId);
        } catch (error) {
          console.warn(
            `Failed to fetch country data for countryId: ${extras.countryId}`,
            error,
          );
          // Continue without country data if fetch fails
        }
      }

      if (country.currency !== visa.currency) {
        return {
          success: false,
          message: `Wallet payment not available for this country`,
          redirectUrl: PAYMENT_DECLINE_URL,
        };
      }

      const eWalletBalance =
        await this.eWalletBalanceService.findWalletAndCreateIfNotExist(cu.uuid);

      const availableAmount = eWalletBalance.availableAmount;

      if (availableAmount < toBeReducedAmount) {
        this.logger.warn(`Insufficient wallet amount for user ${cu.uuid}`);
        return {
          success: false,
          message: 'Insufficient wallet amount',
          redirectUrl: PAYMENT_DECLINE_URL,
        };
      }

      eWalletBalance.availableAmount = availableAmount - toBeReducedAmount;

      this.logger.debug(
        `Updating e-wallet balance: ${JSON.stringify(eWalletBalance)}`,
      );

      await this.eWalletBalanceService.update(eWalletBalance);

      this.logger.log(
        `Wallet payment completed successfully for user ${cu.uuid}`,
      );

      return {
        success: true,
        message: 'Wallet payment completed successfully',
        redirectUrl: '/payment-success',
        walletBalanceBefore: availableAmount,
        walletBalanceAfter: eWalletBalance.availableAmount,
      };
    } catch (err) {
      console.log(`Ewallet Error: ${err.message}`, err.stack);
      return {
        success: false,
        message: `Ewallet Error: ${err.message}`,
        redirectUrl: PAYMENT_DECLINE_URL,
      };
    }
  }
}
