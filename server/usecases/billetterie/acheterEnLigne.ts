import { estFerme, estReservable } from "#shared/parc";
import { enregistrerCommande } from "./enregistrerCommande";

export type AchatEnLigne = {
  clientId: number;
  date: string;
  nbPlein: number;
  nbReduit: number;
  nbGratuit: number;
};

export async function acheterEnLigne({
  clientId,
  date,
  nbPlein,
  nbReduit,
  nbGratuit,
}: AchatEnLigne) {
  if (estFerme(date))
    throw refus(422, "FERME", "Le parc est fermé ce jour-là.");
  if (!estReservable(date))
    throw refus(422, "HORS_PERIODE", "Cette date n'est pas réservable.");

  const { numero } = await enregistrerCommande({
    date,
    canal: "EN_LIGNE",
    nbPlein,
    nbReduit,
    nbGratuit,
    utilisateurId: clientId,
  });
  return { numero };
}
