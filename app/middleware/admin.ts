// Administration : admin seulement.
export default defineNuxtRouteMiddleware((to) => garde(to, { roles: ["ADMIN"] }));
