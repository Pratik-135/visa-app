-- AlterTable
ALTER TABLE "tbl_tour_bookings" ADD COLUMN     "guestDetails" JSON,
ADD COLUMN     "preferredDate" TIMESTAMP(3),
ADD COLUMN     "totalGuests" INTEGER NOT NULL DEFAULT 1;
