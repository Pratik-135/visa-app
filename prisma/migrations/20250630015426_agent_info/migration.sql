-- CreateTable
CREATE TABLE "tbl_agent_info" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "companyName" TEXT NOT NULL,
    "officeContact" TEXT NOT NULL,
    "officeEmail" TEXT NOT NULL,
    "officeAddress" TEXT NOT NULL,
    "companyRegistration" TEXT NOT NULL,
    "trnNumber" TEXT NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "companyLogo" TEXT,
    "website" TEXT,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tbl_agent_info_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_agent_info_uuid_key" ON "tbl_agent_info"("uuid");

-- AddForeignKey
ALTER TABLE "tbl_agent_info" ADD CONSTRAINT "tbl_agent_info_userId_fkey" FOREIGN KEY ("userId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
