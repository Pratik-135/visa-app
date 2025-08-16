-- CreateEnum
CREATE TYPE "TXN_STATUS" AS ENUM ('UNKNOWN', 'FAILED', 'SUCCESS');

-- CreateEnum
CREATE TYPE "GENDER" AS ENUM ('MALE', 'FEMALE', 'OTHER', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "LOGIN_SERVICE" AS ENUM ('EMAIL', 'GMAIL', 'PHONE');

-- CreateEnum
CREATE TYPE "SUBMISSION_STATUS" AS ENUM ('DRAFT', 'PENDING', 'IN_REVIEW', 'IN_PROCESS', 'RETURNED', 'ON_HOLD', 'VISA_GRANTED', 'VISA_REJECTED');

-- CreateEnum
CREATE TYPE "SUBMISSION_SOURCE" AS ENUM ('ONSITE', 'WEBSITE');

-- CreateEnum
CREATE TYPE "VISA_TYPE" AS ENUM ('NORMAL', 'EXPRESS', 'UNKNOWN');

-- CreateTable
CREATE TABLE "tbl_users" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "gender" "GENDER" NOT NULL DEFAULT 'UNKNOWN',
    "extras" JSONB,
    "service" "LOGIN_SERVICE" NOT NULL DEFAULT 'EMAIL',
    "otp" TEXT,
    "otpExpiresAt" TEXT,
    "challenge" TEXT,
    "roleId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tbl_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_roles" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "permissions" TEXT[],
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tbl_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_submissions" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "gender" "GENDER" NOT NULL DEFAULT 'UNKNOWN',
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "dob" TIMESTAMP(3) NOT NULL,
    "birthPlace" TEXT NOT NULL,
    "applyingFrom" TEXT NOT NULL,
    "applyingTo" TEXT NOT NULL,
    "passportNo" TEXT NOT NULL,
    "passportIssueDate" TIMESTAMP(3) NOT NULL,
    "passportExpiryDate" TIMESTAMP(3) NOT NULL,
    "passportIssuedPlace" TEXT NOT NULL,
    "occupation" TEXT NOT NULL,
    "education" TEXT NOT NULL,
    "passportImgUrl" TEXT NOT NULL,
    "photoUrl" TEXT NOT NULL,
    "supportingDocsUrl" TEXT[],
    "fatherName" TEXT NOT NULL,
    "motherName" TEXT NOT NULL,
    "emergencyContact" TEXT NOT NULL,
    "stayAddress" TEXT NOT NULL,
    "stayContactNo" TEXT NOT NULL,
    "remarks" TEXT,
    "feedbackDocsUrl" TEXT[],
    "status" "SUBMISSION_STATUS" NOT NULL DEFAULT 'DRAFT',
    "submittedSource" "SUBMISSION_SOURCE" NOT NULL DEFAULT 'WEBSITE',
    "extras" JSONB,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "lastUpdatedBy" UUID,
    "submittedBy" UUID NOT NULL,
    "visaId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "hasPaid" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "tbl_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_payment_transactions" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "txnId" TEXT NOT NULL,
    "txnSource" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "txnAmount" DOUBLE PRECISION NOT NULL,
    "commisionAmount" DOUBLE PRECISION NOT NULL,
    "txnFee" DOUBLE PRECISION DEFAULT 0,
    "txnData" JSON NOT NULL,
    "status" "TXN_STATUS" NOT NULL DEFAULT 'UNKNOWN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "customerId" UUID NOT NULL,
    "submissionId" UUID NOT NULL,

    CONSTRAINT "tbl_payment_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_visa" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "sourceCountry" TEXT NOT NULL,
    "destinationCountry" TEXT NOT NULL,
    "type" "VISA_TYPE" NOT NULL DEFAULT 'NORMAL',
    "visaValidDays" INTEGER NOT NULL,
    "requiredDocs" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdBy" UUID,

    CONSTRAINT "tbl_visa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_audit_logs" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "targetModel" TEXT NOT NULL,
    "data" JSON,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "targetId" TEXT,
    "createdBy" UUID,

    CONSTRAINT "tbl_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_stats" (
    "name" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "group" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "tbl_stats_pkey" PRIMARY KEY ("name")
);

-- CreateTable
CREATE TABLE "tbl_country" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "isoCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdBy" UUID,

    CONSTRAINT "tbl_country_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_users_uuid_key" ON "tbl_users"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_users_username_key" ON "tbl_users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_users_email_key" ON "tbl_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_users_username_phone_key" ON "tbl_users"("username", "phone");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_roles_uuid_key" ON "tbl_roles"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_roles_name_key" ON "tbl_roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_submissions_uuid_key" ON "tbl_submissions"("uuid");

-- CreateIndex
CREATE INDEX "submission_index" ON "tbl_submissions"("firstName", "lastName", "phone", "status");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_payment_transactions_uuid_key" ON "tbl_payment_transactions"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_payment_transactions_txnId_key" ON "tbl_payment_transactions"("txnId");

-- CreateIndex
CREATE INDEX "transaction_index" ON "tbl_payment_transactions"("txnSource");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_visa_uuid_key" ON "tbl_visa"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_visa_name_sourceCountry_destinationCountry_key" ON "tbl_visa"("name", "sourceCountry", "destinationCountry");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_audit_logs_uuid_key" ON "tbl_audit_logs"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_stats_name_key" ON "tbl_stats"("name");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_country_uuid_key" ON "tbl_country"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_country_name_key" ON "tbl_country"("name");

-- AddForeignKey
ALTER TABLE "tbl_users" ADD CONSTRAINT "tbl_users_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "tbl_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_submissions" ADD CONSTRAINT "tbl_submissions_submittedBy_fkey" FOREIGN KEY ("submittedBy") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_submissions" ADD CONSTRAINT "tbl_submissions_visaId_fkey" FOREIGN KEY ("visaId") REFERENCES "tbl_visa"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_payment_transactions" ADD CONSTRAINT "tbl_payment_transactions_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_payment_transactions" ADD CONSTRAINT "tbl_payment_transactions_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "tbl_submissions"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_visa" ADD CONSTRAINT "tbl_visa_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "tbl_users"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_audit_logs" ADD CONSTRAINT "tbl_audit_logs_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "tbl_users"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_country" ADD CONSTRAINT "tbl_country_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "tbl_users"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
