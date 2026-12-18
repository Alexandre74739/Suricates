import type { EtatEnclos } from "#shared/soins";

export type ModificationEnclos = {
  id: number;
  effectif: number;
  etat: EtatEnclos;
};

export async function modifierEnclos({
  id,
  effectif,
  etat,
}: ModificationEnclos) {
  const { count } = await prisma.enclos.updateMany({
    where: { id },
    data: { effectif, etat },
  });
  if (count === 0) throw refus(404, "INCONNU", "Cet enclos n'existe pas.");
  return { effectif, etat };
}
