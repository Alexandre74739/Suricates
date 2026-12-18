import { aujourdhuiAParis, estFerme } from "#shared/parc";
import type { VenteGuichet } from "#shared/accueil";
import { CLES_TARIFS, type CleTarif } from "./useTarifsBilletterie";
import type { ErreurApi } from "./useErreurBilletterie";

export async function useVenteGuichet() {
  const messageErreur = useErreurAccueil();
  const date = aujourdhuiAParis();
  const ferme = estFerme(date);

  const requeteTarifs = useFetch("/api/tarifs");
  const requetePlaces = useFetch("/api/billetterie/places", {
    key: "places-du-jour",
    query: { date },
  });
  const { data: prix } = requeteTarifs;
  const { data: places, refresh: rafraichirPlaces } = requetePlaces;

  const restantes = computed(() => places.value?.restantes ?? 0);
  const quantites = reactive<Record<CleTarif, number>>({
    plein: 0,
    reduit: 0,
    gratuit: 0,
  });
  const prixDe = (cle: CleTarif) =>
    cle === "plein"
      ? (prix.value?.PLEIN ?? 0)
      : cle === "reduit"
        ? (prix.value?.REDUIT ?? 0)
        : 0;
  const tarifs = useTarifsBilletterie(prixDe);

  const bracelets = computed(() =>
    CLES_TARIFS.reduce((n, cle) => n + quantites[cle], 0),
  );
  const total = computed(() =>
    CLES_TARIFS.reduce((t, cle) => t + quantites[cle] * prixDe(cle), 0),
  );
  const maxPour = (cle: CleTarif) =>
    quantites[cle] + Math.max(0, restantes.value - bracelets.value);
  const pret = computed(
    () =>
      !ferme &&
      quantites.plein + quantites.reduit >= 1 &&
      bracelets.value <= restantes.value,
  );

  const envoi = ref(false);
  const erreur = ref<string | null>(null);
  const vente = ref<VenteGuichet | null>(null);

  async function encaisser() {
    if (!pret.value || envoi.value) return;
    envoi.value = true;
    erreur.value = null;
    try {
      vente.value = await $fetch<VenteGuichet>("/api/accueil/ventes", {
        method: "POST",
        body: {
          nbPlein: quantites.plein,
          nbReduit: quantites.reduit,
          nbGratuit: quantites.gratuit,
        },
      });
    } catch (e) {
      erreur.value = messageErreur(e as ErreurApi);
    } finally {
      envoi.value = false;
      await rafraichirPlaces();
    }
  }

  function nouvelleVente() {
    vente.value = null;
    erreur.value = null;
    for (const cle of CLES_TARIFS) quantites[cle] = 0;
  }

  await Promise.all([requeteTarifs, requetePlaces]);

  return {
    date,
    ferme,
    restantes,
    tarifs,
    quantites,
    maxPour,
    bracelets,
    total,
    pret,
    envoi,
    erreur,
    vente,
    encaisser,
    nouvelleVente,
  };
}
