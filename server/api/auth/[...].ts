import { handleAuthProxyRequest } from "@neondatabase/auth/server";
import { z } from "zod";
import { AGE_MINIMUM_COMPTE, estMajeur } from "#shared/droits";

// Inscription : la date de naissance n'est demandée que pour ce contrôle, elle n'est pas transmise
// à Neon Auth ni enregistrée chez nous. Les autres champs passent tels quels.
const inscription = z.looseObject({
  dateNaissance: z.iso.date(),
});

// Connexion par email et mot de passe uniquement : sans ces blocages, un compte pourrait
// s'ouvrir par Google en contournant le contrôle d'âge.
const CHEMINS_BLOQUES = ["sign-in/social", "link-social", "callback/"];

// Relais vers Neon Auth pour le client du navigateur (connexion, inscription, déconnexion…).
// /api/auth/sign-in/email → <NEON_AUTH_BASE_URL>/sign-in/email, cookies réécrits pour notre domaine.
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, "_") ?? "";
  if (CHEMINS_BLOQUES.some((chemin) => path.startsWith(chemin))) {
    throw createError({ statusCode: 404 });
  }

  let request = toWebRequest(event);

  if (path === "sign-up/email" && event.method === "POST") {
    const corps = inscription.safeParse(await readBody(event));
    if (!corps.success) {
      setResponseStatus(event, 400);
      return { code: "DATE_NAISSANCE_INVALIDE", message: "Date de naissance manquante ou invalide." };
    }
    const { dateNaissance, ...reste } = corps.data;
    if (dateNaissance < "1900-01-01" || !estMajeur(dateNaissance)) {
      setResponseStatus(event, 403);
      return { code: "AGE_MINIMUM", message: `Il faut avoir au moins ${AGE_MINIMUM_COMPTE} ans pour créer un compte.` };
    }
    // Le corps a été lu : on reconstruit la requête sans la date de naissance.
    const headers = new Headers(getRequestHeaders(event) as Record<string, string>);
    headers.delete("content-length");
    request = new Request(getRequestURL(event), { method: "POST", headers, body: JSON.stringify(reste) });
  }

  return handleAuthProxyRequest({ request, path, ...configNeonAuth() });
});
