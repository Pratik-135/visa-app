/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `tbl_agent_info` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "tbl_agent_info_userId_key" ON "tbl_agent_info"("userId");
