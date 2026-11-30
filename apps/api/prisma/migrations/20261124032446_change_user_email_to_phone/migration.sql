/*
  Warnings:

  - You are about to drop the column `email` on the `sys_user` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[phone]` on the table `sys_user` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `phone` to the `sys_user` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "sys_user_email_key";

-- AlterTable
ALTER TABLE "sys_user" DROP COLUMN "email",
ADD COLUMN     "phone" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "sys_user_phone_key" ON "sys_user"("phone");
