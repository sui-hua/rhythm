/*
  Warnings:

  - You are about to drop the column `description` on the `goal` table. All the data in the column will be lost.
  - You are about to drop the column `priority` on the `goal` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `goal` table. All the data in the column will be lost.
  - You are about to drop the column `year` on the `goal` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `goal_day` table. All the data in the column will be lost.
  - You are about to drop the column `priority` on the `goal_day` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `goal_day` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `goal_month` table. All the data in the column will be lost.
  - You are about to drop the column `priority` on the `goal_month` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `goal_month` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[goal_id,month]` on the table `goal_month` will be added. If there are existing duplicate values, this will fail.
  - Made the column `duration` on table `goal` required. This step will fail if there are existing NULL values in that column.
  - Made the column `time` on table `goal` required. This step will fail if there are existing NULL values in that column.
  - Made the column `goal_month_id` on table `goal_day` required. This step will fail if there are existing NULL values in that column.
  - Made the column `duration` on table `goal_day` required. This step will fail if there are existing NULL values in that column.
  - Made the column `time` on table `goal_day` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `month` to the `goal_month` table without a default value. This is not possible if the table is not empty.
  - Made the column `duration` on table `goal_month` required. This step will fail if there are existing NULL values in that column.
  - Made the column `time` on table `goal_month` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "goal_user_id_status_idx";

-- AlterTable
ALTER TABLE "goal" DROP COLUMN "description",
DROP COLUMN "priority",
DROP COLUMN "status",
DROP COLUMN "year",
ALTER COLUMN "duration" SET NOT NULL,
ALTER COLUMN "carry_over_lookback_days" SET DEFAULT 0,
ALTER COLUMN "time" SET NOT NULL;

-- AlterTable
ALTER TABLE "goal_day" DROP COLUMN "description",
DROP COLUMN "priority",
DROP COLUMN "status",
ADD COLUMN     "completed" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "goal_month_id" SET NOT NULL,
ALTER COLUMN "duration" SET NOT NULL,
ALTER COLUMN "time" SET NOT NULL;

-- AlterTable
ALTER TABLE "goal_month" DROP COLUMN "description",
DROP COLUMN "priority",
DROP COLUMN "status",
DROP COLUMN "month",
ADD COLUMN     "month" INTEGER NOT NULL,
ALTER COLUMN "duration" SET NOT NULL,
ALTER COLUMN "time" SET NOT NULL;

-- DropEnum
DROP TYPE "goal_status";

-- CreateIndex
CREATE INDEX "goal_user_id_idx" ON "goal"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "goal_month_goal_id_month_key" ON "goal_month"("goal_id", "month");
