// Write prisma script to add role and persmissions

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const ROUTE_PERMS = {
  MANAGE_ALL: 'manage_all',
  PUBLIC_READ: 'public_read',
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

const ROLES = {
  ADMIN: 'Admin',
  USER: 'User',
  REVIEWER: 'Reviewer',
};

const PERMS = {
  ADMIN: [ROUTE_PERMS.MANAGE_ALL],
  REVIEWER: [
    ROUTE_PERMS.SUBMISSION.READ,
    ROUTE_PERMS.SUBMISSION.CREATE,
    ROUTE_PERMS.SUBMISSION.UPDATE,
    ROUTE_PERMS.VISA.READ,
    ROUTE_PERMS.VISA.CREATE,
    ROUTE_PERMS.VISA.UPDATE,
    ROUTE_PERMS.VISA.DELETE,
  ],
  USER: [
    ROUTE_PERMS.SUBMISSION.READ,
    ROUTE_PERMS.SUBMISSION.CREATE,
    ROUTE_PERMS.SUBMISSION.UPDATE,
  ],
};

async function main() {
  await prisma.user.deleteMany({});
  await prisma.role.deleteMany({});
  console.log('====Data cleanup up====');

  // Create Admin Role
  const admin = await prisma.role.create({
    data: {
      name: ROLES.ADMIN,
      permissions: PERMS.ADMIN,
    },
  });

  // Create Reviewe Role
  await prisma.role.create({
    data: {
      name: ROLES.REVIEWER,
      permissions: PERMS.REVIEWER,
    },
  });

  // Create User Role
  await prisma.role.create({
    data: {
      name: ROLES.USER,
      permissions: PERMS.USER,
    },
  });

  console.log('====Roles Created====');

  // Create Admin User
  const userPayload = {
    username: 'thebinod7@gmail.com',
    email: 'thebinod7@gmail.com',
    name: 'Binod Chaudhary',
    phone: '9843756482',
  };
  return prisma.user.create({
    data: {
      ...userPayload,
      role: {
        connect: {
          id: admin.id,
        },
      },
    },
  });
}

main()
  .catch((e) => {
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('====Seed completed====');
  });
