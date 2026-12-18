export const TYPES_TACHE_SOINS = ["SOIN", "NOURRISSAGE", "NETTOYAGE"] as const;
export const STATUTS_TACHE = ["A_FAIRE", "EN_COURS", "TERMINEE"] as const;
export const ETATS_ENCLOS = ["OUVERT", "FERME", "TRAVAUX"] as const;

export type TypeTacheSoins = (typeof TYPES_TACHE_SOINS)[number];
export type StatutTache = (typeof STATUTS_TACHE)[number];
export type EtatEnclos = (typeof ETATS_ENCLOS)[number];

export const LIBELLES_TYPE_TACHE: Record<TypeTacheSoins, string> = {
  SOIN: "Soin",
  NOURRISSAGE: "Nourrissage",
  NETTOYAGE: "Nettoyage",
};

export const LIBELLES_STATUT_TACHE: Record<StatutTache, string> = {
  A_FAIRE: "À faire",
  EN_COURS: "En cours",
  TERMINEE: "Terminée",
};

export const LIBELLES_ETAT_ENCLOS: Record<EtatEnclos, string> = {
  OUVERT: "Ouvert",
  FERME: "Fermé au public",
  TRAVAUX: "En travaux",
};

export type Personne = { id: number; prenom: string; nom: string };

export type TacheSoins = {
  id: number;
  type: TypeTacheSoins;
  datePrevue: string;
  statut: StatutTache;
  compteRendu: string | null;
  enRetard: boolean;
  enclos: { id: number; espece: string; zone: string } | null;
  assignee: Personne | null;
};

export type EnclosSoins = {
  id: number;
  espece: string;
  zone: { nom: string; couleur: string };
  effectif: number;
  etat: EtatEnclos;
  tachesOuvertes: number;
};

export type FicheEnclos = {
  enclos: EnclosSoins;
  aVenir: TacheSoins[];
  historique: TacheSoins[];
  soigneurs: Personne[];
};

export const COMPTE_RENDU_MAX = 1000;
