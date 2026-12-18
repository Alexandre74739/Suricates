import { z } from "zod";
import { consulterEnclos } from "../../../usecases/soins/consulterEnclos";

const parametres = z.object({ id: z.coerce.number().int().positive() });

export default defineEventHandler(async (event) => {
  await requireUtilisateur(event, { pole: "SOINS" });
  const { id } = await getValidatedRouterParams(event, parametres.parse);
  setResponseHeader(event, "cache-control", "private, no-store");
  return consulterEnclos(id);
});
