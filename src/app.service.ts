import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { BOOKING_STATUS, SUBMISSION_STATUS, TXN_STATUS } from '@prisma/client';
import { Queue } from 'bull';
import { Response } from 'express';
import Stripe from 'stripe';
import { PrismaService } from './app-prisma/prisma.service';
import {
  BookingStatusUpdateDto,
  ContactUsDto,
  CreateTransactionDto,
} from './common/common.dto';
import {
  NABIL_ORDER_STATUS,
  PAYMENT_METHOD,
  QUEUE_JOB_OPTIONS,
  STRIPE_PAYMENT,
  SUBMISSION_INTENT,
  TXN_EMAIL_QUEUE,
} from './constants';
import { AUDIT_ACTION, AUDIT_MODEL } from './constants/audit';
import { TXN_STATUS_ENUM } from './constants/enum';
import { EVENTS, JOBS } from './constants/events';
import { EmailService } from './mail/mail.service';
import { TransactionService } from './transaction/transaction.service';
import {
  convertXmlToJson,
  extractSubmissionId,
  generateUniqueId,
} from './utils';
import { getNabilOrderStatus } from './utils/nabil';

const APP_URL = process.env.APP_WEB_URL;
const COMMISSION_AMOUNT = 0;
const PAYMENT_CANCEL_URL = APP_URL + '/payment-cancel';
const PAYMENT_SUCCESS_URL = APP_URL + '/payment-success';
const PAYMENT_DECLINE_URL = APP_URL + '/payment-decline';

@Injectable()
export class AppService {
  private stripe: Stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
    private txnService: TransactionService,
    private eventEmitter: EventEmitter2,
    @InjectQueue(TXN_EMAIL_QUEUE) private queue: Queue,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  sendContactEmail(payload: ContactUsDto) {
    this.queue.add(JOBS.EMAIL.CONTACT_US, payload, QUEUE_JOB_OPTIONS);
  }

  getSubmissionById(uuid: string) {
    return this.prisma.submission.findUnique({
      where: { uuid: uuid },
    });
  }

  notifyCustomerAndAdmin(customerName: string, email: string) {
    // this.queue.addBulk([]);
    const customerInfo = { email, name: customerName };
    this.queue.add(
      JOBS.EMAIL.SEND_PAYMENT_TXN_MAIL,
      customerInfo,
      QUEUE_JOB_OPTIONS,
    );
    this.queue.add(JOBS.EMAIL.NOTIFY_ADMIN, customerInfo, QUEUE_JOB_OPTIONS);
  }

  async handlePackageBookingSession(
    session: Stripe.Checkout.Session,
    event: any,
  ) {
    switch (event.type) {
      case STRIPE_PAYMENT.EVENT.CHECKOUT_SESSION_COMPLETED:
        const { payment_status, metadata } = session;
        const referenceNumber = metadata?.referenceNumber as string;

        const txnPayload: BookingStatusUpdateDto = {
          txnId: session.id,
          txnData: session as any,
          txnStatus: TXN_STATUS.SUCCESS as TXN_STATUS_ENUM,
          status: BOOKING_STATUS.CONFIRMED,
          paymentMethod: PAYMENT_METHOD.STRIPE,
        };
        if (payment_status === STRIPE_PAYMENT.STATUS.PAID) {
          this.emitStripeSuccessRespose(session);
          this.notifyCustomerAndAdmin(
            session.customer_details.name,
            session.customer_details.email,
          );
          return this.updateTourBooking(referenceNumber, txnPayload);
        } else {
          txnPayload.txnStatus = TXN_STATUS.FAILED as TXN_STATUS_ENUM;
          txnPayload.status = BOOKING_STATUS.PENDING;
          return this.updateTourBooking(referenceNumber, txnPayload);
        }

      case STRIPE_PAYMENT.EVENT.CHECKOUT_SESSION_EXPIRED:
        console.log('Checkout session expired:', event.data.object);
        break;

      default:
        console.warn(`Unhandled event type ${event.type}`);
        break;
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

  async handleWebhook(req: any) {
    try {
      const sig = req.headers['stripe-signature'];
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
      const event = this.stripe.webhooks.constructEvent(
        req.rawBody,
        sig,
        endpointSecret,
      );

      const session = event.data.object as Stripe.Checkout.Session;
      if (session?.metadata?.intent === SUBMISSION_INTENT.BOOK_TOUR_PACKAGE) {
        return this.handlePackageBookingSession(session, event);
      }

      switch (event.type) {
        case STRIPE_PAYMENT.EVENT.CHECKOUT_SESSION_COMPLETED:
          const { payment_status, metadata } = session;
          const submissionId = metadata.productId;
          const submission = await this.getSubmissionById(submissionId);

          const txnPayload: CreateTransactionDto = {
            submissionId: submissionId,
            txnId: session.id,
            txnSource: PAYMENT_METHOD.STRIPE,
            currency: session.currency,
            customerId: submission.submittedBy,
            txnAmount: session.amount_total / 100,
            txnFee: session.total_details.amount_shipping / 100,
            commisionAmount: COMMISSION_AMOUNT, // TODO: Fix it. Hardcoded for now
            txnData: session,
            status: TXN_STATUS.SUCCESS,
          };

          if (payment_status === STRIPE_PAYMENT.STATUS.PAID) {
            this.emitStripeSuccessRespose(session);
            this.notifyCustomerAndAdmin(
              session.customer_details.name,
              session.customer_details.email,
            );
            return this.createTxnAndUpdateSubmission(txnPayload);
          } else {
            this.emitStripeFailRespose(session);
            txnPayload.status = TXN_STATUS.FAILED;
            return this.txnService.create(txnPayload);
          }

        case STRIPE_PAYMENT.EVENT.CHECKOUT_SESSION_EXPIRED:
          console.log('Checkout session expired:', event.data.object);
          // Handle session expiration (e.g., notify the user or update the database)
          break;

        default:
          console.warn(`Unhandled event type ${event.type}`);
          break;
      }
    } catch (e) {
      console.error('WebhookError=>', e);
      throw new Error(e);
    }
  }

  async createSuccessTxnAndRedirect(
    txnPayload: CreateTransactionDto,
    res: Response,
  ) {
    await this.createTxnAndUpdateSubmission(txnPayload);
    return res.redirect(PAYMENT_SUCCESS_URL);
  }

  async createTxnAndUpdateSubmission(txnPayload: CreateTransactionDto) {
    return this.prisma.$transaction(async (txnPrisma) => {
      await txnPrisma.transaction.create({
        data: {
          ...txnPayload,
          status: TXN_STATUS.SUCCESS,
        },
      });
      await txnPrisma.submission.update({
        where: { uuid: txnPayload.submissionId },
        data: {
          hasPaid: true,
          status: SUBMISSION_STATUS.PENDING,
        },
      });
    });
  }

  emitPaymentOrderResponse(jsonData: any, xmlData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_ORDER_RESPONSE_FETCHED, {
      action: AUDIT_ACTION.NABIL_PAYMENT_RESPONSE,
      targetModel: AUDIT_MODEL.NONE,
      data: { jsonData, xmlData },
    });
  }

  emitOrderStatusRequest(OrderID: string, SessionId: string) {
    this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_STATUS_REQUEST_CREATED, {
      action: AUDIT_ACTION.NABIL_STATUS_REQUEST_CREATED,
      targetModel: AUDIT_MODEL.NONE,
      data: { OrderID, SessionId },
    });
  }

  emitOrderStatusResponse(rData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.NABIL_STATUS_RESPONSE_CREATED, {
      action: AUDIT_ACTION.NABIL_STATUS_RESPONSE_CREATED,
      targetModel: AUDIT_MODEL.NONE,
      data: rData,
    });
  }

  emitStripeSuccessRespose(rData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.STRIPE_PAYMENT_PAID, {
      action: AUDIT_ACTION.STRIPE_SUCCESS_RESPONSE,
      targetModel: AUDIT_MODEL.NONE,
      data: rData,
    });
  }

  emitStripeFailRespose(rData: any) {
    this.eventEmitter.emit(EVENTS.PAYMENT.STRIPE_PAYMENT_FAILED, {
      action: AUDIT_ACTION.STRIPE_FAILED_RESPONSE,
      targetModel: AUDIT_MODEL.NONE,
      data: rData,
    });
  }

  async processNabilPaymentData(dto: any, res: Response) {
    console.log('Recieved data from Nabil: ', dto);
    const jsonData = await convertXmlToJson(dto.xmlmsg);
    this.emitPaymentOrderResponse(jsonData, dto.xmlmsg);

    const {
      TranId,
      CurrencyISOAlpha,
      TotalAmountScr,
      Fee,
      SessionId,
      OrderID,
      OrderDescription,
    } = jsonData.Message;

    this.emitOrderStatusRequest(OrderID, SessionId);

    // 1. Get order status
    const rData = await getNabilOrderStatus(OrderID, SessionId);
    const { OrderStatus } = rData.Order;
    this.emitOrderStatusResponse(rData);
    const txnId = TranId ? TranId : generateUniqueId();

    // 2. Check if txn already exists
    const txnExist = await this.txnService.getByTxnId(txnId);
    if (txnExist) throw new Error('Transaction already exists!');
    const submissionId: string = extractSubmissionId(OrderDescription);
    const submission = await this.getSubmissionById(submissionId);

    const txnPayload: CreateTransactionDto = {
      submissionId: submissionId,
      txnId: txnId,
      txnSource: PAYMENT_METHOD.NABIL_CARD,
      currency: CurrencyISOAlpha,
      customerId: submission?.submittedBy || generateUniqueId(), // Generate fake customerId
      txnAmount: parseFloat(TotalAmountScr),
      txnFee: parseFloat(Fee),
      commisionAmount: COMMISSION_AMOUNT, // TODO: Fix it. Hardcoded for now
      txnData: jsonData.Message,
      status: TXN_STATUS.UNKNOWN,
    };

    if (OrderStatus === NABIL_ORDER_STATUS.CANCELED) {
      return res.redirect(PAYMENT_CANCEL_URL);
    }
    if (OrderStatus === NABIL_ORDER_STATUS.DECLINED) {
      await this.txnService.create({
        ...txnPayload,
        status: TXN_STATUS.FAILED,
      });
      return res.redirect(PAYMENT_DECLINE_URL);
    }

    return this.createSuccessTxnAndRedirect(txnPayload, res);
  }

  tesEMail() {
    const payload = {
      name: 'JOHN DOE',
      to: 'thebinod7@gmail.com',
    };
    return this.emailService.sendUserConfirmation({
      email: payload.to,
      name: payload.name,
    });
  }
}
