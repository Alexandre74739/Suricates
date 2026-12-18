import type { BilletControle } from "#shared/accueil";
import type { ErreurApi } from "./useErreurBilletterie";

type ErreurValidation = ErreurApi & {
  data?: { data?: { billet?: BilletControle } };
};

export function useControleEntree() {
  const messageErreur = useErreurAccueil();

  const recherche = ref("");
  const billets = ref<BilletControle[] | null>(null);
  const chargement = ref(false);
  const erreur = ref<string | null>(null);
  const enValidation = ref<string | null>(null);
  const valides = ref(new Set<string>());

  async function chercher(valeur = recherche.value) {
    const q = valeur.trim();
    recherche.value = q;
    if (q.length < 2) return;
    chargement.value = true;
    erreur.value = null;
    try {
      billets.value = await $fetch<BilletControle[]>("/api/accueil/commandes", {
        query: { q },
      });
    } catch (e) {
      erreur.value = messageErreur(e as ErreurApi);
    } finally {
      chargement.value = false;
    }
  }

  function remplacer(billet: BilletControle) {
    billets.value = billets.value?.map((b) =>
      b.numero === billet.numero ? billet : b,
    ) ?? [billet];
  }

  async function valider(numero: string) {
    enValidation.value = numero;
    erreur.value = null;
    try {
      remplacer(
        await $fetch<BilletControle>(
          `/api/accueil/commandes/${encodeURIComponent(numero)}/entree`,
          { method: "POST" },
        ),
      );
      valides.value.add(numero);
    } catch (e) {
      const billet = (e as ErreurValidation).data?.data?.billet;
      if (billet) remplacer(billet);
      else erreur.value = messageErreur(e as ErreurApi);
    } finally {
      enValidation.value = null;
    }
  }

  return {
    recherche,
    billets,
    chargement,
    erreur,
    enValidation,
    valides,
    chercher,
    valider,
  };
}
