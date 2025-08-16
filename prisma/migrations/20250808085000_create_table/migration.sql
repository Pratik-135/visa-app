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

-- CreateIndex
CREATE UNIQUE INDEX "Ad_uuid_key" ON "Ad"("uuid");

-- AddForeignKey
ALTER TABLE "Ad" ADD CONSTRAINT "Ad_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "tbl_country"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
