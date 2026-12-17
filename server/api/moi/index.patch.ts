import { z } from "zod";

const schema = z.object({
  prenom: z.string().trim().min(1).max(80),
  nom: z.string().trim().min(1).max(80),
});

export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event);
  const donnees = await readValidatedBody(event, schema.parse);

  const { prenom, nom } = await prisma.utilisateur.update({
    where: { id: utilisateur.id },
    data: donnees,
  });
  return { prenom, nom };
});
