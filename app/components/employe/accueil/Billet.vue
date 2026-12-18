<script setup lang="ts">
import { CircleCheck, DoorOpen, Info, TriangleAlert } from "lucide-vue-next";
import { aujourdhuiAParis } from "#shared/parc";
import { braceletsDe, type BilletControle } from "#shared/accueil";

const props = defineProps<{
  billet: BilletControle;
  envoi: boolean;
  valideIci: boolean;
}>();
defineEmits<{ valider: [] }>();

const { formatDateLongue, formatDateHeure } = useFormatage();

const personnes = computed(() => braceletsDe(props.billet));
const lignes = computed(() =>
  [
    { n: props.billet.nbPlein, libelle: "plein tarif" },
    { n: props.billet.nbReduit, libelle: "tarif réduit" },
    { n: props.billet.nbGratuit, libelle: "moins de 3 ans" },
  ].filter((l) => l.n > 0),
);

const etat = computed(() => {
  if (props.valideIci)
    return { libelle: "Entrée validée", classes: "bg-acacia text-white" };
  if (props.billet.statut === "A_VALIDER")
    return {
      libelle: "Valable aujourd'hui",
      classes: "bg-acacia-pale text-acacia",
    };
  if (props.billet.statut === "DEJA_ENTREE")
    return {
      libelle: "Déjà entré",
      classes: "bg-terracotta-pale text-terracotta-fonce",
    };
  return {
    libelle: "Pas valable aujourd'hui",
    classes: "bg-terracotta-pale text-terracotta-fonce",
  };
});

const message = computed(() => {
  const c = props.billet;
  if (c.statut === "DEJA_ENTREE" && c.entreeValideeLe) {
    const { date, heure } = formatDateHeure(c.entreeValideeLe);
    const jour =
      c.dateVisite === aujourdhuiAParis() ? "aujourd'hui" : `le ${date}`;
    const qui =
      c.canal === "GUICHET"
        ? "à l'achat au guichet"
        : c.entreeValideePar
          ? `par ${c.entreeValideePar}`
          : "";
    return `Entrée validée ${jour} à ${heure} ${qui}`.trim() + ".";
  }
  if (c.statut === "AUTRE_DATE") {
    const passe = c.dateVisite < aujourdhuiAParis();
    return `${passe ? "Billet expiré : il était valable le" : "Billet valable le"} ${formatDateLongue(c.dateVisite)}.`;
  }
  return null;
});
</script>

<template>
  <li
    class="rounded-2xl bg-white p-6 shadow-sm ring-2"
    :class="
      billet.statut === 'A_VALIDER' ? 'ring-acacia/40' : 'ring-transparent'
    "
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p
        class="rounded-full px-3 py-1 text-sm font-semibold"
        :class="etat.classes"
      >
        {{ etat.libelle }}
      </p>
      <p class="text-sm font-semibold text-galerie/70">
        {{ personnes }} bracelet(s)
      </p>
    </div>
    <p class="mt-4 text-xl font-semibold tracking-wide">{{ billet.numero }}</p>
    <p class="text-galerie/75">
      {{
        billet.client
          ? `${billet.client.prenom} ${billet.client.nom}`
          : "Vente au guichet"
      }}
      ·
      <span class="first-letter:uppercase">{{
        formatDateLongue(billet.dateVisite)
      }}</span>
    </p>

    <ul class="mt-4 flex flex-wrap gap-2 text-sm">
      <li
        v-for="ligne in lignes"
        :key="ligne.libelle"
        class="rounded-lg bg-acacia-pale px-3 py-1.5"
      >
        <strong class="tabular-nums">{{ ligne.n }}</strong> {{ ligne.libelle }}
      </li>
    </ul>

    <p
      v-if="billet.nbReduit && billet.statut === 'A_VALIDER'"
      class="mt-4 flex gap-2 text-sm text-galerie/75"
    >
      <Info class="mt-0.5 size-4 shrink-0 text-acacia" aria-hidden="true" />
      Tarif réduit : vérifiez le justificatif en cas de doute.
    </p>

    <p
      v-if="message"
      class="mt-4 flex gap-2 rounded-lg px-4 py-3 text-sm"
      :class="
        valideIci
          ? 'bg-acacia-pale text-acacia'
          : 'bg-terracotta-pale text-terracotta-fonce'
      "
      role="status"
    >
      <component
        :is="valideIci ? CircleCheck : TriangleAlert"
        class="mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      {{
        valideIci
          ? `Entrée validée : remettez ${personnes} bracelet(s).`
          : message
      }}
    </p>

    <UiButton
      v-if="billet.statut === 'A_VALIDER'"
      class="mt-5 w-full"
      couleur="acacia"
      taille="xl"
      :disabled="envoi"
      @click="$emit('valider')"
    >
      <DoorOpen aria-hidden="true" />
      {{ envoi ? "Validation…" : "Valider l'entrée" }}
    </UiButton>
  </li>
</template>
