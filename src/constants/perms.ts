export const ROUTE_PERMS = {
  MANAGE_ALL: 'manage_all',
  PUBLIC_READ: 'public_read',
  ARTICLE: {
    READ: 'article_read',
    WRITE: 'article_write',
  },
  USERS: {
    READ: 'users_read',
    CREATE: 'users_create',
    UPDATE: 'users_update',
    DELETE: 'users_delete',
  },
  VISA: {
    READ: 'visa_read',
    CREATE: 'visa_create',
    UPDATE: 'visa_update',
    DELETE: 'visa_delete',
  },

  SUBMISSION: {
    READ: 'submission_read',
    CREATE: 'submission_create',
    UPDATE: 'submission_update',
    DELETE: 'submission_delete',
  },
  EWALLET: {
    READ: 'ewallet_read',
    CREATE: 'ewallet_create',
    UPDATE: 'ewallet_update',
    DELETE: 'ewallet_delete',
  },

  TRANSACTION: {
    READ: 'transaction_read',
  },
  ADMIN_ONLY: {
    RW: 'admin_only_rw',
  },
};
