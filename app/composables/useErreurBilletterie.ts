export type ErreurApi = {
  statusCode?: number;
  data?: { data?: { code?: string; restantes?: number } };
};

export function useErreurBilletterie() {
  const { t } = useI18n();
  const message = (cle: string, n?: number) =>
    n === undefined
      ? t(`billetterie.erreurs.${cle}`)
      : t(`billetterie.erreurs.${cle}`, n);

  return ({ statusCode, data }: ErreurApi) => {
    const { code, restantes } = data?.data ?? {};
    if (import.meta.client && !navigator.onLine) return message("reseau");
    if (statusCode === 401) return message("session");
    if (statusCode === 403) return message("personnel");
    if (code === "COMPLET") return message("complet", restantes ?? 0);
    if (code === "FERME" || code === "HORS_PERIODE") return message("date");
    if (code === "REESSAYER") return message("reessayer");
    return message("generique");
  };
}
