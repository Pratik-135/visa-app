export const AUDIT_ACTION = {
  CREATE_NABIL_ORDER_REQUEST: 'Nabil Order Request',
  CREATE_NABIL_ORDER_RESPONSE: 'Nabil Order Response',
  NABIL_STATUS_REQUEST_CREATED: 'Nabil Status Request ',
  NABIL_STATUS_RESPONSE_CREATED: 'Nabil Status Response',
  NABIL_PAYMENT_RESPONSE: 'Nabil Payment Response',

  STRIPE_SUCCESS_RESPONSE: 'Stripe Success Response',
  STRIPE_FAILED_RESPONSE: 'Stripe Failed Response',
  STRIPE_SESSION_CREATED: 'Stripe Checkout Session',
};

export const AUDIT_MODEL = {
  SUBMISSION: 'submission',
  VISA: 'visa',
  NONE: 'none',
  TOUR_PACKAGE: 'tour_package',
};
