import { consulterFrequentation } from "../../usecases/accueil/consulterFrequentation";

export default defineEventHandler(async (event) => {
  await requireUtilisateur(event, { pole: "ACCUEIL" });
  setResponseHeader(event, "cache-control", "private, no-store");
  return consulterFrequentation();
});
