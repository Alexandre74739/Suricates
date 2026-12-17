import { CHAMPS_PREFERENCES, type Preferences } from "#shared/preferences";

export default defineEventHandler(async (event): Promise<Preferences> => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });
  return prisma.utilisateur.findUniqueOrThrow({
    where: { id: utilisateur.id },
    select: CHAMPS_PREFERENCES,
  });
});
