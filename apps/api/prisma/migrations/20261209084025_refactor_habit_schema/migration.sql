/*
  Warnings:

  - You are about to drop the column `completed_at` on the `habit_log` table. All the data in the column will be lost.
  - You are about to drop the column `value` on the `habit_log` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[habit_id,date]` on the table `habit_log` will be added. If there are existing duplicate values, this will fail.
  - Made the column `duration` on table `habit` required. This step will fail if there are existing NULL values in that column.
  - Made the column `time` on table `habit` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `date` to the `habit_log` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "habit_log_habit_id_completed_at_idx";

-- DropIndex
DROP INDEX "habit_log_user_id_completed_at_idx";

-- AlterTable
ALTER TABLE "habit" ALTER COLUMN "duration" SET NOT NULL,
ALTER COLUMN "time" SET NOT NULL;

-- AlterTable
ALTER TABLE "habit_log" DROP COLUMN "completed_at",
DROP COLUMN "value",
ADD COLUMN     "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "date" DATE NOT NULL;

-- CreateIndex
CREATE INDEX "habit_log_user_id_date_idx" ON "habit_log"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "habit_log_habit_id_date_key" ON "habit_log"("habit_id", "date");
