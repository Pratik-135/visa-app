-- CreateTable
CREATE TABLE "tbl_articles" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "excerpt" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "imageUrl" TEXT,
    "authorId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tbl_articles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_articles_uuid_key" ON "tbl_articles"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_articles_slug_key" ON "tbl_articles"("slug");

-- AddForeignKey
ALTER TABLE "tbl_articles" ADD CONSTRAINT "tbl_articles_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "tbl_users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
