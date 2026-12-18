import { z } from "zod";
import { COMPTE_RENDU_MAX, STATUTS_TACHE } from "#shared/soins";
import { avancerTache } from "../../../usecases/soins/avancerTache";

const parametres = z.object({ id: z.coerce.number().int().positive() });
const schema = z.object({
  statut: z.enum(STATUTS_TACHE),
  compteRendu: z.string().trim().max(COMPTE_RENDU_MAX).nullish(),
});

export default defineEventHandler(async (event) => {
  const utilisateur = await requireUtilisateur(event, { pole: "SOINS" });
  const { id } = await getValidatedRouterParams(event, parametres.parse);
  const { statut, compteRendu } = await readValidatedBody(event, schema.parse);
  return avancerTache({ utilisateur, id, statut, compteRendu });
});
