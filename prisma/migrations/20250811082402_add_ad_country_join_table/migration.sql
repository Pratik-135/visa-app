                                              /*
  Warnings:

  - You are about to drop the column `countryId` on the `Ad` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Ad" DROP CONSTRAINT "Ad_countryId_fkey";

-- AlterTable
ALTER TABLE "Ad" DROP COLUMN "countryId";

-- CreateTable
CREATE TABLE "tbl_ad_countries" (
    "adId" UUID NOT NULL,
    "countryId" UUID NOT NULL,

    CONSTRAINT "tbl_ad_countries_pkey" PRIMARY KEY ("adId","countryId")
);

-- AddForeignKey
ALTER TABLE "tbl_ad_countries" ADD CONSTRAINT "tbl_ad_countries_adId_fkey" FOREIGN KEY ("adId") REFERENCES "Ad"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_ad_countries" ADD CONSTRAINT "tbl_ad_countries_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "tbl_country"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
