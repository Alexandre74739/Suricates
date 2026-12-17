// Charge la personne connectée pendant le rendu serveur, avant les middlewares de route :
// la page arrive déjà dans le bon état (en-tête, accès), sans clignotement.
export default defineNuxtPlugin({
  name: "utilisateur",
  async setup() {
    if (import.meta.server) await useUtilisateur().charger();
  },
});
