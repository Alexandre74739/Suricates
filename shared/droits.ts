// Règles d'accès communes aux middlewares de page (app/middleware) et aux routes API (server/utils/utilisateur.ts).
// Les valeurs reprennent les enums Role et Pole du schéma Prisma.

export type Role = "CLIENT" | "AGENT" | "ADJOINT" | "ADMIN";
export type Pole = "ACCUEIL" | "SOINS" | "ANIMATIONS";

// Ce que l'interface sait de la personne connectée (GET /api/moi).
export type UtilisateurConnecte = {
  id: number;
  email: string;
  prenom: string;
  nom: string;
  role: Role;
  pole: Pole | null;
};

export const ROLES_EMPLOYES: Role[] = ["AGENT", "ADJOINT"];
export const POLES: Pole[] = ["ACCUEIL", "SOINS", "ANIMATIONS"];

export type Exigences = {
  // Rôles autorisés. Absent : toute personne connectée.
  roles?: Role[];
  // Pôle exigé, pour les pages et routes propres à un pôle.
  pole?: Pole;
};

// L'admin a accès à tout. Un pôle exigé n'est jamais satisfait par un client (pôle nul).
export function aLeDroit(utilisateur: { role: Role; pole: Pole | null }, exigences: Exigences = {}) {
  if (utilisateur.role === "ADMIN") return true;
  if (exigences.roles && !exigences.roles.includes(utilisateur.role)) return false;
  if (exigences.pole && utilisateur.pole !== exigences.pole) return false;
  return true;
}

// Page d'arrivée après connexion, et cible du lien « Mon compte » de l'en-tête.
export function espaceDuRole(role: Role) {
  if (role === "ADMIN") return "/admin";
  if (ROLES_EMPLOYES.includes(role)) return "/employe";
  return "/compte";
}

// Retour après connexion : seulement un chemin interne (pas de //autre-site.fr).
export function redirectionSure(valeur: unknown) {
  return typeof valeur === "string" && valeur.startsWith("/") && !valeur.startsWith("//") ? valeur : null;
}

// Âge minimum pour ouvrir un compte : le compte sert à payer des billets, il faut être majeur.
export const AGE_MINIMUM_COMPTE = 18;

// Date du jour à Paris, au format AAAA-MM-JJ.
function aujourdhuiAParis(maintenant = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(maintenant);
}

// Dernière date de naissance autorisée (AAAA-MM-JJ) : avoir AGE_MINIMUM_COMPTE ans aujourd'hui.
export function naissanceMaximum(maintenant = new Date()) {
  const aujourdhui = aujourdhuiAParis(maintenant);
  return `${Number(aujourdhui.slice(0, 4)) - AGE_MINIMUM_COMPTE}${aujourdhui.slice(4)}`;
}

// Les dates AAAA-MM-JJ se comparent comme des chaînes.
export function estMajeur(dateNaissance: string, maintenant = new Date()) {
  return dateNaissance <= naissanceMaximum(maintenant);
}
