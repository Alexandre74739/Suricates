import { z } from "zod";

export const schemaPreferences = z.object({
  langue: z.enum(["FR", "EN"]),
});

export type Preferences = z.infer<typeof schemaPreferences>;

export const CHAMPS_PREFERENCES = { langue: true } as const;
