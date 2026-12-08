/*
  Warnings:

  - You are about to drop the column `actual_end_time` on the `task` table. All the data in the column will be lost.
  - You are about to drop the column `actual_start_time` on the `task` table. All the data in the column will be lost.
  - You are about to drop the column `category_id` on the `task` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `task` table. All the data in the column will be lost.
  - You are about to drop the column `end_time` on the `task` table. All the data in the column will be lost.
  - You are about to drop the column `start_time` on the `task` table. All the data in the column will be lost.
  - Added the required column `date` to the `task` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "task" DROP CONSTRAINT "task_category_id_fkey";

-- DropIndex
DROP INDEX "task_category_id_idx";

-- DropIndex
DROP INDEX "task_user_id_start_time_idx";

-- AlterTable
ALTER TABLE "task" DROP COLUMN "actual_end_time",
DROP COLUMN "actual_start_time",
DROP COLUMN "category_id",
DROP COLUMN "description",
DROP COLUMN "end_time",
DROP COLUMN "start_time",
ADD COLUMN     "date" DATE NOT NULL,
ADD COLUMN     "duration" INTEGER,
ADD COLUMN     "plan_time" TIME;

-- CreateIndex
CREATE INDEX "task_user_id_date_idx" ON "task"("user_id", "date");
