<script setup lang="ts">
import { useSelectionBilletterie } from "~/composables/useSelectionBilletterie";

const { tarifs, quantites, prixDe, total } = useSelectionBilletterie();
const { formatPrix } = useFormatage();

const lignes = computed(() =>
  tarifs.value
    .filter((tarif) => quantites[tarif.cle] > 0)
    .map((tarif) => ({
      ...tarif,
      nombre: quantites[tarif.cle],
      montant:
        tarif.cle === "gratuit"
          ? tarif.prix
          : formatPrix(quantites[tarif.cle] * prixDe(tarif.cle)),
    })),
);
</script>

<template>
  <div class="lg:sticky lg:top-8 lg:self-start">
    <div class="relative">
      <div
        class="masque-pinceau absolute inset-0 translate-x-2 translate-y-2.5 rotate-1 bg-terracotta-fonce"
        aria-hidden="true"
      />
      <section
        :aria-label="$t('billetterie.recap.titre')"
        class="masque-pinceau relative bg-sauge px-8 py-10"
      >
        <h2 class="font-titre text-3xl">{{ $t("billetterie.recap.titre") }}</h2>
        <BilletterieRecapDate />

        <ul v-if="lignes.length" class="mt-6 space-y-2">
          <li
            v-for="ligne in lignes"
            :key="ligne.cle"
            class="flex justify-between gap-4"
          >
            <span>{{ ligne.nombre }} × {{ ligne.nom }}</span>
            <span class="font-medium tabular-nums">{{ ligne.montant }}</span>
          </li>
        </ul>

        <div
          class="mt-6 flex items-baseline justify-between gap-4 border-t-2 border-dashed border-galerie/20 pt-6"
        >
          <span class="font-semibold">{{ $t("billetterie.recap.total") }}</span>
          <span class="text-4xl font-bold tracking-tight tabular-nums">
            {{ formatPrix(total) }}
          </span>
        </div>

        <BilletterieRecapAction />
        <p class="mt-6 text-xs leading-relaxed text-pretty text-galerie/70">
          {{ $t("billetterie.recap.remboursement") }}
        </p>
      </section>
    </div>
  </div>
</template>
