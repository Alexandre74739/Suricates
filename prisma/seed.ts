import { existsSync, readFileSync } from "node:fs";
import { BlobNotFoundError, head, put } from "@vercel/blob";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Pole, type Role } from "../server/generated/prisma/client";
import { ZONES } from "./donnees/zones";
import { ANIMATIONS } from "./donnees/animations";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Une photo déjà dans Blob est réutilisée : le fichier source peut avoir quitté le dépôt.
async function photo(source: string | undefined, chemin: string) {
  if (!source) return null;
  if (source.startsWith("https://")) return source;
  try {
    return (await head(chemin)).url;
  } catch (erreur) {
    if (!(erreur instanceof BlobNotFoundError)) throw erreur;
  }
  if (!existsSync(source)) {
    console.warn(`Photo introuvable, ignorée : ${source}`);
    return null;
  }
  const { url } = await put(chemin, readFileSync(source), {
    access: "public",
    contentType: "image/webp",
  });
  return url;
}

const TARIFS_CENTIMES = { PLEIN: 2000, REDUIT: 1200 } as const;
const JAUGE_JOURNALIERE = 2500;

const EQUIPE: { prenom: string; nom: string; role: Role; pole?: Pole }[] = [
  { prenom: "Claire", nom: "Morel", role: "ADMIN" },
  { prenom: "Hugo", nom: "Bernard", role: "ADJOINT", pole: "ACCUEIL" },
  { prenom: "Léa", nom: "Garnier", role: "AGENT", pole: "ACCUEIL" },
  { prenom: "Inès", nom: "Fabre", role: "ADJOINT", pole: "SOINS" },
  { prenom: "Tom", nom: "Rousseau", role: "AGENT", pole: "SOINS" },
  { prenom: "Manon", nom: "Lefèvre", role: "ADJOINT", pole: "ANIMATIONS" },
  { prenom: "Noé", nom: "Girard", role: "AGENT", pole: "ANIMATIONS" },
  { prenom: "Julie", nom: "Martin", role: "CLIENT" },
];

// Comptes de démo dans Neon Auth (email + mot de passe SEED_MOT_DE_PASSE), pour pouvoir se connecter
// avec chaque rôle. Renvoie l'identifiant Neon Auth, qui devient authId. Relancer le seed retrouve
// le compte existant par une connexion.
async function compteNeonAuth(email: string, nomComplet: string): Promise<string | null> {
  const base = process.env.NEON_AUTH_BASE_URL;
  const password = process.env.SEED_MOT_DE_PASSE;
  if (!base || !password) return null;

  // Neon Auth n'accepte que les origines de confiance (localhost l'est en développement).
  const headers = { "content-type": "application/json", origin: process.env.SEED_ORIGINE ?? "http://localhost:3000" };
  const appel = (chemin: string, corps: object) =>
    fetch(`${base}/${chemin}`, { method: "POST", headers, body: JSON.stringify(corps) });

  let reponse = await appel("sign-up/email", { email, password, name: nomComplet });
  if (!reponse.ok) reponse = await appel("sign-in/email", { email, password });
  if (!reponse.ok) {
    console.warn(`Compte Neon Auth non créé pour ${email} : ${reponse.status} ${await reponse.text()}`);
    return null;
  }
  const { user } = (await reponse.json()) as { user: { id: string } };
  return user.id;
}

const COMMANDES_DEMO = [
  { numero: "SUR-2026-00101", creeLe: "2026-07-20T18:42:00Z", dateVisite: "2026-08-14", nbPlein: 2, nbReduit: 2, nbGratuit: 1, entreeValidee: "2026-08-14T08:05:00Z" },
  { numero: "SUR-2026-00238", creeLe: "2026-10-02T12:10:00Z", dateVisite: "2026-10-31", nbPlein: 2, nbReduit: 0, nbGratuit: 0 },
  { numero: "SUR-2026-00412", creeLe: "2026-12-10T20:31:00Z", dateVisite: "2027-04-10", nbPlein: 1, nbReduit: 1, nbGratuit: 0 },
];

type Soigneur = "agent" | "adjoint" | null;

const TACHES_DEMO: {
  type: "SOIN" | "NOURRISSAGE" | "NETTOYAGE";
  enclos: string;
  jour: number;
  heureUtc: string;
  soigneur: Soigneur;
  statut?: "A_FAIRE" | "EN_COURS" | "TERMINEE";
  compteRendu?: string;
}[] = [
  { type: "NOURRISSAGE", enclos: "suricates", jour: -2, heureUtc: "08:00", soigneur: "agent", statut: "TERMINEE", compteRendu: "Tout le groupe a mangé, rien à signaler." },
  { type: "SOIN", enclos: "girafes", jour: -2, heureUtc: "13:00", soigneur: "adjoint", statut: "TERMINEE", compteRendu: "Boiterie légère de la patte arrière gauche. Pansement posé, à revoir dans deux jours." },
  { type: "NOURRISSAGE", enclos: "suricates", jour: -1, heureUtc: "08:00", soigneur: "agent", statut: "TERMINEE", compteRendu: "Bon appétit, les deux petits commencent à manger des insectes." },
  { type: "NETTOYAGE", enclos: "lions", jour: -1, heureUtc: "09:00", soigneur: "agent", statut: "TERMINEE" },
  { type: "NETTOYAGE", enclos: "hippopotames", jour: -1, heureUtc: "14:00", soigneur: "agent" },
  { type: "SOIN", enclos: "fennecs", jour: -1, heureUtc: "15:30", soigneur: null },
  { type: "NOURRISSAGE", enclos: "suricates", jour: 0, heureUtc: "08:00", soigneur: "agent", statut: "TERMINEE", compteRendu: "RAS, tout le monde était au rendez-vous." },
  { type: "NETTOYAGE", enclos: "elephants", jour: 0, heureUtc: "08:30", soigneur: "agent", statut: "EN_COURS" },
  { type: "SOIN", enclos: "girafes", jour: 0, heureUtc: "09:30", soigneur: "adjoint" },
  { type: "NOURRISSAGE", enclos: "lemuriens", jour: 0, heureUtc: "10:00", soigneur: "agent" },
  { type: "NOURRISSAGE", enclos: "lions", jour: 0, heureUtc: "12:00", soigneur: "agent" },
  { type: "SOIN", enclos: "rhinoceros", jour: 0, heureUtc: "13:00", soigneur: null },
  { type: "NETTOYAGE", enclos: "loutres", jour: 0, heureUtc: "14:00", soigneur: "adjoint" },
  { type: "NOURRISSAGE", enclos: "pandas-roux", jour: 0, heureUtc: "15:00", soigneur: "agent" },
  { type: "NOURRISSAGE", enclos: "suricates", jour: 1, heureUtc: "08:00", soigneur: "agent" },
  { type: "SOIN", enclos: "girafes", jour: 1, heureUtc: "09:00", soigneur: "adjoint" },
  { type: "NETTOYAGE", enclos: "rhinoceros", jour: 1, heureUtc: "09:30", soigneur: "agent" },
  { type: "SOIN", enclos: "tigres", jour: 1, heureUtc: "13:30", soigneur: null },
  { type: "NOURRISSAGE", enclos: "suricates", jour: 2, heureUtc: "08:00", soigneur: "agent" },
  { type: "SOIN", enclos: "lemuriens", jour: 2, heureUtc: "10:00", soigneur: "adjoint" },
  { type: "NETTOYAGE", enclos: "manchots", jour: 3, heureUtc: "09:00", soigneur: "agent" },
];

const ETATS_DEMO: Record<string, "FERME" | "TRAVAUX"> = { rhinoceros: "TRAVAUX", fennecs: "FERME" };

function dureeMinutes(slug: string, type: "FIXE" | "PONCTUELLE", heure?: string) {
  if (type === "PONCTUELLE") return 45;
  if (!heure) return null;
  return slug.startsWith("spectacle") ? 30 : 20;
}

async function main() {
  for (const [code, prixCentimes] of Object.entries(TARIFS_CENTIMES)) {
    await prisma.tarif.upsert({
      where: { code: code as keyof typeof TARIFS_CENTIMES },
      update: {},
      create: { code: code as keyof typeof TARIFS_CENTIMES, prixCentimes },
    });
  }

  await prisma.parametre.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, jaugeJournaliere: JAUGE_JOURNALIERE },
  });

  if (!process.env.NEON_AUTH_BASE_URL || !process.env.SEED_MOT_DE_PASSE) {
    console.warn("NEON_AUTH_BASE_URL ou SEED_MOT_DE_PASSE absent : comptes de démo créés sans connexion possible.");
  }
  const equipe = new Map<string, number>();
  for (const membre of EQUIPE) {
    const identifiant = [membre.role, membre.pole].filter(Boolean).join("-").toLowerCase();
    const email = `${membre.prenom.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()}@domaine-des-suricates.test`;
    const authId = await compteNeonAuth(email, `${membre.prenom} ${membre.nom}`);
    const utilisateur = await prisma.utilisateur.upsert({
      where: { email },
      update: { role: membre.role, pole: membre.pole ?? null, ...(authId && { authId }) },
      create: {
        authId: authId ?? `seed-${identifiant}`,
        email,
        prenom: membre.prenom,
        nom: membre.nom,
        role: membre.role,
        pole: membre.pole,
      },
    });
    equipe.set(identifiant, utilisateur.id);
  }

  for (const commande of COMMANDES_DEMO) {
    const donnees = {
      canal: "EN_LIGNE" as const,
      utilisateurId: equipe.get("client"),
      dateVisite: new Date(`${commande.dateVisite}T00:00:00Z`),
      creeLe: new Date(commande.creeLe),
      nbPlein: commande.nbPlein,
      nbReduit: commande.nbReduit,
      nbGratuit: commande.nbGratuit,
      prixPleinCentimes: TARIFS_CENTIMES.PLEIN,
      prixReduitCentimes: TARIFS_CENTIMES.REDUIT,
      totalCentimes: commande.nbPlein * TARIFS_CENTIMES.PLEIN + commande.nbReduit * TARIFS_CENTIMES.REDUIT,
      entreeValideeLe: commande.entreeValidee ? new Date(commande.entreeValidee) : null,
      entreeValideeParId: commande.entreeValidee ? equipe.get("agent-accueil") : null,
    };
    await prisma.commande.upsert({
      where: { numero: commande.numero },
      update: donnees,
      create: { numero: commande.numero, ...donnees },
    });
  }

  const enclosParEspece = new Map<string, number>();
  for (const [ordre, zone] of ZONES.entries()) {
    const donnees = {
      nom: zone.nom,
      nomEn: zone.nomEn,
      couleur: zone.couleur,
      ordre,
    };
    const { id: zoneId } = await prisma.zone.upsert({
      where: { slug: zone.slug },
      update: donnees,
      create: { slug: zone.slug, ...donnees },
    });

    for (const [rang, { slug, nom, nomEn, effectif, photo: source }] of zone.especes.entries()) {
      const espece = { nom, nomEn, image: await photo(source, `enclos/${slug}.webp`) };
      const { id: especeId } = await prisma.espece.upsert({
        where: { slug },
        update: espece,
        create: { slug, ...espece },
      });
      const enclos = { zoneId, especeId, effectif, ordre: rang };
      const { id } = await prisma.enclos.upsert({
        where: { slug },
        update: enclos,
        create: { slug, ...enclos },
      });
      enclosParEspece.set(slug, id);
    }
  }

  const creeParId = equipe.get("adjoint-animations");
  for (const animation of ANIMATIONS) {
    const donnees = {
      titre: animation.titre,
      titreEn: animation.titreEn,
      description: animation.description,
      descriptionEn: animation.descriptionEn,
      image: await photo(animation.photo, `animations/${animation.slug}.webp`),
      alt: animation.alt ?? null,
      altEn: animation.altEn ?? null,
      type: animation.type,
      heure: animation.heure ?? null,
      dateHeure: animation.dateHeure ? new Date(animation.dateHeure) : null,
      dureeMinutes: dureeMinutes(animation.slug, animation.type, animation.heure),
      enclosId: animation.enclos ? enclosParEspece.get(animation.enclos) : null,
    };
    await prisma.animation.upsert({
      where: { slug: animation.slug },
      update: donnees,
      create: { slug: animation.slug, creeParId, ...donnees },
    });
  }

  const tachesSoins = await prisma.tache.count({ where: { type: { in: ["SOIN", "NOURRISSAGE", "NETTOYAGE"] } } });
  if (tachesSoins === 0) {
    const aujourdhui = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
    const jour = (decalage: number, heureUtc: string) => {
      const d = new Date(`${aujourdhui}T${heureUtc}:00Z`);
      d.setUTCDate(d.getUTCDate() + decalage);
      return d;
    };
    const agent = equipe.get("agent-soins");
    const adjoint = equipe.get("adjoint-soins");
    await prisma.tache.createMany({
      data: TACHES_DEMO.map((t) => ({
        type: t.type,
        enclosId: enclosParEspece.get(t.enclos),
        assigneeId: t.soigneur === "adjoint" ? adjoint : t.soigneur === "agent" ? agent : null,
        creeParId: adjoint,
        datePrevue: jour(t.jour, t.heureUtc),
        statut: t.statut ?? "A_FAIRE",
        compteRendu: t.compteRendu ?? null,
      })),
    });
    for (const [slug, etat] of Object.entries(ETATS_DEMO)) {
      await prisma.enclos.update({ where: { slug }, data: { etat } });
    }
  }

  console.log(
    `Seed terminé : ${ZONES.length} zones, ${enclosParEspece.size} enclos, ${ANIMATIONS.length} animations, ${EQUIPE.length} utilisateurs, ${COMMANDES_DEMO.length} commandes.`,
  );
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
