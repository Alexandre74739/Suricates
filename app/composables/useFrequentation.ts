const ACTUALISATION_MS = 60_000;

export async function useFrequentation() {
  const requete = useFetch("/api/accueil/frequentation", {
    headers: useRequestHeaders(["cookie"]),
  });
  const { data, refresh, status } = requete;

  let minuterie: ReturnType<typeof setInterval> | undefined;
  onMounted(() => (minuterie = setInterval(refresh, ACTUALISATION_MS)));
  onBeforeUnmount(() => clearInterval(minuterie));

  const jauge = computed(() => data.value?.jauge ?? 0);
  const jour = computed(() => data.value?.aujourdhui);
  const aVenir = computed(() => data.value?.aVenir ?? []);
  const vendus = computed(() =>
    jour.value ? jour.value.enLigne + jour.value.guichet : 0,
  );
  const pourcent = (n: number) =>
    jauge.value ? Math.min(100, Math.round((n / jauge.value) * 100)) : 0;

  const chiffres = computed(() =>
    jour.value
      ? [
          { libelle: "Entrés dans le parc", valeur: jour.value.entres },
          {
            libelle: "Attendus (billets en ligne)",
            valeur: jour.value.attendus,
          },
          { libelle: "Vendus en ligne", valeur: jour.value.enLigne },
          { libelle: "Vendus au guichet", valeur: jour.value.guichet },
        ]
      : [],
  );

  await requete;

  return {
    jauge,
    jour,
    aVenir,
    vendus,
    chiffres,
    pourcent,
    actualiser: refresh,
    chargement: computed(() => status.value === "pending"),
  };
}
