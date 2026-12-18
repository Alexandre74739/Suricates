export type JourDuMois = { jour: number; mois: number };

export const SAISONS = [
  { cle: "basse", ouverture: "10:00", fermeture: "17:00" },
  { cle: "moyenne", ouverture: "09:30", fermeture: "18:30" },
  { cle: "haute", ouverture: "09:30", fermeture: "19:30" },
] as const;

// Dates incluses, reconduites chaque année.
export const FERMETURE_HIVERNALE: { debut: JourDuMois; fin: JourDuMois } = {
  debut: { jour: 5, mois: 1 },
  fin: { jour: 6, mois: 2 },
};

export const JOURS_FERIES_FERMES: JourDuMois[] = [
  { jour: 1, mois: 1 },
  { jour: 1, mois: 5 },
  { jour: 25, mois: 12 },
];

export const PLAN_PDF = "/plan-du-domaine-des-suricates.pdf";

export const MOIS_RESERVATION_MAX = 12;

// Les dates de visite circulent au format AAAA-MM-JJ, sans heure : elles se comparent comme des chaînes.
export function aujourdhuiAParis(maintenant = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(maintenant);
}

function decouper(date: string) {
  const [annee = 0, mois = 0, jour = 0] = date.split("-").map(Number);
  return { annee, mois, jour };
}

export function dateMaxReservation(aujourdhui: string) {
  const { annee, mois, jour } = decouper(aujourdhui);
  return new Date(Date.UTC(annee, mois - 1 + MOIS_RESERVATION_MAX, jour)).toISOString().slice(0, 10);
}

export function estFerme(date: string) {
  const { mois, jour } = decouper(date);
  const rang = mois * 100 + jour;
  const { debut, fin } = FERMETURE_HIVERNALE;
  if (rang >= debut.mois * 100 + debut.jour && rang <= fin.mois * 100 + fin.jour) return true;
  return JOURS_FERIES_FERMES.some((f) => f.mois === mois && f.jour === jour);
}

export function estReservable(date: string, aujourdhui = aujourdhuiAParis()) {
  return date >= aujourdhui && date <= dateMaxReservation(aujourdhui) && !estFerme(date);
}

// Basse saison d'octobre à mars, moyenne d'avril à juin et en septembre, haute en juillet-août.
export function saisonDu(date: string) {
  const { mois } = decouper(date);
  const cle = mois >= 7 && mois <= 8 ? "haute" : mois >= 4 && mois <= 9 ? "moyenne" : "basse";
  return SAISONS.find((s) => s.cle === cle)!;
}

export function derniereEntree(fermeture: string) {
  const [heures = 0, minutes = 0] = fermeture.split(":").map(Number);
  return `${String(heures - 1).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function ajouterJours(date: string, jours: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

export function instantAParis(date: string, heure = "00:00") {
  const naif = new Date(`${date}T${heure}:00Z`);
  const parties = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(naif)
      .map((p) => [p.type, p.value]),
  );
  const affiche = Date.UTC(
    Number(parties.year),
    Number(parties.month) - 1,
    Number(parties.day),
    Number(parties.hour),
    Number(parties.minute),
  );
  return new Date(naif.getTime() - (affiche - naif.getTime()));
}
