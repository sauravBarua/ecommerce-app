/*
  Warnings:

  - You are about to drop the column `address` on the `admins` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "admins" DROP COLUMN "address",
ADD COLUMN     "addressId" TEXT;

-- AddForeignKey
ALTER TABLE "admins" ADD CONSTRAINT "admins_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
