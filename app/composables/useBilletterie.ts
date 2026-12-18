import {
  aujourdhuiAParis,
  dateMaxReservation,
  estReservable,
} from "#shared/parc";
import { CLES_TARIFS, type CleTarif } from "./useTarifsBilletterie";

const entier = (valeur: unknown, defaut: number) =>
  valeur === undefined ? defaut : Math.max(0, Math.trunc(Number(valeur)) || 0);

// Choix repris de l'adresse au retour de la page de connexion.
export function useBilletterie() {
  const q = useRoute().query;
  const aujourdhui = aujourdhuiAParis();
  const dateMax = dateMaxReservation(aujourdhui);

  const dateValide =
    typeof q.date === "string" && estReservable(q.date, aujourdhui);
  const date = ref(dateValide ? String(q.date) : null);
  const quantites = reactive<Record<CleTarif, number>>({
    plein: entier(q.plein, 1),
    reduit: entier(q.reduit, 0),
    gratuit: entier(q.gratuit, 0),
  });

  // Pas d'await ici (le contexte Nuxt serait perdu) : la page attend `chargement`.
  const tarifsApi = useFetch("/api/tarifs");
  const prix = tarifsApi.data;
  const places = useFetch("/api/billetterie/places", {
    // Sans date choisie, le paramètre est omis (null deviendrait « ?date= »).
    query: { date: computed(() => date.value ?? undefined) },
  });

  const restantes = computed(() => {
    const ok = places.status.value === "success";
    const reponse = places.data.value;
    return ok && date.value && reponse?.date === date.value
      ? reponse.restantes
      : null;
  });

  const prixDe = (cle: CleTarif) =>
    cle === "gratuit"
      ? 0
      : (prix.value?.[cle === "plein" ? "PLEIN" : "REDUIT"] ?? 0);
  const somme = (valeur: (cle: CleTarif) => number) =>
    CLES_TARIFS.reduce((total, cle) => total + valeur(cle), 0);
  const personnes = computed(() => somme((cle) => quantites[cle]));
  const total = computed(() => somme((cle) => quantites[cle] * prixDe(cle)));

  const maxPour = (cle: CleTarif) =>
    restantes.value === null
      ? Infinity
      : quantites[cle] + Math.max(0, restantes.value - personnes.value);

  const sansAdulte = computed(() => quantites.plein + quantites.reduit === 0);
  const complet = computed(
    () => restantes.value !== null && personnes.value > restantes.value,
  );
  const pret = computed(
    () =>
      !!date.value &&
      !sansAdulte.value &&
      restantes.value !== null &&
      !complet.value,
  );

  return {
    aujourdhui,
    dateMax,
    date,
    quantites,
    restantes,
    prixDe,
    total,
    maxPour,
    tarifs: useTarifsBilletterie(prixDe),
    sansAdulte,
    complet,
    pret,
    rafraichirPlaces: places.refresh,
    chargement: Promise.all([tarifsApi, places]),
  };
}
