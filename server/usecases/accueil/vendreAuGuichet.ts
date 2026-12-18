import { aujourdhuiAParis, estFerme } from "#shared/parc";
import { enregistrerCommande } from "../billetterie/enregistrerCommande";

export type VenteGuichet = {
  agentId: number;
  nbPlein: number;
  nbReduit: number;
  nbGratuit: number;
};

export async function vendreAuGuichet({
  agentId,
  nbPlein,
  nbReduit,
  nbGratuit,
}: VenteGuichet) {
  const date = aujourdhuiAParis();
  if (estFerme(date))
    throw refus(422, "FERME", "Le parc est fermé aujourd'hui.");

  const { numero, totalCentimes } = await enregistrerCommande({
    date,
    canal: "GUICHET",
    nbPlein,
    nbReduit,
    nbGratuit,
    venduParId: agentId,
    entreeValideeParId: agentId,
  });
  return { numero, totalCentimes, bracelets: nbPlein + nbReduit + nbGratuit };
}
