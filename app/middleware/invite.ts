// Connexion et inscription : une personne déjà connectée part directement vers la page demandée
// (?redirect=…) ou, à défaut, vers son espace.
export default defineNuxtRouteMiddleware((to) => {
  const { utilisateur } = useUtilisateur();
  if (utilisateur.value) return navigateTo(destinationApresConnexion(to.query));
});
