/*
  Warnings:

  - A unique constraint covering the columns `[tourPackageId,bookedBy]` on the table `tbl_tour_bookings` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "tbl_tour_bookings_tourPackageId_bookedBy_key" ON "tbl_tour_bookings"("tourPackageId", "bookedBy");
