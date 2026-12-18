import type { useBilletterie } from "./useBilletterie";
import type { ErreurApi } from "./useErreurBilletterie";

type Selection = ReturnType<typeof useBilletterie>;

export function usePaiement(s: Selection) {
  const route = useRoute();
  const localePath = useLocalePath();
  const { utilisateur } = useUtilisateur();
  const messageErreur = useErreurBilletterie();

  const estPersonnel = computed(
    () =>
      !!utilisateur.value &&
      !["CLIENT", "ADMIN"].includes(utilisateur.value.role),
  );
  const reprise =
    route.query.etape === "paiement" && s.date.value && utilisateur.value;
  const etape = ref<"choix" | "paiement">(reprise ? "paiement" : "choix");
  const cgvAcceptees = ref(false);
  const envoi = ref(false);
  const erreur = ref<string | null>(null);

  function continuer() {
    erreur.value = null;
    if (!s.pret.value) return;
    if (utilisateur.value) {
      etape.value = "paiement";
      return;
    }
    const { plein, reduit, gratuit } = s.quantites;
    const retour = new URLSearchParams({
      date: s.date.value!,
      plein: String(plein),
      reduit: String(reduit),
      gratuit: String(gratuit),
      etape: "paiement",
    });
    const redirect = `${localePath("/billetterie")}?${retour}`;
    return navigateTo({ path: localePath("/connexion"), query: { redirect } });
  }

  async function payer() {
    if (!s.pret.value || !cgvAcceptees.value) return;
    envoi.value = true;
    erreur.value = null;
    try {
      const { plein, reduit, gratuit } = s.quantites;
      await $fetch("/api/commandes", {
        method: "POST",
        body: {
          date: s.date.value,
          nbPlein: plein,
          nbReduit: reduit,
          nbGratuit: gratuit,
          cgvAcceptees: true,
        },
      });
      await navigateTo(localePath("/billetterie/confirmation"));
    } catch (e) {
      erreur.value = messageErreur(e as ErreurApi);
      if ((e as ErreurApi).data?.data?.code === "COMPLET") {
        etape.value = "choix";
        await s.rafraichirPlaces();
      }
    } finally {
      envoi.value = false;
    }
  }

  return {
    utilisateur,
    estPersonnel,
    etape,
    cgvAcceptees,
    envoi,
    erreur,
    continuer,
    payer,
  };
}
