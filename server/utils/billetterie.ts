import type { Prisma } from "../generated/prisma/client";

type Client = Prisma.TransactionClient | typeof prisma;

export function versDateVisite(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

// Tout-petits compris, ventes en ligne et au guichet confondues.
export async function placesRestantes(date: string, client: Client = prisma) {
  const [{ jaugeJournaliere }, { _sum }] = await Promise.all([
    client.parametre.findUniqueOrThrow({ where: { id: 1 } }),
    client.commande.aggregate({
      where: { dateVisite: versDateVisite(date) },
      _sum: { nbPlein: true, nbReduit: true, nbGratuit: true },
    }),
  ]);
  const vendues = (_sum.nbPlein ?? 0) + (_sum.nbReduit ?? 0) + (_sum.nbGratuit ?? 0);
  return Math.max(0, jaugeJournaliere - vendues);
}

export function refus(statusCode: number, code: string, message: string, extra: Record<string, unknown> = {}) {
  return createError({ statusCode, statusMessage: message, data: { code, ...extra } });
}

// Aléatoire pour ne pas pouvoir deviner un numéro ; sans 0/O ni 1/I, lisible à voix haute.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function genererNumero(annee: string) {
  const octets = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(octets, (o) => ALPHABET[o % ALPHABET.length]).join("");
  return `SUR-${annee}-${code}`;
}
