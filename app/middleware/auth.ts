// Pages réservées aux personnes connectées, quel que soit leur rôle.
export default defineNuxtRouteMiddleware((to) => garde(to));
