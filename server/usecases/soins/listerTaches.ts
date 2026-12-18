import { ajouterJours, aujourdhuiAParis, instantAParis } from "#shared/parc";
import { FILTRE_SOINS, SELECTION_TACHE, versTacheSoins } from "./tacheSoins";

export async function listerTaches(date: string) {
  const debut = instantAParis(date);
  const fin = instantAParis(ajouterJours(date, 1));
  const retards =
    date === aujourdhuiAParis()
      ? [{ datePrevue: { lt: debut }, statut: { not: "TERMINEE" as const } }]
      : [];

  const taches = await prisma.tache.findMany({
    where: {
      ...FILTRE_SOINS,
      OR: [{ datePrevue: { gte: debut, lt: fin } }, ...retards],
    },
    orderBy: [{ datePrevue: "asc" }, { id: "asc" }],
    select: SELECTION_TACHE,
  });

  return taches.map((tache) => versTacheSoins(tache));
}
