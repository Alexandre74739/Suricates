import { z } from "zod";

const schema = z.object({
  prenom: z.string().trim().min(1).max(80),
  nom: z.string().trim().min(1).max(80),
});

// Prénom et nom de la personne connectée. Appelée juste après l'inscription
// (Neon Auth ne stocke qu'un nom complet) ; servira aussi à Mon compte.
export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event);
  const donnees = await readValidatedBody(event, schema.parse);

  const { prenom, nom } = await prisma.utilisateur.update({
    where: { id: utilisateur.id },
    data: donnees,
  });
  return { prenom, nom };
});
