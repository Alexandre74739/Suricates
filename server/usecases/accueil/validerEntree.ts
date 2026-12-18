import { aujourdhuiAParis } from "#shared/parc";
import { SELECTION_CONTROLE, versBilletControle } from "./billetControle";

export type ValidationEntree = { agentId: number; numero: string };

export async function validerEntree({ agentId, numero }: ValidationEntree) {
  const aujourdhui = aujourdhuiAParis();

  const { count } = await prisma.commande.updateMany({
    where: {
      numero,
      dateVisite: versDateVisite(aujourdhui),
      entreeValideeLe: null,
    },
    data: { entreeValideeLe: new Date(), entreeValideeParId: agentId },
  });

  const commande = await prisma.commande.findUnique({
    where: { numero },
    select: SELECTION_CONTROLE,
  });
  if (!commande)
    throw refus(404, "INCONNUE", "Aucune commande ne porte ce numéro.");

  const billet = versBilletControle(commande, aujourdhui);
  if (count === 0) {
    if (billet.statut === "DEJA_ENTREE")
      throw refus(409, "DEJA_ENTREE", "Entrée déjà validée.", { billet });
    throw refus(422, "AUTRE_DATE", "Ce billet n'est pas valable aujourd'hui.", {
      billet,
    });
  }
  return billet;
}
