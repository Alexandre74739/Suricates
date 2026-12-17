import {
  NEON_AUTH_SESSION_COOKIE_NAME,
  NEON_AUTH_SESSION_DATA_COOKIE_NAME,
  serializeSetCookie,
} from "@neondatabase/auth/server";
import { z } from "zod";

const schema = z.object({ motDePasse: z.string().min(1) });

// Suppression du compte par le client lui-même (RGPD, droit à l'effacement).
// Effacé : identité, email, préférences, identifiants et sessions Neon Auth.
// Anonymisé : les commandes restent (obligation comptable) et les traces du journal d'accès
// aussi, mais plus rien ne les relie à la personne.
// Neon Auth en mode managé n'ouvre pas « delete-user » : on supprime la ligne de neon_auth."user",
// ce qui efface en cascade ses sessions et ses identifiants.
export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });
  // L'admin passe requireUtilisateur partout ; les comptes du personnel se gèrent dans l'administration.
  if (utilisateur.role !== "CLIENT") {
    throw createError({ statusCode: 403, statusMessage: "Les comptes du personnel sont gérés par l'administration." });
  }
  const { motDePasse } = await readValidatedBody(event, schema.parse);

  // Confirmation par le mot de passe : on tente une connexion auprès de Neon Auth.
  // La session ainsi ouverte disparaît avec le compte juste après.
  const { baseUrl } = configNeonAuth();
  const verification = await fetch(`${baseUrl}/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: getRequestURL(event).origin },
    body: JSON.stringify({ email: utilisateur.email, password: motDePasse }),
  });
  if (!verification.ok) {
    setResponseStatus(event, 403);
    return { code: "INVALID_PASSWORD", message: "Mot de passe incorrect." };
  }

  await prisma.$transaction([
    prisma.commande.updateMany({ where: { utilisateurId: utilisateur.id }, data: { utilisateurId: null } }),
    prisma.journalAcces.updateMany({ where: { cibleId: utilisateur.id }, data: { cibleId: null } }),
    prisma.journalAcces.updateMany({ where: { auteurId: utilisateur.id }, data: { auteurId: null } }),
    prisma.utilisateur.delete({ where: { id: utilisateur.id } }),
    prisma.$executeRaw`DELETE FROM neon_auth."user" WHERE id = ${utilisateur.authId}::uuid`,
  ]);

  // Sans ce nettoyage, le cookie de session mis en cache ferait encore croire à une connexion
  // pendant quelques minutes.
  for (const name of [NEON_AUTH_SESSION_COOKIE_NAME, NEON_AUTH_SESSION_DATA_COOKIE_NAME]) {
    appendResponseHeader(
      event,
      "set-cookie",
      serializeSetCookie({ name, value: "", path: "/", httpOnly: true, secure: true, sameSite: "lax", maxAge: 0 }),
    );
  }
  return { supprime: true };
});
