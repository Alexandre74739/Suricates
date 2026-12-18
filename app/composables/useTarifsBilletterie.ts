import type { Component } from "vue";
import { Baby, Smile, UserRound } from "lucide-vue-next";

export type CleTarif = "plein" | "reduit" | "gratuit";
export const CLES_TARIFS: CleTarif[] = ["plein", "reduit", "gratuit"];

const ICONES: Record<CleTarif, Component> = {
  plein: UserRound,
  reduit: Smile,
  gratuit: Baby,
};

export function useTarifsBilletterie(prixDe: (cle: CleTarif) => number) {
  const { t } = useI18n();
  const { formatPrix } = useFormatage();

  return computed(() =>
    CLES_TARIFS.map((cle) => ({
      cle,
      icone: ICONES[cle],
      nom: t(`horairesTarifs.tarifs.${cle}.nom`),
      condition: t(`horairesTarifs.tarifs.${cle}.condition`),
      prix:
        cle === "gratuit"
          ? t("horairesTarifs.tarifs.gratuit.prix")
          : formatPrix(prixDe(cle)),
    })),
  );
}
