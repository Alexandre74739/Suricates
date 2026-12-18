import {
  NEON_AUTH_SESSION_DATA_COOKIE_NAME,
  serializeSetCookie,
} from "@neondatabase/auth/server";
import { z } from "zod";

const schema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});

// Réponse volontairement neutre : elle ne dit pas qu'un compte existe avec cette adresse
// (sinon la route servirait à tester quelles adresses sont inscrites).
const DEJA_UTILISE = {
  code: "EMAIL_INDISPONIBLE",
  message: "Cette adresse ne peut pas être utilisée.",
};

export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });
  if (utilisateur.role !== "CLIENT") {
    throw createError({
      statusCode: 403,
      statusMessage:
        "Les comptes du personnel sont gérés par l'administration.",
    });
  }
  const { email } = await readValidatedBody(event, schema.parse);
  if (email === utilisateur.email) return { email };

  const dejaPris = await prisma.$queryRaw<unknown[]>`
    SELECT 1 FROM neon_auth."user" WHERE lower(email) = ${email} AND id <> ${utilisateur.authId}::uuid`;
  if (dejaPris.length) {
    setResponseStatus(event, 409);
    return DEJA_UTILISE;
  }

  try {
    await prisma.$transaction([
      prisma.utilisateur.update({
        where: { id: utilisateur.id },
        data: { email },
      }),
      prisma.$executeRaw`
        UPDATE neon_auth."user" SET email = ${email}, "emailVerified" = false, "updatedAt" = now()
        WHERE id = ${utilisateur.authId}::uuid`,
    ]);
  } catch (erreur) {
    if ((erreur as { code?: string }).code === "P2002") {
      setResponseStatus(event, 409);
      return DEJA_UTILISE;
    }
    throw erreur;
  }

  appendResponseHeader(
    event,
    "set-cookie",
    serializeSetCookie({
      name: NEON_AUTH_SESSION_DATA_COOKIE_NAME,
      value: "",
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 0,
    }),
  );
  return { email };
});
