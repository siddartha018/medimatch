/*
  Warnings:

  - You are about to drop the column `brandedImageUrl` on the `Medicine` table. All the data in the column will be lost.
  - You are about to drop the column `genericImageUrl` on the `Medicine` table. All the data in the column will be lost.
  - Added the required column `imageUrl` to the `Medicine` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Medicine" DROP COLUMN "brandedImageUrl",
DROP COLUMN "genericImageUrl",
ADD COLUMN     "composition" JSONB,
ADD COLUMN     "contraindications" TEXT[],
ADD COLUMN     "expiryDate" TIMESTAMP(3),
ADD COLUMN     "form" TEXT,
ADD COLUMN     "imageQualityScore" DOUBLE PRECISION,
ADD COLUMN     "imageUrl" TEXT NOT NULL,
ADD COLUMN     "imprintCode" TEXT,
ADD COLUMN     "indications" TEXT[],
ADD COLUMN     "mrp" DOUBLE PRECISION,
ADD COLUMN     "packSize" TEXT,
ADD COLUMN     "storageInstructions" TEXT,
ADD COLUMN     "usage" TEXT,
ADD COLUMN     "warnings" TEXT[];
