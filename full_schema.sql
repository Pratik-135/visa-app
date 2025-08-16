-- CreateEnum
CREATE TYPE "TransactionSource" AS ENUM ('VISA', 'TOUR', 'TOPUP');

-- CreateEnum
CREATE TYPE "BOOKING_STATUS" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELED', 'EXPIRED', 'REFUNDED');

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

-- CreateEnum
CREATE TYPE "AD_LOCATION" AS ENUM ('HOME', 'ABOUT', 'BLOGS', 'CONTACT', 'TOURPACKAGE', 'FEATURED');

-- CreateTable
CREATE TABLE "tbl_articles" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "excerpt" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "imageUrl" TEXT,
    "authorId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "categories" TEXT[],
    "country" TEXT,
    "tags" TEXT[],

    CONSTRAINT "tbl_articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArticleCategory" (
    "articleId" INTEGER NOT NULL,
    "categoryId" INTEGER NOT NULL,

    CONSTRAINT "ArticleCategory_pkey" PRIMARY KEY ("articleId","categoryId")
);

-- CreateTable
CREATE TABLE "tbl_agent_info" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "companyName" TEXT NOT NULL,
    "officeContact" TEXT NOT NULL,
    "officeEmail" TEXT NOT NULL,
    "officeAddress" TEXT NOT NULL,
    "companyRegistration" TEXT NOT NULL,
    "trnNumber" TEXT NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "companyLogo" TEXT,
    "website" TEXT,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tbl_agent_info_pkey" PRIMARY KEY ("id")
);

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
    "occupation" TEXT NOT NULL DEFAULT 'Unknown',
    "education" TEXT NOT NULL DEFAULT 'None',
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
    "permanentAddress" TEXT NOT NULL DEFAULT '',
    "religion" TEXT NOT NULL DEFAULT 'Unknown',
    "arrivalDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "comingFrom" TEXT NOT NULL DEFAULT 'Unknown',
    "maritalStatus" TEXT NOT NULL DEFAULT 'Unknown',
    "reference" TEXT NOT NULL DEFAULT '',
    "visitReason" TEXT NOT NULL DEFAULT 'Unknown',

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
    "notes" TEXT,
    "agentPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,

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
CREATE TABLE "tbl_visa_packages" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "featuredImg" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "country" UUID NOT NULL,
    "createdBy" UUID NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "type" TEXT,
    "days" INTEGER NOT NULL DEFAULT 0,
    "nights" INTEGER NOT NULL DEFAULT 0,
    "agentPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gallery" TEXT[],

    CONSTRAINT "tbl_visa_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_tour_bookings" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "txnId" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "txnData" JSON,
    "txnStatus" "TXN_STATUS" NOT NULL DEFAULT 'UNKNOWN',
    "status" "BOOKING_STATUS" NOT NULL DEFAULT 'PENDING',
    "paymentMethod" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "tourPackageId" UUID NOT NULL,
    "bookedBy" UUID NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "guestDetails" JSON,
    "preferredDate" TIMESTAMP(3),
    "totalGuests" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "tbl_tour_bookings_pkey" PRIMARY KEY ("id")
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

-- CreateTable
CREATE TABLE "Ad" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "link" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "alttext" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "countryId" UUID,
    "location" "AD_LOCATION" NOT NULL DEFAULT 'HOME',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ad_pkey" PRIMARY KEY ("id")
);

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
CREATE UNIQUE INDEX "tbl_articles_uuid_key" ON "tbl_articles"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_articles_slug_key" ON "tbl_articles"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Category_uuid_key" ON "Category"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_agent_info_uuid_key" ON "tbl_agent_info"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_agent_info_userId_key" ON "tbl_agent_info"("userId");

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
CREATE UNIQUE INDEX "tbl_visa_packages_uuid_key" ON "tbl_visa_packages"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_visa_packages_slug_key" ON "tbl_visa_packages"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_tour_bookings_uuid_key" ON "tbl_tour_bookings"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_tour_bookings_txnId_key" ON "tbl_tour_bookings"("txnId");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_tour_bookings_referenceNumber_key" ON "tbl_tour_bookings"("referenceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_country_uuid_key" ON "tbl_country"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_country_name_key" ON "tbl_country"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Ad_uuid_key" ON "Ad"("uuid");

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
ALTER TABLE "tbl_articles" ADD CONSTRAINT "tbl_articles_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArticleCategory" ADD CONSTRAINT "ArticleCategory_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "tbl_articles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArticleCategory" ADD CONSTRAINT "ArticleCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_agent_info" ADD CONSTRAINT "tbl_agent_info_userId_fkey" FOREIGN KEY ("userId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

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
ALTER TABLE "tbl_visa_packages" ADD CONSTRAINT "tbl_visa_packages_country_fkey" FOREIGN KEY ("country") REFERENCES "tbl_country"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_visa_packages" ADD CONSTRAINT "tbl_visa_packages_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_tour_bookings" ADD CONSTRAINT "tbl_tour_bookings_bookedBy_fkey" FOREIGN KEY ("bookedBy") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_tour_bookings" ADD CONSTRAINT "tbl_tour_bookings_tourPackageId_fkey" FOREIGN KEY ("tourPackageId") REFERENCES "tbl_visa_packages"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_country" ADD CONSTRAINT "tbl_country_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "tbl_users"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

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

