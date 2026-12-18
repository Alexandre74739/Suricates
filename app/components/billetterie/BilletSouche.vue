<script setup lang="ts">
import { ScanLine } from "lucide-vue-next";
import type { CommandeBillet } from "./BilletLignes.vue";

const props = defineProps<{ commande: CommandeBillet }>();
const { formatDateHeure } = useFormatage();

const personnes = computed(
  () =>
    props.commande.nbPlein + props.commande.nbReduit + props.commande.nbGratuit,
);
const jour = computed(
  () => formatDateHeure(`${props.commande.dateVisite}T12:00:00Z`).dateCourte,
);
const ENCOCHE =
  "absolute -left-4 z-10 size-8 rounded-full bg-sable max-sm:hidden print:block print:bg-white";
const ETIQUETTE =
  "text-[0.65rem] font-semibold tracking-widest text-white/70 uppercase";
</script>

<template>
  <div
    class="relative isolate flex flex-col items-center gap-4 bg-acacia px-6 py-6 text-white border-t-2 border-dashed border-white/60 sm:w-60 sm:border-t-0 sm:border-l-2 print:w-60 print:border-t-0 print:border-l-2"
  >
    <div
      class="motif-feuilles absolute inset-0 -z-10 bg-galerie/20"
      aria-hidden="true"
    />
    <span :class="ENCOCHE" class="-top-4" aria-hidden="true" />
    <span :class="ENCOCHE" class="-bottom-4" aria-hidden="true" />

    <p :class="ETIQUETTE" class="flex items-center gap-1.5">
      <ScanLine class="size-3.5" aria-hidden="true" />
      {{ $t("billetterie.billet.scanner") }}
    </p>
    <div
      class="w-full max-w-40 rounded-2xl bg-white p-3 shadow-lg shadow-galerie/20 [&>svg]:h-auto [&>svg]:w-full"
      role="img"
      :aria-label="$t('billetterie.billet.qrCode', { numero: commande.numero })"
      v-html="commande.qrCode"
    />
    <p class="font-mono text-base font-bold tracking-wider whitespace-nowrap">
      {{ commande.numero }}
    </p>

    <div
      class="mt-auto grid w-full grid-cols-2 divide-x divide-white/25 border-t border-white/25 pt-4 text-center"
    >
      <div>
        <p :class="ETIQUETTE">{{ $t("billetterie.billet.entreesTitre") }}</p>
        <p class="text-2xl leading-tight font-bold">{{ personnes }}</p>
      </div>
      <div>
        <p :class="ETIQUETTE">{{ $t("billetterie.billet.jour") }}</p>
        <p class="text-lg leading-tight font-bold">{{ jour }}</p>
      </div>
    </div>
  </div>
</template>
