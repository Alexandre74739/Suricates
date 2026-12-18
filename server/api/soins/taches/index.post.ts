import { z } from "zod";
import { TYPES_TACHE_SOINS } from "#shared/soins";
import { planifierTache } from "../../../usecases/soins/planifierTache";

const schema = z.object({
  enclosId: z.number().int().positive(),
  assigneeId: z.number().int().positive(),
  type: z.enum(TYPES_TACHE_SOINS),
  date: z.iso.date(),
  heure: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});

export default defineEventHandler(async (event) => {
  const adjoint = await requireUtilisateur(event, {
    roles: ["ADJOINT"],
    pole: "SOINS",
  });
  const tache = await readValidatedBody(event, schema.parse);
  setResponseStatus(event, 201);
  return planifierTache({ creeParId: adjoint.id, ...tache });
});
