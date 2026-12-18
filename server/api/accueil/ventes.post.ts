import { z } from "zod";
import { vendreAuGuichet } from "../../usecases/accueil/vendreAuGuichet";

const quantite = z.number().int().min(0).max(500);
const schema = z
  .object({ nbPlein: quantite, nbReduit: quantite, nbGratuit: quantite })
  .refine((v) => v.nbPlein + v.nbReduit >= 1);

export default defineEventHandler(async (event) => {
  const agent = await requireUtilisateur(event, { pole: "ACCUEIL" });
  const quantites = await readValidatedBody(event, schema.parse);
  return vendreAuGuichet({ agentId: agent.id, ...quantites });
});
