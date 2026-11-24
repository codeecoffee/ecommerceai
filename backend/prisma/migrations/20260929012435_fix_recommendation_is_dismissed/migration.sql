/*
  Warnings:

  - Changed the type of `is_dismissed` on the `Recommendation` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Recommendation" DROP COLUMN "is_dismissed",
ADD COLUMN     "is_dismissed" BOOLEAN NOT NULL;
