import { aujourdhuiAParis, instantAParis } from "#shared/parc";
import type { TypeTacheSoins } from "#shared/soins";
import { SELECTION_TACHE, versTacheSoins } from "./tacheSoins";

export type PlanificationTache = {
  creeParId: number;
  enclosId: number;
  assigneeId: number;
  type: TypeTacheSoins;
  date: string;
  heure: string;
};

export async function planifierTache({
  creeParId,
  enclosId,
  assigneeId,
  type,
  date,
  heure,
}: PlanificationTache) {
  if (date < aujourdhuiAParis())
    throw refus(422, "DATE_PASSEE", "Impossible de planifier dans le passé.");

  const [enclos, soigneur] = await Promise.all([
    prisma.enclos.findUnique({ where: { id: enclosId }, select: { id: true } }),
    prisma.utilisateur.findFirst({
      where: {
        id: assigneeId,
        pole: "SOINS",
        role: { in: ["AGENT", "ADJOINT"] },
        actif: true,
      },
      select: { id: true },
    }),
  ]);
  if (!enclos) throw refus(404, "INCONNU", "Cet enclos n'existe pas.");
  if (!soigneur)
    throw refus(422, "SOIGNEUR", "Ce soigneur n'est pas dans le pôle soins.");

  const tache = await prisma.tache.create({
    data: {
      type,
      enclosId,
      assigneeId,
      creeParId,
      datePrevue: instantAParis(date, heure),
    },
    select: SELECTION_TACHE,
  });
  return versTacheSoins(tache);
}
