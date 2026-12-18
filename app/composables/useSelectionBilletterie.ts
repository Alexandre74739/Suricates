import type { InjectionKey } from "vue";
import type { useBilletterie } from "./useBilletterie";
import type { usePaiement } from "./usePaiement";

export type Billetterie = ReturnType<typeof useBilletterie> &
  ReturnType<typeof usePaiement>;

export const CLE_BILLETTERIE: InjectionKey<Billetterie> = Symbol("billetterie");

export function useSelectionBilletterie() {
  const billetterie = inject(CLE_BILLETTERIE);
  if (!billetterie) throw new Error("À utiliser sous la page Billetterie.");
  return billetterie;
}
