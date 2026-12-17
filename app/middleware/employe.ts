import { ROLES_EMPLOYES } from "#shared/droits";

// Espace employé commun (tableau de bord, équipe du jour) : agents et adjoints de tous les pôles.
export default defineNuxtRouteMiddleware((to) => garde(to, { roles: ROLES_EMPLOYES }));
