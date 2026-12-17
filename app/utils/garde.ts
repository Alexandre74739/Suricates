import type { LocationQuery, RouteLocationNormalized } from "vue-router";
import { aLeDroit, espaceDuRole, redirectionSure, type Exigences } from "#shared/droits";

// Logique commune des middlewares de route (app/middleware) :
// personne connectée → page de connexion, puis retour ici ; droits insuffisants → erreur 403.
// Ce n'est qu'un confort d'affichage : chaque route API revérifie avec requireUtilisateur.
export function garde(to: RouteLocationNormalized, exigences: Exigences = {}) {
  const { utilisateur } = useUtilisateur();
  if (!utilisateur.value) {
    const localePath = useLocalePath();
    return navigateTo({ path: localePath("/connexion"), query: { redirect: to.fullPath } });
  }
  if (!aLeDroit(utilisateur.value, exigences)) {
    return abortNavigation(createError({ statusCode: 403, statusMessage: "Accès refusé" }));
  }
}

// Où aller une fois connecté : la page demandée (?redirect=…) ou, à défaut, l'espace du rôle.
export function destinationApresConnexion(query: LocationQuery) {
  const { utilisateur } = useUtilisateur();
  const localePath = useLocalePath();
  return redirectionSure(query.redirect) ?? localePath(espaceDuRole(utilisateur.value?.role ?? "CLIENT"));
}
