import { aujourdhuiAParis } from "#shared/parc";
import type { Prisma } from "../../generated/prisma/client";

export const SELECTION_CONTROLE = {
  numero: true,
  canal: true,
  dateVisite: true,
  nbPlein: true,
  nbReduit: true,
  nbGratuit: true,
  entreeValideeLe: true,
  utilisateur: { select: { prenom: true, nom: true } },
  entreeValideePar: { select: { prenom: true } },
} satisfies Prisma.CommandeSelect;

type CommandeControle = Prisma.CommandeGetPayload<{
  select: typeof SELECTION_CONTROLE;
}>;

export type StatutBillet = "A_VALIDER" | "DEJA_ENTREE" | "AUTRE_DATE";

export function statutBillet(
  dateVisite: string,
  entreeValideeLe: Date | null,
  aujourdhui: string,
): StatutBillet {
  if (entreeValideeLe) return "DEJA_ENTREE";
  return dateVisite === aujourdhui ? "A_VALIDER" : "AUTRE_DATE";
}

export function versBilletControle(
  commande: CommandeControle,
  aujourdhui = aujourdhuiAParis(),
) {
  const dateVisite = commande.dateVisite.toISOString().slice(0, 10);
  return {
    numero: commande.numero,
    canal: commande.canal,
    dateVisite,
    nbPlein: commande.nbPlein,
    nbReduit: commande.nbReduit,
    nbGratuit: commande.nbGratuit,
    client: commande.utilisateur,
    entreeValideeLe: commande.entreeValideeLe,
    entreeValideePar: commande.entreeValideePar?.prenom ?? null,
    statut: statutBillet(dateVisite, commande.entreeValideeLe, aujourdhui),
  };
}

export type BilletControle = ReturnType<typeof versBilletControle>;
