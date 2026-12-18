import { z } from "zod";
import { aujourdhuiAParis } from "#shared/parc";
import { listerTaches } from "../../../usecases/soins/listerTaches";

const schema = z.object({
  date: z.iso.date().optional(),
});

export default defineEventHandler(async (event) => {
  await requireUtilisateur(event, { pole: "SOINS" });
  const { date } = await getValidatedQuery(event, schema.parse);
  setResponseHeader(event, "cache-control", "private, no-store");
  return listerTaches(date ?? aujourdhuiAParis());
});
