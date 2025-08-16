/*
  Warnings:

  - You are about to drop the column `country` on the `Ad` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "TransactionSource" AS ENUM ('VISA', 'TOUR', 'TOPUP');

-- CreateEnum
CREATE TYPE "AD_LOCATION" AS ENUM ('HOME', 'ABOUT', 'BLOGS', 'CONTACT', 'TOURPACKAGE', 'FEATURED');

-- AlterTable
ALTER TABLE "Ad" DROP COLUMN "country",
ADD COLUMN     "countryId" UUID,
ADD COLUMN     "location" "AD_LOCATION" NOT NULL DEFAULT 'HOME';

-- CreateTable
CREATE TABLE "tbl_e_wallets" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "transactionId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "type" TEXT NOT NULL,
    "availableAmount" DOUBLE PRECISION NOT NULL,
    "method" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "createdById" UUID NOT NULL,
    "verifiedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tbl_e_wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_e_wallets_balance" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "availableAmount" DOUBLE PRECISION NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tbl_e_wallets_balance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserVisaApplication" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "goingto" TEXT NOT NULL,
    "type" "VISA_TYPE" NOT NULL,
    "nationality" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserVisaApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_unified_transaction_logs" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "sourceType" "TransactionSource" NOT NULL,
    "transactionId" UUID NOT NULL,
    "submissionId" UUID,
    "tourBookingId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tbl_unified_transaction_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_e_wallets_uuid_key" ON "tbl_e_wallets"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_e_wallets_transactionId_key" ON "tbl_e_wallets"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_e_wallets_balance_uuid_key" ON "tbl_e_wallets_balance"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_e_wallets_balance_userId_key" ON "tbl_e_wallets_balance"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserVisaApplication_uuid_key" ON "UserVisaApplication"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_unified_transaction_logs_uuid_key" ON "tbl_unified_transaction_logs"("uuid");

-- AddForeignKey
ALTER TABLE "Ad" ADD CONSTRAINT "Ad_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "tbl_country"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_e_wallets" ADD CONSTRAINT "tbl_e_wallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_e_wallets" ADD CONSTRAINT "tbl_e_wallets_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_e_wallets" ADD CONSTRAINT "tbl_e_wallets_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "tbl_users"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_e_wallets_balance" ADD CONSTRAINT "tbl_e_wallets_balance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserVisaApplication" ADD CONSTRAINT "UserVisaApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_unified_transaction_logs" ADD CONSTRAINT "tbl_unified_transaction_logs_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "tbl_payment_transactions"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_unified_transaction_logs" ADD CONSTRAINT "tbl_unified_transaction_logs_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "tbl_submissions"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_unified_transaction_logs" ADD CONSTRAINT "tbl_unified_transaction_logs_tourBookingId_fkey" FOREIGN KEY ("tourBookingId") REFERENCES "tbl_tour_bookings"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
