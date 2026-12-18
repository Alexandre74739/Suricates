import { z } from "zod";
import { acheterEnLigne } from "../../usecases/billetterie/acheterEnLigne";

const quantite = z.number().int().min(0);
const schema = z
  .object({
    date: z.iso.date(),
    nbPlein: quantite,
    nbReduit: quantite,
    nbGratuit: quantite,
    cgvAcceptees: z.literal(true),
  })
  .refine((c) => c.nbPlein + c.nbReduit >= 1);

export default defineEventHandler(async (event) => {
  const client = await requireUtilisateur(event, { roles: ["CLIENT"] });
  const { date, nbPlein, nbReduit, nbGratuit } = await readValidatedBody(
    event,
    schema.parse,
  );
  return acheterEnLigne({
    clientId: client.id,
    date,
    nbPlein,
    nbReduit,
    nbGratuit,
  });
});
