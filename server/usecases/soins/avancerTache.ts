import type { StatutTache } from "#shared/soins";
import type { Utilisateur } from "../../generated/prisma/client";
import { FILTRE_SOINS, SELECTION_TACHE, versTacheSoins } from "./tacheSoins";

export type AvancementTache = {
  utilisateur: Pick<Utilisateur, "id" | "role">;
  id: number;
  statut: StatutTache;
  compteRendu?: string | null;
};

export async function avancerTache({
  utilisateur,
  id,
  statut,
  compteRendu,
}: AvancementTache) {
  const tache = await prisma.tache.findFirst({
    where: { id, ...FILTRE_SOINS },
    select: { assigneeId: true },
  });
  if (!tache) throw refus(404, "INCONNUE", "Cette tâche n'existe pas.");

  const pilote = utilisateur.role === "ADJOINT" || utilisateur.role === "ADMIN";
  if (!pilote && tache.assigneeId && tache.assigneeId !== utilisateur.id) {
    throw refus(403, "PAS_LA_VOTRE", "Cette tâche est confiée à un collègue.");
  }

  const miseAJour = await prisma.tache.update({
    where: { id },
    data: {
      statut,
      ...(compteRendu !== undefined && { compteRendu: compteRendu || null }),
      ...(!tache.assigneeId &&
        utilisateur.role !== "ADMIN" && { assigneeId: utilisateur.id }),
    },
    select: SELECTION_TACHE,
  });
  return versTacheSoins(miseAJour);
}
