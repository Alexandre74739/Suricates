import {
  handleAuthProxyRequest,
  NEON_AUTH_SESSION_COOKIE_NAME,
} from "@neondatabase/auth/server";
import type { H3Event } from "h3";

// Neon Auth ne fournit pas d'adaptateur Nuxt : on s'appuie sur sa boîte à outils générique
// (@neondatabase/auth/server, en bêta, d'où la version figée dans package.json).
// Le navigateur ne parle jamais directement à Neon Auth : il passe par /api/auth/*
// (server/api/auth/[...].ts), qui pose les cookies de session sur notre domaine.

export type SessionAuth = {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
};

export function configNeonAuth() {
  const { neonAuth } = useRuntimeConfig();
  if (!neonAuth.baseUrl || !neonAuth.cookieSecret) {
    throw createError({
      statusCode: 500,
      statusMessage: "Neon Auth n'est pas configuré (NEON_AUTH_BASE_URL, NUXT_NEON_AUTH_COOKIE_SECRET).",
    });
  }
  return { baseUrl: neonAuth.baseUrl, cookieSecret: neonAuth.cookieSecret };
}

// Recopie les Set-Cookie d'une réponse Neon Auth sur la réponse en cours.
// getSetCookie() garde les cookies séparés (un get('set-cookie') les fusionnerait).
export function transmettreCookies(event: H3Event, reponse: Response) {
  for (const cookie of reponse.headers.getSetCookie()) {
    appendResponseHeader(event, "set-cookie", cookie);
  }
}

// Session Neon Auth de la requête, ou null. Mise en cache dans event.context :
// plusieurs appels dans une même requête ne coûtent qu'une vérification.
// La toolkit garde la session dans un cookie signé quelques minutes : la plupart des appels
// n'interrogent pas Neon Auth.
export async function lireSessionAuth(event: H3Event): Promise<SessionAuth | null> {
  if (event.context.sessionAuth !== undefined) return event.context.sessionAuth;

  let session: SessionAuth | null = null;
  // Sans cookie de session, inutile de déranger Neon Auth.
  if (getRequestHeader(event, "cookie")?.includes(NEON_AUTH_SESSION_COOKIE_NAME)) {
    const headers = new Headers(getRequestHeaders(event) as Record<string, string>);
    for (const nom of ["content-type", "content-length", "transfer-encoding"]) headers.delete(nom);

    const reponse = await handleAuthProxyRequest({
      request: new Request(getRequestURL(event), { method: "GET", headers }),
      path: "get-session",
      ...configNeonAuth(),
    });
    transmettreCookies(event, reponse);
    if (reponse.ok) {
      const donnees = await reponse.json().catch(() => null);
      session = donnees?.user ?? null;
    }
  }

  event.context.sessionAuth = session;
  return session;
}
