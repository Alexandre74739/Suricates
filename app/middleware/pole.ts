import { POLES, ROLES_EMPLOYES, type Pole } from "#shared/droits";

// Pages d'un pôle : le pôle est lu dans le chemin, /employe/accueil/caisse → ACCUEIL.
// On s'appuie sur le nom de route, identique en français et en anglais (employe-accueil-caisse).
export default defineNuxtRouteMiddleware((to) => {
  const nom = String(useRouteBaseName()(to) ?? "");
  const pole = nom.split("-")[1]?.toUpperCase() as Pole | undefined;
  if (!pole || !POLES.includes(pole)) {
    throw new Error(`Middleware « pole » sur une page hors d'un dossier de pôle : ${nom}`);
  }
  return garde(to, { roles: ROLES_EMPLOYES, pole });
});
