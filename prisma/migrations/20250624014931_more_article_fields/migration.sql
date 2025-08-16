-- AlterTable
ALTER TABLE "tbl_articles" ADD COLUMN     "categories" TEXT[],
ADD COLUMN     "country" TEXT,
ADD COLUMN     "tags" TEXT[];
