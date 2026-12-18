export type NouvelleCommande = {
  date: string;
  canal: "EN_LIGNE" | "GUICHET";
  nbPlein: number;
  nbReduit: number;
  nbGratuit: number;
  utilisateurId?: number;
  venduParId?: number;
  entreeValideeParId?: number;
};

export async function enregistrerCommande(commande: NouvelleCommande) {
  const {
    date,
    canal,
    nbPlein,
    nbReduit,
    nbGratuit,
    utilisateurId,
    venduParId,
    entreeValideeParId,
  } = commande;

  const tarifs = await prisma.tarif.findMany();
  const prix = Object.fromEntries(tarifs.map((t) => [t.code, t.prixCentimes]));
  const prixPleinCentimes = prix.PLEIN!;
  const prixReduitCentimes = prix.REDUIT!;

  try {
    return await prisma.$transaction(
      async (tx) => {
        const restantes = await placesRestantes(date, tx);
        if (nbPlein + nbReduit + nbGratuit > restantes) {
          throw refus(409, "COMPLET", "Plus assez de places pour cette date.", {
            restantes,
          });
        }
        return tx.commande.create({
          data: {
            numero: genererNumero(date.slice(0, 4)),
            canal,
            dateVisite: versDateVisite(date),
            nbPlein,
            nbReduit,
            nbGratuit,
            prixPleinCentimes,
            prixReduitCentimes,
            totalCentimes:
              nbPlein * prixPleinCentimes + nbReduit * prixReduitCentimes,
            utilisateurId,
            venduParId,
            entreeValideeParId,
            entreeValideeLe: entreeValideeParId ? new Date() : null,
          },
          select: { numero: true, totalCentimes: true },
        });
      },
      { isolationLevel: "Serializable" },
    );
  } catch (erreur) {
    if (["P2034", "P2002"].includes((erreur as { code?: string }).code ?? "")) {
      throw refus(
        409,
        "REESSAYER",
        "La vente n'a pas abouti, merci de réessayer.",
      );
    }
    throw erreur;
  }
}
