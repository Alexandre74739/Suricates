// Installation de l'app (PWA).
// Le bouton du header est visible dans tout navigateur capable d'installer depuis un bouton
// (Chrome, Edge, Opera, Samsung Internet), même une fois l'app installée. Il est masqué dans
// les autres (Safari, Firefox) et dans la fenêtre de l'app installée.

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type FenetreAvecInvite = Window & { __invitePwa?: BeforeInstallPromptEvent };

// État partagé côté navigateur uniquement (jamais modifié pendant le rendu serveur).
const invite = shallowRef<BeforeInstallPromptEvent | null>(null);
const compatible = shallowRef(false);
const dansApp = shallowRef(false);
let ecouteDemarree = false;

function demarrerEcoute() {
  if (ecouteDemarree) return;
  ecouteDemarree = true;

  compatible.value = "onbeforeinstallprompt" in window;

  const modeApp = window.matchMedia(
    "(display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: minimal-ui)",
  );
  dansApp.value =
    modeApp.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  modeApp.addEventListener("change", (e) => (dansApp.value = e.matches));

  // L'événement est capté par le script en tête de page (nuxt.config.ts), parfois avant ce code.
  const fenetre = window as FenetreAvecInvite;
  const recupererInvite = () => {
    if (fenetre.__invitePwa) invite.value = fenetre.__invitePwa;
  };
  recupererInvite();
  window.addEventListener("invite-pwa", recupererInvite);
}

export function useInstallation() {
  if (import.meta.client) demarrerEcoute();

  const boutonVisible = computed(() => compatible.value && !dansApp.value);

  // Sans invitation en attente (app déjà installée, ou refusée récemment), le navigateur
  // n'autorise pas à rouvrir sa fenêtre d'installation : le clic ne fait alors rien.
  async function lancerInstallation() {
    const evenement = invite.value;
    if (!evenement) return;
    // L'événement ne peut servir qu'une fois.
    invite.value = null;
    (window as FenetreAvecInvite).__invitePwa = undefined;
    await evenement.prompt();
  }

  return { boutonVisible, lancerInstallation };
}
