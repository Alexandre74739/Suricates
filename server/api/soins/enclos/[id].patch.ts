import { z } from "zod";
import { ETATS_ENCLOS } from "#shared/soins";
import { modifierEnclos } from "../../../usecases/soins/modifierEnclos";

const parametres = z.object({ id: z.coerce.number().int().positive() });
const schema = z.object({
  effectif: z.number().int().min(0).max(10_000),
  etat: z.enum(ETATS_ENCLOS),
});

export default defineEventHandler(async (event) => {
  await requireUtilisateur(event, { pole: "SOINS" });
  const { id } = await getValidatedRouterParams(event, parametres.parse);
  const modification = await readValidatedBody(event, schema.parse);
  return modifierEnclos({ id, ...modification });
});
