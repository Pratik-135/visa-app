-- AlterTable
ALTER TABLE "tbl_submissions" ADD COLUMN     "arrivalDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "comingFrom" TEXT NOT NULL DEFAULT 'Unknown',
ADD COLUMN     "maritalStatus" TEXT NOT NULL DEFAULT 'Unknown',
ADD COLUMN     "reference" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "visitReason" TEXT NOT NULL DEFAULT 'Unknown',
ALTER COLUMN "occupation" SET DEFAULT 'Unknown',
ALTER COLUMN "education" SET DEFAULT 'None',
ALTER COLUMN "religion" SET DEFAULT 'Unknown';
