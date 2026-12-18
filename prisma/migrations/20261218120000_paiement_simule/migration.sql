-- DropIndex
DROP INDEX "Commande_dateVisite_statut_idx";

-- DropIndex
DROP INDEX "Commande_stripeSessionId_key";

-- AlterTable
ALTER TABLE "Commande" DROP COLUMN "mailEnvoyeLe",
DROP COLUMN "statut",
DROP COLUMN "stripeSessionId";

-- DropEnum
DROP TYPE "StatutCommande";

-- CreateIndex
CREATE INDEX "Commande_dateVisite_idx" ON "Commande"("dateVisite");

