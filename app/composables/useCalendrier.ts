import { estFerme } from "#shared/parc";

export function useCalendrier(
  bornes: { min: string; max: string },
  depart: string,
) {
  const { localeProperties, locale } = useI18n();
  const langue = computed(
    () => localeProperties.value.language ?? locale.value,
  );
  const format = (options: Intl.DateTimeFormatOptions, iso: string) =>
    new Intl.DateTimeFormat(langue.value, {
      ...options,
      timeZone: "UTC",
    }).format(new Date(`${iso}T00:00:00Z`));

  const mois = ref(depart.slice(0, 7)); // AAAA-MM
  const premier = computed(() => mois.value <= bornes.min.slice(0, 7));
  const dernier = computed(() => mois.value >= bornes.max.slice(0, 7));

  function decaler(sens: -1 | 1) {
    const [a = 0, m = 0] = mois.value.split("-").map(Number);
    mois.value = new Date(Date.UTC(a, m - 1 + sens, 1))
      .toISOString()
      .slice(0, 7);
  }

  const titre = computed(() =>
    format({ month: "long", year: "numeric" }, `${mois.value}-01`),
  );

  // Lundi → dimanche : le 5 janvier 2026 était un lundi.
  const joursSemaine = computed(() =>
    Array.from({ length: 7 }, (_, i) => {
      const iso = `2026-01-${String(5 + i).padStart(2, "0")}`;
      return {
        court: format({ weekday: "short" }, iso),
        long: format({ weekday: "long" }, iso),
      };
    }),
  );

  const cases = computed(() => {
    const [a = 0, m = 0] = mois.value.split("-").map(Number);
    const nbJours = new Date(Date.UTC(a, m, 0)).getUTCDate();
    const decalage = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7;
    const jours = Array.from({ length: nbJours }, (_, i) => {
      const iso = `${mois.value}-${String(i + 1).padStart(2, "0")}`;
      const ferme = estFerme(iso);
      const dansPeriode = iso >= bornes.min && iso <= bornes.max;
      return {
        iso,
        numero: i + 1,
        ferme: ferme && dansPeriode,
        disponible: dansPeriode && !ferme,
        libelle: format({ dateStyle: "full" }, iso),
      };
    });
    return [...Array<null>(decalage).fill(null), ...jours];
  });

  return { mois, titre, premier, dernier, decaler, joursSemaine, cases };
}
