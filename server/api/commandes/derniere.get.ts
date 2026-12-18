import { renderSVG } from "uqr";

export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });

  const commande = await prisma.commande.findFirst({
    where: { utilisateurId: utilisateur.id },
    orderBy: { creeLe: "desc" },
    select: {
      numero: true,
      creeLe: true,
      dateVisite: true,
      nbPlein: true,
      nbReduit: true,
      nbGratuit: true,
      prixPleinCentimes: true,
      prixReduitCentimes: true,
      totalCentimes: true,
      utilisateur: { select: { prenom: true, nom: true } },
    },
  });
  if (!commande) {
    throw createError({ statusCode: 404, statusMessage: "Aucune commande." });
  }

  setResponseHeader(event, "cache-control", "private, no-store");
  return {
    ...commande,
    dateVisite: commande.dateVisite.toISOString().slice(0, 10),
    qrCode: renderSVG(commande.numero, { border: 0, blackColor: "#26221D" }),
  };
});
