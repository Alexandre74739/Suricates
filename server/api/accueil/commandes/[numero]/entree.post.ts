import { z } from "zod";
import { validerEntree } from "../../../../usecases/accueil/validerEntree";

const schema = z.object({ numero: z.string().trim().toUpperCase().max(40) });

export default defineEventHandler(async (event) => {
  const agent = await requireUtilisateur(event, { pole: "ACCUEIL" });
  const { numero } = await getValidatedRouterParams(event, schema.parse);
  return validerEntree({ agentId: agent.id, numero });
});
