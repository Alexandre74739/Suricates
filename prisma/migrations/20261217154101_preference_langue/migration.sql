-- CreateEnum
CREATE TYPE "Langue" AS ENUM ('FR', 'EN');

-- AlterTable
ALTER TABLE "Utilisateur" ADD COLUMN     "langue" "Langue" NOT NULL DEFAULT 'FR';
