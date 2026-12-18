import type { FicheEnclos } from "#shared/soins";
import { FILTRE_SOINS, SELECTION_TACHE, versTacheSoins } from "./tacheSoins";
import { filtreTachesOuvertes, SELECTION_ENCLOS } from "./listerEnclos";

const HISTORIQUE_MAX = 20;

export async function consulterEnclos(id: number): Promise<FicheEnclos> {
  const [enclos, tachesOuvertes, aVenir, historique, soigneurs] =
    await Promise.all([
      prisma.enclos.findUnique({ where: { id }, select: SELECTION_ENCLOS }),
      prisma.tache.count({
        where: { enclosId: id, ...filtreTachesOuvertes() },
      }),
      prisma.tache.findMany({
        where: { enclosId: id, ...FILTRE_SOINS, statut: { not: "TERMINEE" } },
        orderBy: { datePrevue: "asc" },
        select: SELECTION_TACHE,
      }),
      prisma.tache.findMany({
        where: { enclosId: id, ...FILTRE_SOINS, statut: "TERMINEE" },
        orderBy: { datePrevue: "desc" },
        take: HISTORIQUE_MAX,
        select: SELECTION_TACHE,
      }),
      prisma.utilisateur.findMany({
        where: {
          pole: "SOINS",
          role: { in: ["AGENT", "ADJOINT"] },
          actif: true,
        },
        orderBy: [{ prenom: "asc" }, { nom: "asc" }],
        select: { id: true, prenom: true, nom: true },
      }),
    ]);

  if (!enclos) throw refus(404, "INCONNU", "Cet enclos n'existe pas.");

  return {
    enclos: { ...enclos, espece: enclos.espece.nom, tachesOuvertes },
    aVenir: aVenir.map((t) => versTacheSoins(t)),
    historique: historique.map((t) => versTacheSoins(t)),
    soigneurs,
  };
}
