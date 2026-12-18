import type { ErreurApi } from "./useErreurBilletterie";

export function useErreurAccueil() {
  return ({ statusCode, data }: ErreurApi) => {
    const { code, restantes } = data?.data ?? {};
    if (import.meta.client && !navigator.onLine)
      return "Pas de connexion internet. Vérifiez le réseau, puis réessayez.";
    if (statusCode === 401)
      return "Votre session a expiré. Reconnectez-vous pour continuer.";
    if (statusCode === 403) return "Cette caisse est réservée au pôle accueil.";
    if (code === "COMPLET")
      return `Le parc est complet : il reste ${restantes ?? 0} place(s) aujourd'hui.`;
    if (code === "FERME")
      return "Le parc est fermé aujourd'hui : aucune vente possible.";
    if (code === "REESSAYER")
      return "La vente n'a pas abouti, merci de réessayer.";
    if (code === "INCONNUE") return "Aucune commande ne porte ce numéro.";
    if (statusCode === 400) return "Saisie incomplète : vérifiez et réessayez.";
    return "Une erreur est survenue. Réessayez dans un instant.";
  };
}
