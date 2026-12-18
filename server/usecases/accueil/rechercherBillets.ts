import { aujourdhuiAParis } from "#shared/parc";
import { SELECTION_CONTROLE, versBilletControle } from "./billetControle";

const RESULTATS_MAX = 20;

export async function rechercherBillets(recherche: string) {
  const aujourdhui = aujourdhuiAParis();
  const numero = recherche.trim().toUpperCase();
  const mots = recherche.trim().split(/\s+/);

  const commandes = await prisma.commande.findMany({
    where: {
      OR: [
        { numero },
        { numero: { endsWith: `-${numero}` } },
        {
          dateVisite: versDateVisite(aujourdhui),
          canal: "EN_LIGNE",
          AND: mots.map((mot) => ({
            utilisateur: {
              OR: [
                { prenom: { contains: mot, mode: "insensitive" as const } },
                { nom: { contains: mot, mode: "insensitive" as const } },
              ],
            },
          })),
        },
      ],
    },
    orderBy: [{ dateVisite: "desc" }, { creeLe: "desc" }],
    take: RESULTATS_MAX,
    select: SELECTION_CONTROLE,
  });

  return commandes.map((commande) => versBilletControle(commande, aujourdhui));
}
