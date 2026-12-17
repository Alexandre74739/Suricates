import type { UtilisateurConnecte } from "#shared/droits";

// Personne connectée, pour l'interface (en-tête, middlewares de page). Un compte désactivé
// est traité comme déconnecté. Les routes API ne s'y fient pas : elles appellent requireUtilisateur.
export default defineEventHandler(async (event): Promise<{ utilisateur: UtilisateurConnecte | null }> => {
  const utilisateur = await lireUtilisateur(event);
  if (!utilisateur?.actif) return { utilisateur: null };

  const { id, email, prenom, nom, role, pole } = utilisateur;
  return { utilisateur: { id, email, prenom, nom, role, pole } };
});
