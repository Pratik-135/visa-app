-- CreateEnum
CREATE TYPE "BOOKING_STATUS" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELED', 'EXPIRED', 'REFUNDED');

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

    CONSTRAINT "tbl_tour_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_tour_bookings_uuid_key" ON "tbl_tour_bookings"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_tour_bookings_txnId_key" ON "tbl_tour_bookings"("txnId");

-- AddForeignKey
ALTER TABLE "tbl_tour_bookings" ADD CONSTRAINT "tbl_tour_bookings_tourPackageId_fkey" FOREIGN KEY ("tourPackageId") REFERENCES "tbl_visa_packages"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_tour_bookings" ADD CONSTRAINT "tbl_tour_bookings_bookedBy_fkey" FOREIGN KEY ("bookedBy") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
