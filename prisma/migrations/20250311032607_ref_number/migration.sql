/*
  Warnings:

  - A unique constraint covering the columns `[referenceNumber]` on the table `tbl_tour_bookings` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `referenceNumber` to the `tbl_tour_bookings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "tbl_tour_bookings" ADD COLUMN     "referenceNumber" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "tbl_tour_bookings_referenceNumber_key" ON "tbl_tour_bookings"("referenceNumber");
