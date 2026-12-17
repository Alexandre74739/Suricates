// Écoute « beforeinstallprompt » dès le démarrage, avant que le header ne soit monté :
// sinon l'événement peut partir avant qu'on ne l'attrape.
export default defineNuxtPlugin(() => {
  useInstallation();
});
