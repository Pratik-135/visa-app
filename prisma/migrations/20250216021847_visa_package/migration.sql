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

    CONSTRAINT "tbl_visa_packages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_visa_packages_uuid_key" ON "tbl_visa_packages"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_visa_packages_slug_key" ON "tbl_visa_packages"("slug");

-- AddForeignKey
ALTER TABLE "tbl_visa_packages" ADD CONSTRAINT "tbl_visa_packages_country_fkey" FOREIGN KEY ("country") REFERENCES "tbl_country"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_visa_packages" ADD CONSTRAINT "tbl_visa_packages_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
