-- AlterTable
ALTER TABLE "tbl_visa" ADD COLUMN     "agentPrice" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "tbl_visa_packages" ADD COLUMN     "agentPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "gallery" TEXT[];
