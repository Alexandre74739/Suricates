import { CHAMPS_PREFERENCES } from "#shared/preferences";

// Droit d'accès et de portabilité (RGPD) : tout ce que nous savons de la personne connectée,
// en un fichier JSON téléchargeable.
export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });
  const { email, prenom, nom, creeLe } = utilisateur;

  const preferences = await prisma.utilisateur.findUniqueOrThrow({
    where: { id: utilisateur.id },
    select: CHAMPS_PREFERENCES,
  });
  const commandes = await prisma.commande.findMany({
    where: { utilisateurId: utilisateur.id, statut: "PAYEE" },
    orderBy: { creeLe: "desc" },
    select: {
      numero: true,
      creeLe: true,
      dateVisite: true,
      nbPlein: true,
      nbReduit: true,
      nbGratuit: true,
      totalCentimes: true,
    },
  });

  setResponseHeader(event, "content-type", "application/json; charset=utf-8");
  setResponseHeader(event, "content-disposition", 'attachment; filename="mes-donnees-domaine-des-suricates.json"');
  return {
    exporteLe: new Date().toISOString(),
    compte: { email, prenom, nom, creeLe },
    preferences,
    commandes,
  };
});
