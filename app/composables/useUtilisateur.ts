import { createAuthClient } from "@neondatabase/auth";
import { BetterAuthVanillaAdapter } from "@neondatabase/auth/vanilla/adapters";
// Les utilitaires h3 ne sont auto-importés que dans server/ : ici, import explicite.
import { appendResponseHeader } from "h3";
import { espaceDuRole, type UtilisateurConnecte } from "#shared/droits";

// Adaptateur explicite (c'est déjà celui par défaut) : sans lui, TypeScript ne sait pas
// quelle API renvoie createAuthClient et ne connaît ni signIn ni signUp.
function creerClientAuth() {
  return createAuthClient(`${window.location.origin}/api/auth`, { adapter: BetterAuthVanillaAdapter() });
}

let clientAuth: ReturnType<typeof creerClientAuth> | undefined;

// Client Neon Auth du navigateur (connexion, inscription, déconnexion).
// Il passe par notre relais /api/auth, jamais directement par Neon Auth.
export function useClientAuth() {
  if (import.meta.server) throw new Error("useClientAuth n'est utilisable que dans le navigateur.");
  return (clientAuth ??= creerClientAuth());
}

// Personne connectée, partagée par toute l'application (chargée par plugins/utilisateur.ts).
export function useUtilisateur() {
  const utilisateur = useState<UtilisateurConnecte | null>("utilisateur", () => null);
  // Cible du lien « Mon compte » : l'espace du rôle (sans session, /compte mène à la connexion).
  const espace = computed(() => espaceDuRole(utilisateur.value?.role ?? "CLIENT"));
  // Initiales affichées dans l'en-tête (Julie Martin → JM). Le nom peut manquer (compte sans nom de famille).
  const initiales = computed(() => {
    if (!utilisateur.value) return null;
    const { prenom, nom } = utilisateur.value;
    return `${prenom.charAt(0)}${nom.charAt(0)}`.toLocaleUpperCase("fr");
  });
  const event = useRequestEvent();
  const headers = useRequestHeaders(["cookie"]);

  async function charger() {
    const reponse = await $fetch.raw<{ utilisateur: UtilisateurConnecte | null }>("/api/moi", { headers });
    // Rendu serveur : le cookie de session rafraîchi doit aussi repartir vers le navigateur.
    if (event) {
      for (const cookie of reponse.headers.getSetCookie()) appendResponseHeader(event, "set-cookie", cookie);
    }
    utilisateur.value = reponse._data?.utilisateur ?? null;
    return utilisateur.value;
  }

  async function deconnecter() {
    await useClientAuth().signOut();
    utilisateur.value = null;
  }

  return { utilisateur, espace, initiales, charger, deconnecter };
}
