import { listerEnclos } from "../../../usecases/soins/listerEnclos";

export default defineEventHandler(async (event) => {
  await requireUtilisateur(event, { pole: "SOINS" });
  setResponseHeader(event, "cache-control", "private, no-store");
  return listerEnclos();
});
