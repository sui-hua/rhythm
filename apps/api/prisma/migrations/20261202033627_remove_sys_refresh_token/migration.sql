/*
  Warnings:

  - You are about to drop the `sys_refresh_token` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "sys_refresh_token" DROP CONSTRAINT "sys_refresh_token_user_id_fkey";

-- DropTable
DROP TABLE "sys_refresh_token";
