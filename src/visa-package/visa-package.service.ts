import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { BOOKING_STATUS, TXN_STATUS } from '@prisma/client';
import { Queue } from 'bull';
import { Response } from 'express';
import { PrismaService } from 'src/app-prisma/prisma.service';

import {
  BookingStatusUpdateDto,
  PaginationDto,
  TourBookingDto,
} from 'src/common/common.dto';
import {
  NABIL_ORDER_STATUS,
  PAYMENT_METHOD,
  PERPAGE_ITEMS,
  QUEUE_JOB_OPTIONS,
  SUBMISSION_INTENT,
  TXN_EMAIL_QUEUE,
} from 'src/constants';
import { AUDIT_ACTION, AUDIT_MODEL } from 'src/constants/audit';
import { TXN_STATUS_ENUM } from 'src/constants/enum';
import { EVENTS, JOBS } from 'src/constants/events';
import { CountryService } from 'src/country/country.service';
import { GeneratePaymentUrlDto, WalletPaymentDto } from 'src/submission/dto';
import { INabilOrder } from 'src/types';
import { CUI } from 'src/user-management/decorator/current-user.decorator';
import {
  capitalizeFirstLetter,
  convertXmlToJson,
  createNabilPaymentUrl,
  extractReferenceNumber,
  extractUserId,
  formatToISODate,
  generateSlug,
  generateUniqueId,
} from 'src/utils';
import { createNabilOrder, getNabilOrderStatus } from 'src/utils/nabil';
import { paginate } from 'src/utils/paginate';
import Stripe from 'stripe';
import {
  CreateVisaPackageDto,
  HomeListTourPackageDto,
  ListMyBookingsDto,
  ListRelatedPackagesDto,
} from './dto';
import { UsersService } from 'src/users/users.service';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { TransactionService } from 'src/transaction/transaction.service';

const API_URL = process.env.API_URL;
const APP_URL = process.env.APP_WEB_URL;

const PAYMENT_CANCEL_URL = APP_URL + '/payment-cancel';
const PAYMENT_SUCCESS_URL = APP_URL + '/payment-success';
const PAYMENT_DECLINE_URL = APP_URL + '/payment-decline';

const APPROVE_URL = `${API_URL}/visa-package/nabil-webhook`;
const CANCEL_URL = `${API_URL}/visa-package/nabil-webhook`;
const DECLINE_URL = `${API_URL}/visa-package/nabil-webhook`;

@Injectable()
export class VisaPackageService {
  private stripe: Stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private countryService: CountryService,
    @InjectQueue(TXN_EMAIL_QUEUE) private queue: Queue,
    private readonly usersService: UsersService,
    private readonly ewalletBalanceService: EwalletBalanceSerivce,
    private readonly txnService: TransactionService,
  ) {}

  async relatedVisaPackages(query: ListRelatedPackagesDto) {
    const { page, perPage, visaPackageId } = query;
    const row = await this.findOne(visaPackageId);
    if (!row) return null;
    return paginate(
      this.prisma.visaPackage,
      {
        where: {
          country: row.country,
          uuid: {
            not: visaPackageId,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: {
          Country: {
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

  findMyBookings(query: ListMyBookingsDto) {
    const { page, perPage, userId } = query;
    return paginate(
      this.prisma.tourBookings,
      {
        where: {
          bookedBy: userId,
        },
        orderBy: { createdAt: 'desc' },
        include: {
          TourPackage: {
            select: {
              name: true,
              uuid: true,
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

  async bookTourPackage(dto: TourBookingDto, cu: CUI) {
    const totalGuests = +dto.totalGuests;
    if (totalGuests < 1) throw new Error('Invalid number of guests!');
    if (totalGuests > 10) throw new Error('Maximum 10 guests allowed!');
    const row = await this.findOne(dto.tourPackageId);
    if (!row) throw new Error('Tour Package not found!');
    let packagePrice = row.price;
    const isAgent = await this.usersService.findIsAgent(cu.uuid);
    if (isAgent || cu.roleId === 1) packagePrice = row.agentPrice;

    const payload: any = {
      totalGuests: totalGuests,
      txnId: generateUniqueId(),
      referenceNumber: generateUniqueId(),
      currency: row.currency,
      amount: packagePrice * totalGuests,
      notes: dto.notes || '',
      guestDetails: {
        name: dto.guestDetails.name,
        email: dto.guestDetails.email,
        phone: dto.guestDetails.phone,
      },
      tourPackageId: dto.tourPackageId,
      bookedBy: dto.bookedBy,
      paymentMethod: PAYMENT_METHOD.NOT_AVAILABLE,
    };
    if (dto.preferredDate)
      payload.preferredDate = formatToISODate(dto.preferredDate);
    return this.createTourBookingTxn(payload);
  }

  async getCheckoutUrl(dto: GeneratePaymentUrlDto, cu: CUI) {
    debugger;
    switch (dto.intent) {
      case SUBMISSION_INTENT.NABIL_PAYMENT:
        return this.generateNabilCheckoutUrl(dto, cu);
      case SUBMISSION_INTENT.STRIPE_PAYMENT:
        return this.createStripeCheckoutSession(dto, cu);
      case SUBMISSION_INTENT.WALLET_PAYMENT:
        console.log('dto', dto);
        return this.walletPayment(dto, cu);
      default:
        throw new Error('Invalid payment intent');
    }
  }

  async createStripeCheckoutSession(dto: GeneratePaymentUrlDto, cu: CUI) {
    const tourPackageId = dto.submissionId;
    const visaPackage = await this.findOne(tourPackageId);
    const country = await this.countryService.findOne(visaPackage.country);
    let packagePrice = visaPackage.price;
    const isAgent = await this.usersService.findIsAgent(cu.uuid);
    if (isAgent || cu.roleId === 1) packagePrice = visaPackage.agentPrice;
    const session = await this.stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: country.currency,
            product_data: {
              name: dto.description,
            },
            unit_amount: packagePrice * 100,
          },
          quantity: dto.guests || 1,
        },
      ],
      mode: 'payment',
      success_url: PAYMENT_SUCCESS_URL,
      cancel_url: PAYMENT_CANCEL_URL,
      metadata: {
        productId: tourPackageId,
        intent: SUBMISSION_INTENT.BOOK_TOUR_PACKAGE,
        currentUserId: dto.currentUserId,
        referenceNumber: dto.referenceNumber,
      },
    });
    this.emitStripeSessionCreated(session);
    return session.url;
  }

  emitStripeSessionCreated(sessionData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.STRIPE_SESSION_CREATED, {
      action: AUDIT_ACTION.STRIPE_SESSION_CREATED,
      targetModel: AUDIT_MODEL.NONE,
      data: sessionData,
    });
  }

  // IMPORTANT! [tourPackageId = dto.submissionId];
  async generateNabilCheckoutUrl(dto: GeneratePaymentUrlDto, cu: CUI) {
    const totalGuests = +dto.guests || 1;
    const visaPackage = await this.findOne(dto.submissionId);
    if (!visaPackage) throw new Error('Visa Package not found!');
    const isAgent = await this.usersService.findIsAgent(cu.uuid);
    if (isAgent || cu.roleId === 1) {
      dto.amount = visaPackage.agentPrice * totalGuests;
    } else {
      dto.amount = visaPackage.price * totalGuests;
    }
    dto.approveUrl = APPROVE_URL;
    dto.cancelUrl = CANCEL_URL;
    dto.declineUrl = DECLINE_URL;
    this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_ORDER_REQUEST_CREATED, {
      action: AUDIT_ACTION.CREATE_NABIL_ORDER_REQUEST,
      targetModel: AUDIT_MODEL.TOUR_PACKAGE,
      data: dto,
    });
    const rData = await createNabilOrder(dto);
    this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_ORDER_RESPONSE_FETCHED, {
      action: AUDIT_ACTION.CREATE_NABIL_ORDER_RESPONSE,
      targetModel: AUDIT_MODEL.NONE,
      data: { xmlData: rData },
    });
    const jsonData = (await convertXmlToJson(rData)) as INabilOrder;
    if (!jsonData.TKKPG.Response.Order)
      throw new Error('Oops! This package is not available at the moment!');
    return createNabilPaymentUrl(jsonData.TKKPG.Response.Order);
  }

  emitPaymentOrderResponse(jsonData: any, xmlData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_ORDER_RESPONSE_FETCHED, {
      action: AUDIT_ACTION.NABIL_PAYMENT_RESPONSE,
      targetModel: AUDIT_MODEL.TOUR_PACKAGE,
      data: { jsonData, xmlData },
    });
  }

  emitOrderStatusResponse(rData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_STATUS_RESPONSE_CREATED, {
      action: AUDIT_ACTION.NABIL_STATUS_RESPONSE_CREATED,
      targetModel: AUDIT_MODEL.TOUR_PACKAGE,
      data: rData,
    });
  }

  notifyCustomerAndAdmin(customerName: string, email: string) {
    const customerInfo = { name: customerName, email };
    this.queue.add(
      JOBS.EMAIL.SEND_PAYMENT_TXN_MAIL,
      customerInfo,
      QUEUE_JOB_OPTIONS,
    );
    this.queue.add(JOBS.EMAIL.NOTIFY_ADMIN, customerInfo, QUEUE_JOB_OPTIONS);
  }

  async processNabilWebhookData(dto: any, res: Response) {
    console.log('Booking payment data from Nabil: ', dto);
    try {
      const jsonData = await convertXmlToJson(dto.xmlmsg);
      this.emitPaymentOrderResponse(jsonData, dto.xmlmsg);
      const { TranId, SessionId, OrderID, OrderDescription } = jsonData.Message;
      const rData = await getNabilOrderStatus(OrderID, SessionId);
      const { OrderStatus } = rData.Order;
      this.emitOrderStatusResponse(rData);
      const txnId = TranId ? TranId : generateUniqueId();

      const referenceNumber: string = extractReferenceNumber(OrderDescription); // submissionId mapped to tourPackageId
      const userId: string = extractUserId(OrderDescription);
      const txnPayload: BookingStatusUpdateDto = {
        txnId: txnId,
        txnData: jsonData.Message,
        txnStatus: TXN_STATUS.SUCCESS as TXN_STATUS_ENUM,
        status: BOOKING_STATUS.CONFIRMED,
        paymentMethod: PAYMENT_METHOD.STRIPE,
      };

      if (OrderStatus === NABIL_ORDER_STATUS.CANCELED) {
        return res.redirect(PAYMENT_CANCEL_URL);
      }
      if (OrderStatus === NABIL_ORDER_STATUS.DECLINED) {
        txnPayload.txnStatus = TXN_STATUS.FAILED as TXN_STATUS_ENUM;
        txnPayload.status = BOOKING_STATUS.PENDING;
        await this.updateTourBooking(referenceNumber, txnPayload);
        return res.redirect(PAYMENT_DECLINE_URL);
      }
      await this.updateTourBooking(referenceNumber, txnPayload);
      const customer = await this.getUserById(userId);
      this.notifyCustomerAndAdmin(customer.name, customer.email);
      return res.redirect(PAYMENT_SUCCESS_URL);
    } catch (err) {
      console.log('Booking Payment Error: ', err);
      throw new Error(err);
    }
  }

  updateTourBooking(referenceNumber: string, payload: BookingStatusUpdateDto) {
    return this.prisma.tourBookings.update({
      where: {
        referenceNumber: referenceNumber,
      },
      data: payload,
    });
  }

  getUserById(uuid: string) {
    return this.prisma.user.findUnique({
      where: {
        uuid,
      },
    });
  }

  createTourBookingTxn(dto: any) {
    return this.prisma.tourBookings.create({
      data: dto,
    });
  }

  getCountryById(uuid: string) {
    return this.prisma.country.findUnique({
      where: {
        uuid,
      },
    });
  }

  async create(dto: CreateVisaPackageDto) {
    const country = await this.getCountryById(dto.country);
    return this.prisma.visaPackage.create({
      data: {
        ...dto,
        slug: generateSlug(dto.name),
        country: dto.country as string,
        createdBy: dto.createdBy as string,
        currency: country?.currency || 'USD',
      },
    });
  }

  listBookings(query: PaginationDto) {
    const { page, perPage, search } = query;
    const filter = {} as any;
    if (search) {
      filter.guestDetails = {
        path: ['name'],
        string_contains: capitalizeFirstLetter(search),
      };
    }
    return paginate(
      this.prisma.tourBookings,
      {
        where: filter,
        orderBy: { createdAt: 'desc' },
        include: {
          TourPackage: {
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

  findAll(query: HomeListTourPackageDto) {
    const { page, perPage, search, country } = query;
    const filter = {} as any;
    if (search) {
      filter.name = {
        contains: search,
        mode: 'insensitive',
      };
    }
    if (country) {
      filter.country = {
        equals: country,
      };
    }
    if (query.type) {
      filter.type = {
        equals: query.type,
      };
    }
    return paginate(
      this.prisma.visaPackage,
      {
        where: filter,
        orderBy: { createdAt: 'desc' },
        include: {
          User: {
            select: {
              name: true,
            },
          },
          Country: {
            select: {
              name: true,
            },
          },
        },
      },
      {
        page: page || 1,
        perPage: perPage || 100,
      },
    );
  }

  findOne(uuid: string) {
    return this.prisma.visaPackage.findUnique({
      where: {
        uuid,
      },
    });
  }

  getBySlug(slug: string) {
    return this.prisma.visaPackage.findUnique({
      where: {
        slug,
      },
    });
  }

  async update(uuid: string, dto: any) {
    if (dto.country) {
      const country = await this.getCountryById(dto.country);
      dto.currency = country.currency;
    }
    if (dto.name) dto.slug = generateSlug(dto.name);
    return this.prisma.visaPackage.update({
      where: {
        uuid,
      },
      data: dto,
    });
  }

  async toggleSoftDelete(uuid: string) {
    const row = await this.findOne(uuid);
    const isDeleted = row.deletedAt !== null;
    return this.prisma.visaPackage.update({
      where: { uuid },
      data: {
        deletedAt: isDeleted ? null : new Date(),
      },
    });
  }

  async walletPayment(dto: WalletPaymentDto, cu: CUI) {
    try {
      // Fetch the visa package
      const visaPackage = await this.findOne(dto.submissionId);
      if (!visaPackage) {
        return {
          success: false,
          message: 'Visa package not found',
          redirectUrl: '/payment-decline',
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
      if (country.currency !== visaPackage.currency) {
        return {
          success: false,
          message: `Currency mismatch: Wallet currency (${country.currency}) does not match package currency (${visaPackage.currency})`,
          redirectUrl: '/payment-decline',
        };
      }
      // Determine if user is agent
      const isAgent = await this.usersService.findIsAgent(cu.uuid);
      const guests = (dto as any)?.guests ?? 1;
      // Calculate amount
      const amount =
        (isAgent || cu.roleId === 1
          ? visaPackage.agentPrice
          : visaPackage.price) * guests;

      // Wallet logic
      const eWalletBalance =
        await this.ewalletBalanceService.findWalletAndCreateIfNotExist(cu.uuid);
      const availableAmount = eWalletBalance.availableAmount;

      if (availableAmount < amount) {
        return {
          success: false,
          message: 'Insufficient wallet amount',
          redirectUrl: '/payment-decline',
          walletBalanceBefore: availableAmount,
          walletBalanceAfter: availableAmount,
        };
      }

      eWalletBalance.availableAmount = availableAmount - amount;
      await this.ewalletBalanceService.update(eWalletBalance);

      // Check if there's an existing pending booking for this user and package
      const existingBooking = await this.prisma.tourBookings.findFirst({
        where: {
          bookedBy: cu.uuid,
          tourPackageId: dto.submissionId,
          status: BOOKING_STATUS.PENDING,
          paymentMethod: PAYMENT_METHOD.NOT_AVAILABLE,
        },
        orderBy: { createdAt: 'desc' },
      });

      let booking;
      if (existingBooking) {
        // Update existing booking
        booking = await this.prisma.tourBookings.update({
          where: { uuid: existingBooking.uuid },
          data: {
            txnId: generateUniqueId(),
            paymentMethod: PAYMENT_METHOD.WALLET,
            status: BOOKING_STATUS.CONFIRMED,
            txnStatus: TXN_STATUS.SUCCESS,
            amount: amount,
          },
        });
      } else {
        // Create new booking if no pending booking exists
        booking = await this.createTourBookingTxn({
          totalGuests: guests,
          txnId: generateUniqueId(),
          referenceNumber: generateUniqueId(),
          currency: visaPackage.currency || 'NPR',
          amount: amount,
          notes: '',
          guestDetails: {
            name: cu.name,
            email: cu.email,
            phone: cu.phone,
          },
          tourPackageId: dto.submissionId,
          bookedBy: cu.uuid,
          paymentMethod: PAYMENT_METHOD.WALLET,
          preferredDate: new Date().toISOString(),
          status: BOOKING_STATUS.CONFIRMED,
          txnStatus: TXN_STATUS.SUCCESS,
        });
      }

      // No transaction record needed - following the same pattern as Nabil payments
      // The booking record already contains all payment information

      // Notify user/admin (optional)
      this.notifyCustomerAndAdmin(cu.name, cu.email);

      return {
        success: true,
        message: 'Wallet payment completed successfully',
        redirectUrl: '/payment-success?to=tour',
        walletBalanceBefore: availableAmount,
        walletBalanceAfter: eWalletBalance.availableAmount,
        referenceNumber: booking.referenceNumber,
      };
    } catch (err) {
      return {
        success: false,
        message: `Wallet payment failed: ${err.message}`,
        redirectUrl: '/payment-decline',
      };
    }
  }
}
