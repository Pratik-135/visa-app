// Write prisma script to add role and persmissions

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const COUNTRY_LIST = [
  {
    name: 'Nepal',
    currency: 'NPR',
  },
  {
    name: 'Philippines',
    currency: 'PHP',
  },
  {
    name: 'India',
    currency: 'INR',
  },
  {
    name: 'Thailand',
    currency: 'THB',
  },
  {
    name: 'United Arab Emirates',
    currency: 'AED',
  },
];

async function main() {
  await prisma.country.createMany({
    data: COUNTRY_LIST,
  });
}

main()
  .catch((e) => {
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('====Country seeded successfully====');
  });
