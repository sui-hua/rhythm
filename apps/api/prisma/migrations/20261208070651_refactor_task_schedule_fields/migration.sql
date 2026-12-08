/*
  Warnings:

  - Made the column `duration` on table `task` required. This step will fail if there are existing NULL values in that column.
  - Made the column `plan_time` on table `task` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "task" ALTER COLUMN "duration" SET NOT NULL,
ALTER COLUMN "plan_time" SET NOT NULL;
