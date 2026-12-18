export type StatutBillet = "A_VALIDER" | "DEJA_ENTREE" | "AUTRE_DATE";

export type BilletControle = {
  numero: string;
  canal: "EN_LIGNE" | "GUICHET";
  dateVisite: string;
  nbPlein: number;
  nbReduit: number;
  nbGratuit: number;
  client: { prenom: string; nom: string } | null;
  entreeValideeLe: string | null;
  entreeValideePar: string | null;
  statut: StatutBillet;
};

export type VenteGuichet = {
  numero: string;
  totalCentimes: number;
  bracelets: number;
};

export const braceletsDe = (b: {
  nbPlein: number;
  nbReduit: number;
  nbGratuit: number;
}) => b.nbPlein + b.nbReduit + b.nbGratuit;
