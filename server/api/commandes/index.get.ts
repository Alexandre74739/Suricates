import { renderSVG } from "uqr";
import { aujourdhuiAParis } from "#shared/parc";

export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });

  const commandes = await prisma.commande.findMany({
    where: { utilisateurId: utilisateur.id },
    orderBy: { dateVisite: "desc" },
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
      entreeValideeLe: true,
      utilisateur: { select: { prenom: true, nom: true } },
    },
  });

  setResponseHeader(event, "cache-control", "private, no-store");
  const aujourdhui = aujourdhuiAParis();
  return commandes.map((commande) => {
    const dateVisite = commande.dateVisite.toISOString().slice(0, 10);
    const aVenir = dateVisite >= aujourdhui && !commande.entreeValideeLe;
    return {
      ...commande,
      dateVisite,
      aVenir,
      qrCode: aVenir
        ? renderSVG(commande.numero, { border: 0, blackColor: "#26221D" })
        : "",
    };
  });
});
