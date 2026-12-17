import { CHAMPS_PREFERENCES, schemaPreferences, type Preferences } from "#shared/preferences";

// Chaque réglage s'enregistre seul, dès qu'il change : le corps ne contient que ce qui a bougé.
const schema = schemaPreferences.partial().strict();

export default defineEventHandler(async (event): Promise<Preferences> => {
  const utilisateur = await requireUtilisateur(event, { roles: ["CLIENT"] });
  const data = await readValidatedBody(event, schema.parse);
  return prisma.utilisateur.update({
    where: { id: utilisateur.id },
    data,
    select: CHAMPS_PREFERENCES,
  });
});
