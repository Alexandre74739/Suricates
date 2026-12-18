import { z } from "zod";
import { rechercherBillets } from "../../../usecases/accueil/rechercherBillets";

const schema = z.object({ q: z.string().trim().min(2).max(80) });

export default defineEventHandler(async (event) => {
  await requireUtilisateur(event, { pole: "ACCUEIL" });
  const { q } = await getValidatedQuery(event, schema.parse);
  setResponseHeader(event, "cache-control", "private, no-store");
  return rechercherBillets(q);
});
