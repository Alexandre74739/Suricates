import { aujourdhuiAParis, instantAParis } from "#shared/parc";
import type { UtilisateurConnecte } from "#shared/droits";
import type {
  EnclosSoins,
  EtatEnclos,
  FicheEnclos,
  StatutTache,
  TacheSoins,
  TypeTacheSoins,
} from "#shared/soins";
import type { ErreurApi } from "./useErreurBilletterie";

export type NouvelleTache = {
  type: TypeTacheSoins;
  assigneeId: number;
  date: string;
  heure: string;
};

export const estPilote = (u: UtilisateurConnecte | null) =>
  u?.role === "ADJOINT" || u?.role === "ADMIN";

function messageErreur({ statusCode, data }: ErreurApi) {
  const code = data?.data?.code;
  if (import.meta.client && !navigator.onLine)
    return "Pas de connexion internet. Vérifiez le réseau, puis réessayez.";
  if (statusCode === 401)
    return "Votre session a expiré. Reconnectez-vous pour continuer.";
  if (code === "PAS_LA_VOTRE") return "Cette tâche est confiée à un collègue.";
  if (statusCode === 403) return "Action réservée au pôle soins.";
  if (code === "DATE_PASSEE")
    return "Choisissez une date à partir d'aujourd'hui.";
  if (code === "SOIGNEUR")
    return "Ce soigneur ne fait plus partie du pôle soins.";
  if (statusCode === 404) return "Introuvable : actualisez la page.";
  if (statusCode === 400) return "Saisie incomplète : vérifiez et réessayez.";
  return "Une erreur est survenue. Réessayez dans un instant.";
}

function useEnvoi() {
  const envoi = ref<string | number | null>(null);
  const erreur = ref<string | null>(null);

  async function lancer<T>(cle: string | number, action: () => Promise<T>) {
    envoi.value = cle;
    erreur.value = null;
    try {
      return await action();
    } catch (e) {
      erreur.value = messageErreur(e as ErreurApi);
      return null;
    } finally {
      envoi.value = null;
    }
  }

  return { envoi, erreur, lancer };
}

const patchTache = (id: number, statut: StatutTache, compteRendu?: string) =>
  $fetch<TacheSoins>(`/api/soins/taches/${id}`, {
    method: "PATCH",
    body: { statut, compteRendu },
  });

const normaliser = (texte: string) =>
  texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export async function useSoins() {
  const { utilisateur } = useUtilisateur();
  const { formatDateLongue } = useFormatage();
  const headers = useRequestHeaders(["cookie"]);
  const aujourdhui = aujourdhuiAParis();

  const date = ref(aujourdhui);
  const filtre = ref(estPilote(utilisateur.value) ? "pole" : "miennes");
  const recherche = ref("");

  const [taches, enclos] = await Promise.all([
    useFetch<TacheSoins[]>("/api/soins/taches", {
      query: { date },
      headers,
      default: () => [],
    }),
    useFetch<EnclosSoins[]>("/api/soins/enclos", {
      headers,
      default: () => [],
    }),
  ]);

  const { envoi, erreur, lancer } = useEnvoi();
  async function avancer(
    id: number,
    statut: StatutTache,
    compteRendu?: string,
  ) {
    const tache = await lancer(id, () => patchTache(id, statut, compteRendu));
    if (!tache) return;
    taches.data.value = taches.data.value.map((t) => (t.id === id ? tache : t));
    enclos.refresh();
  }

  const visibles = computed(() =>
    filtre.value === "pole"
      ? taches.data.value
      : taches.data.value.filter(
          (t) => !t.assignee || t.assignee.id === utilisateur.value?.id,
        ),
  );
  const debut = computed(() => instantAParis(date.value).toISOString());

  const groupes = computed(() =>
    [
      {
        titre: "En retard",
        taches: visibles.value.filter((t) => t.datePrevue < debut.value),
        alerte: true,
        vide: "",
      },
      {
        titre:
          date.value === aujourdhui
            ? "Aujourd'hui"
            : formatDateLongue(date.value),
        taches: visibles.value.filter((t) => t.datePrevue >= debut.value),
        alerte: false,
        vide:
          filtre.value === "miennes"
            ? "Rien pour vous ce jour-là."
            : "Aucune tâche prévue ce jour-là.",
      },
    ].filter((g) => g.taches.length || !g.alerte),
  );

  const zones = computed(() => {
    const mots = normaliser(recherche.value).split(/\s+/).filter(Boolean);
    const groupesZones = new Map<
      string,
      { nom: string; couleur: string; enclos: EnclosSoins[] }
    >();
    for (const e of enclos.data.value) {
      const texte = normaliser(`${e.espece} ${e.zone.nom}`);
      if (!mots.every((mot) => texte.includes(mot))) continue;
      const zone = groupesZones.get(e.zone.nom) ?? { ...e.zone, enclos: [] };
      zone.enclos.push(e);
      groupesZones.set(e.zone.nom, zone);
    }
    return [...groupesZones.values()];
  });

  return {
    date,
    filtre,
    recherche,
    groupes,
    zones,
    envoi,
    erreur,
    echec: computed(() => Boolean(taches.error.value || enclos.error.value)),
    chargement: computed(() => taches.status.value === "pending"),
    avancer,
    actualiser: () => Promise.all([taches.refresh(), enclos.refresh()]),
  };
}

export function useFicheEnclos(id: number) {
  const { utilisateur } = useUtilisateur();
  const {
    data: fiche,
    refresh,
    status,
  } = useFetch<FicheEnclos>(`/api/soins/enclos/${id}`, {
    headers: useRequestHeaders(["cookie"]),
  });
  const { envoi, erreur, lancer } = useEnvoi();

  const effectif = ref(0);
  watch(
    () => fiche.value?.enclos.effectif,
    (n) => n !== undefined && (effectif.value = n),
    { immediate: true },
  );

  async function modifier(changement: {
    effectif?: number;
    etat?: EtatEnclos;
  }) {
    const enclos = fiche.value?.enclos;
    if (!enclos) return;
    const resultat = await lancer("enclos", () =>
      $fetch<Pick<EnclosSoins, "effectif" | "etat">>(
        `/api/soins/enclos/${id}`,
        {
          method: "PATCH",
          body: { effectif: enclos.effectif, etat: enclos.etat, ...changement },
        },
      ),
    );
    if (resultat) Object.assign(enclos, resultat);
  }

  async function avancer(
    tacheId: number,
    statut: StatutTache,
    compteRendu?: string,
  ) {
    if (await lancer(tacheId, () => patchTache(tacheId, statut, compteRendu)))
      await refresh();
  }

  async function planifier(tache: NouvelleTache) {
    const creee = await lancer("planifier", () =>
      $fetch<TacheSoins>("/api/soins/taches", {
        method: "POST",
        body: { ...tache, enclosId: id },
      }),
    );
    if (creee) await refresh();
  }

  const groupes = computed(() =>
    fiche.value
      ? [
          {
            titre: "À venir",
            taches: fiche.value.aVenir,
            vide: "Rien de prévu pour cet enclos.",
          },
          {
            titre: "Historique",
            taches: fiche.value.historique,
            vide: "Aucune tâche terminée pour l'instant.",
          },
        ]
      : [],
  );

  return {
    fiche,
    chargement: computed(() => status.value === "pending"),
    pilote: computed(() => estPilote(utilisateur.value)),
    groupes,
    effectif,
    effectifModifie: computed(
      () => !!fiche.value && effectif.value !== fiche.value.enclos.effectif,
    ),
    envoi,
    erreur,
    avancer,
    changerEtat: (etat?: string) =>
      etat &&
      etat !== fiche.value?.enclos.etat &&
      modifier({ etat: etat as EtatEnclos }),
    enregistrerEffectif: () => modifier({ effectif: effectif.value }),
    planifier,
  };
}
