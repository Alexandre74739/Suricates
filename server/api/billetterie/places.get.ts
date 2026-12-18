import { z } from "zod";
import { estReservable } from "#shared/parc";

const schema = z.object({ date: z.iso.date().optional() });

export default defineEventHandler(async (event) => {
  const { date } = await getValidatedQuery(event, schema.parse);
  if (!date) return { date: null, restantes: null };
  if (!estReservable(date)) return { date, restantes: 0 };
  return { date, restantes: await placesRestantes(date) };
});
