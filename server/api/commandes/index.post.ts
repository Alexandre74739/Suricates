import { z } from "zod";
import { estFerme, estReservable } from "#shared/parc";

const quantite = z.number().int().min(0);
const schema = z
  .object({
    date: z.iso.date(),
    nbPlein: quantite,
    nbReduit: quantite,
    nbGratuit: quantite,
    cgvAcceptees: z.literal(true),
  })
  .refine((c) => c.nbPlein + c.nbReduit >= 1);

export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });
  const { date, nbPlein, nbReduit, nbGratuit } = await readValidatedBody(event, schema.parse);

  if (estFerme(date)) throw refus(422, "FERME", "Le parc est fermé ce jour-là.");
  if (!estReservable(date)) throw refus(422, "HORS_PERIODE", "Cette date n'est pas réservable.");

  const tarifs = await prisma.tarif.findMany();
  const prix = Object.fromEntries(tarifs.map((t) => [t.code, t.prixCentimes]));
  const prixPleinCentimes = prix.PLEIN!;
  const prixReduitCentimes = prix.REDUIT!;

  // Sérialisable : deux achats simultanés ne peuvent pas dépasser la jauge ensemble.
  try {
    return await prisma.$transaction(
      async (tx) => {
        const restantes = await placesRestantes(date, tx);
        if (nbPlein + nbReduit + nbGratuit > restantes) {
          throw refus(409, "COMPLET", "Plus assez de places pour cette date.", { restantes });
        }
        const { numero } = await tx.commande.create({
          data: {
            numero: genererNumero(date.slice(0, 4)),
            canal: "EN_LIGNE",
            dateVisite: versDateVisite(date),
            nbPlein,
            nbReduit,
            nbGratuit,
            prixPleinCentimes,
            prixReduitCentimes,
            totalCentimes: nbPlein * prixPleinCentimes + nbReduit * prixReduitCentimes,
            utilisateurId: utilisateur.id,
          },
          select: { numero: true },
        });
        return { numero };
      },
      { isolationLevel: "Serializable" },
    );
  } catch (erreur) {
    // P2034 : achat simultané ; P2002 : numéro déjà tiré.
    if (["P2034", "P2002"].includes((erreur as { code?: string }).code ?? "")) {
      throw refus(409, "REESSAYER", "Le paiement n'a pas abouti, merci de réessayer.");
    }
    throw erreur;
  }
});
