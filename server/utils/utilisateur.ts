import type { H3Event } from "h3";
import { aLeDroit, type Exigences } from "#shared/droits";
import type { Utilisateur } from "../generated/prisma/client";
import type { SessionAuth } from "./neonAuth";

// Caches par requête de lireSessionAuth et lireUtilisateur.
declare module "h3" {
  interface H3EventContext {
    sessionAuth?: SessionAuth | null;
    utilisateur?: Utilisateur | null;
  }
}

// « Julie Martin » → prénom Julie, nom Martin. Sert pour les comptes créés hors de l'inscription (seed, console Neon)
// et en secours si l'inscription n'a pas pu enregistrer prénom et nom séparément.
function decouperNom(nomComplet: string) {
  const [prenom = "", ...reste] = nomComplet.trim().split(/\s+/);
  return { prenom, nom: reste.join(" ") };
}

// Utilisateur de l'application lié à la session Neon Auth, ou null si personne n'est connecté.
// À la première connexion, la ligne Utilisateur est créée avec le rôle CLIENT :
// seul l'admin (ou le seed) attribue un rôle d'employé.
export async function lireUtilisateur(event: H3Event): Promise<Utilisateur | null> {
  if (event.context.utilisateur !== undefined) return event.context.utilisateur;

  const session = await lireSessionAuth(event);
  let utilisateur: Utilisateur | null = null;
  if (session) {
    try {
      utilisateur = await prisma.utilisateur.upsert({
        where: { authId: session.id },
        update: {},
        create: { authId: session.id, email: session.email, ...decouperNom(session.name) },
      });
    } catch (erreur) {
      // Email déjà pris par une autre ligne : on ne rattache jamais un compte existant
      // sur la seule base de l'email (ce serait offrir ses droits au premier venu).
      if ((erreur as { code?: string }).code === "P2002") {
        throw createError({ statusCode: 409, statusMessage: "Un autre compte utilise déjà cette adresse." });
      }
      throw erreur;
    }
  }

  event.context.utilisateur = utilisateur;
  return utilisateur;
}

// À appeler en tête de chaque route API protégée : le middleware de page ne suffit pas.
// requireUtilisateur(event)                           → toute personne connectée
// requireUtilisateur(event, { roles: ["CLIENT"] })    → clients (et admin)
// requireUtilisateur(event, { pole: "ACCUEIL" })      → agents et adjoints de l'accueil (et admin)
export async function requireUtilisateur(event: H3Event, exigences: Exigences = {}) {
  const utilisateur = await lireUtilisateur(event);
  if (!utilisateur) {
    throw createError({ statusCode: 401, statusMessage: "Connexion requise." });
  }
  if (!utilisateur.actif || !aLeDroit(utilisateur, exigences)) {
    throw createError({ statusCode: 403, statusMessage: "Accès refusé." });
  }
  return utilisateur;
}
