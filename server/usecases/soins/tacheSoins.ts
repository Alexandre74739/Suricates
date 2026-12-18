import { aujourdhuiAParis, instantAParis } from "#shared/parc";
import { TYPES_TACHE_SOINS, type TacheSoins } from "#shared/soins";
import type { Prisma } from "../../generated/prisma/client";

export const FILTRE_SOINS = {
  type: { in: [...TYPES_TACHE_SOINS] },
} satisfies Prisma.TacheWhereInput;

export const SELECTION_TACHE = {
  id: true,
  type: true,
  datePrevue: true,
  statut: true,
  compteRendu: true,
  enclos: {
    select: {
      id: true,
      espece: { select: { nom: true } },
      zone: { select: { nom: true } },
    },
  },
  assignee: { select: { id: true, prenom: true, nom: true } },
} satisfies Prisma.TacheSelect;

type TacheSelectionnee = Prisma.TacheGetPayload<{
  select: typeof SELECTION_TACHE;
}>;

export function versTacheSoins(
  tache: TacheSelectionnee,
  debutDuJour = instantAParis(aujourdhuiAParis()),
): TacheSoins {
  return {
    id: tache.id,
    type: tache.type as TacheSoins["type"],
    datePrevue: tache.datePrevue.toISOString(),
    statut: tache.statut,
    compteRendu: tache.compteRendu,
    enRetard: tache.statut !== "TERMINEE" && tache.datePrevue < debutDuJour,
    enclos: tache.enclos && {
      id: tache.enclos.id,
      espece: tache.enclos.espece.nom,
      zone: tache.enclos.zone.nom,
    },
    assignee: tache.assignee,
  };
}
