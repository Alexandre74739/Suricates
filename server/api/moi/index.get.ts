import type { UtilisateurConnecte } from "#shared/droits";

export default defineEventHandler(async (event): Promise<{ utilisateur: UtilisateurConnecte | null }> => {
  const utilisateur = await lireUtilisateur(event);
  if (!utilisateur?.actif) return { utilisateur: null };

  const { id, email, prenom, nom, role, pole } = utilisateur;
  return { utilisateur: { id, email, prenom, nom, role, pole } };
});
