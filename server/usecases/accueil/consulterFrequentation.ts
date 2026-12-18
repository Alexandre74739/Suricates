import { aujourdhuiAParis, estFerme } from "#shared/parc";

const JOURS_A_VENIR = 14;
const SOMME = { nbPlein: true, nbReduit: true, nbGratuit: true } as const;

type Somme = {
  nbPlein: number | null;
  nbReduit: number | null;
  nbGratuit: number | null;
};
const personnes = (s?: Somme) =>
  (s?.nbPlein ?? 0) + (s?.nbReduit ?? 0) + (s?.nbGratuit ?? 0);

function ajouterJours(date: string, jours: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

export async function consulterFrequentation() {
  const aujourdhui = aujourdhuiAParis();
  const jour = versDateVisite(aujourdhui);
  const fin = versDateVisite(ajouterJours(aujourdhui, JOURS_A_VENIR));

  const [{ jaugeJournaliere }, parCanal, entrees, parJour] = await Promise.all([
    prisma.parametre.findUniqueOrThrow({ where: { id: 1 } }),
    prisma.commande.groupBy({
      by: ["canal"],
      where: { dateVisite: jour },
      _sum: SOMME,
    }),
    prisma.commande.aggregate({
      where: { dateVisite: jour, entreeValideeLe: { not: null } },
      _sum: SOMME,
    }),
    prisma.commande.groupBy({
      by: ["dateVisite"],
      where: { dateVisite: { gt: jour, lte: fin } },
      _sum: SOMME,
    }),
  ]);

  const enLigne = personnes(parCanal.find((c) => c.canal === "EN_LIGNE")?._sum);
  const guichet = personnes(parCanal.find((c) => c.canal === "GUICHET")?._sum);
  const entres = personnes(entrees._sum);
  const vendus = new Map(
    parJour.map((j) => [
      j.dateVisite.toISOString().slice(0, 10),
      personnes(j._sum),
    ]),
  );

  return {
    jauge: jaugeJournaliere,
    aujourdhui: {
      date: aujourdhui,
      ferme: estFerme(aujourdhui),
      enLigne,
      guichet,
      entres,
      attendus: enLigne + guichet - entres,
      restantes: Math.max(0, jaugeJournaliere - enLigne - guichet),
    },
    aVenir: Array.from({ length: JOURS_A_VENIR }, (_, i) => {
      const date = ajouterJours(aujourdhui, i + 1);
      return { date, ferme: estFerme(date), vendus: vendus.get(date) ?? 0 };
    }),
  };
}
