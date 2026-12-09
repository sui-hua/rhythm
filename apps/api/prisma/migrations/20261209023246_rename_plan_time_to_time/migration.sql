/*
  Warnings:

  - You are about to drop the column `plan_time` on the `goal` table. All the data in the column will be lost.
  - You are about to drop the column `plan_time` on the `goal_day` table. All the data in the column will be lost.
  - You are about to drop the column `plan_time` on the `goal_month` table. All the data in the column will be lost.
  - You are about to drop the column `plan_time` on the `habit` table. All the data in the column will be lost.
  - You are about to drop the column `plan_time` on the `task` table. All the data in the column will be lost.
  - Added the required column `time` to the `task` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "goal" DROP COLUMN "plan_time",
ADD COLUMN     "time" TIME;

-- AlterTable
ALTER TABLE "goal_day" DROP COLUMN "plan_time",
ADD COLUMN     "time" TIME;

-- AlterTable
ALTER TABLE "goal_month" DROP COLUMN "plan_time",
ADD COLUMN     "time" TIME;

-- AlterTable
ALTER TABLE "habit" DROP COLUMN "plan_time",
ADD COLUMN     "time" TIME;

-- AlterTable
ALTER TABLE "task" DROP COLUMN "plan_time",
ADD COLUMN     "time" TIME NOT NULL;
