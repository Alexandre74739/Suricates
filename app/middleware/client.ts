// Pages client : Mon compte, Mes billets, paiement.
export default defineNuxtRouteMiddleware((to) => garde(to, { roles: ["CLIENT"] }));
