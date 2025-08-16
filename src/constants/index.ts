import { MaxFileSizeValidator } from '@nestjs/common';

export const PERPAGE_ITEMS = 25;
export const TXN_EMAIL_QUEUE = 'TRANSACTION_EMAIL_QUEUE';
export const FILE_RESIZE_LIMIT = 500; // 500KB

export const EMAIL_SENDER = 'Nepex Travels <sales@nepextravels.com>';

export const EMAIL_TEMPLATE = {
  LOGIN: 'login',
  CONTACT: 'contact',
  NOTIFY: 'notify',
  PAYMENT: 'payment',
  VISA_GRANTED: 'visa-granted',
  VISA_APPLIED: 'visa-applied',
};

export const QUEUE_JOB_OPTIONS = {
  removeOnComplete: true,
  attempts: 3,
  backoff: 1000,
};

export const STRIPE_PAYMENT = {
  STATUS: {
    PAID: 'paid',
  },
  EVENT: {
    CHECKOUT_SESSION_COMPLETED: 'checkout.session.completed',
    CHECKOUT_SESSION_EXPIRED: 'checkout.session.expired',
  },
};

export const SUBMISSION_INTENT = {
  NABIL_PAYMENT: 'NABIL_PAYMENT',
  STRIPE_PAYMENT: 'STRIPE_PAYMENT',
  WALLET_PAYMENT: 'WALLET_PAYMENT',
  SAVE: 'SAVE',
  BOOK_TOUR_PACKAGE: 'BOOK_TOUR_PACKAGE',
};

export const USER_ROLES = {
  ADMIN: 'Admin',
  USER: 'User',
  REVIEWER: 'Reviewer',
  AGENT: 'Agent',
};

export const PAYMENT_METHOD = {
  NOT_AVAILABLE: 'NOT_AVAILABLE',
  STRIPE: 'STRIPE',
  NABIL_CARD: 'NABIL_CARD',
  CIPS: 'CIPS',
  WALLET: 'WALLET',
};

export enum GENDER_ENUM {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
  UNKNOWN = 'UNKNOWN',
}

export enum TXN_STATUS_ENUM {
  UNKNOWN = 'UNKNOWN',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export enum SUBMISSION_STATUS_ENUM {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  IN_PROCESS = 'IN_PROCESS',
  RETURNED = 'RETURNED',
  ON_HOLD = 'ON_HOLD',
  VISA_GRANTED = 'VISA_GRANTED',
  VISA_REJECTED = 'VISA_REJECTED',
}

export enum LOGIN_SERVICE_ENUM {
  EMAIL = 'EMAIL',
  GMAIL = 'GMAIL',
  PHONE = 'PHONE',
}

export enum VISA_TYPE_ENUM {
  NORMAL = 'NORMAL',
  EXPRESS = 'EXPRESS',
}

const MAX_SIZE = 15 * 1024 * 1024;
export const MAX_FILES = 10;
export const SIGN_URL_EXPIRY = 120; // 2 minutes

export const MULTER_FILE_VALIDATIONS = {
  validators: [new MaxFileSizeValidator({ maxSize: MAX_SIZE })],
};

export const FILE_UPLOAD_BODY = {
  schema: {
    type: 'object',
    properties: {
      file: {
        type: 'string',
        format: 'binary',
      },
    },
  },
};

export const NABIL_ORDER_STATUS = {
  APPROVED: 'APPROVED',
  DECLINED: 'DECLINED',
  CANCELED: 'CANCELED',
};

export const RUNNING_ENV = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
};
