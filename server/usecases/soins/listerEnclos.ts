import type { EnclosSoins } from "#shared/soins";
import { ajouterJours, aujourdhuiAParis, instantAParis } from "#shared/parc";
import { FILTRE_SOINS } from "./tacheSoins";

export const SELECTION_ENCLOS = {
  id: true,
  effectif: true,
  etat: true,
  espece: { select: { nom: true } },
  zone: { select: { nom: true, couleur: true } },
} as const;

export function filtreTachesOuvertes() {
  return {
    ...FILTRE_SOINS,
    statut: { not: "TERMINEE" as const },
    datePrevue: { lt: instantAParis(ajouterJours(aujourdhuiAParis(), 1)) },
  };
}

export async function listerEnclos(): Promise<EnclosSoins[]> {
  const enclos = await prisma.enclos.findMany({
    orderBy: [{ zone: { ordre: "asc" } }, { ordre: "asc" }],
    select: {
      ...SELECTION_ENCLOS,
      _count: { select: { taches: { where: filtreTachesOuvertes() } } },
    },
  });

  return enclos.map(({ _count, espece, ...e }) => ({
    ...e,
    espece: espece.nom,
    tachesOuvertes: _count.taches,
  }));
}
