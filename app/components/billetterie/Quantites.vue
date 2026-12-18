<script setup lang="ts">
import { Info } from "lucide-vue-next";
import { useSelectionBilletterie } from "~/composables/useSelectionBilletterie";

const { tarifs, quantites, maxPour } = useSelectionBilletterie();
</script>

<template>
  <div>
    <div class="divide-y divide-sauge/50">
      <BilletterieQuantite
        v-for="tarif in tarifs"
        :key="tarif.cle"
        v-model="quantites[tarif.cle]"
        :nom="tarif.nom"
        :condition="tarif.condition"
        :prix="tarif.prix"
        :icone="tarif.icone"
        :max="maxPour(tarif.cle)"
      />
    </div>
    <p
      class="mt-4 flex gap-3 rounded-xl bg-sable px-4 py-3 text-sm text-pretty text-galerie/75"
    >
      <Info class="mt-0.5 size-4 shrink-0 text-acacia" aria-hidden="true" />
      {{ $t("billetterie.quantites.justificatif") }}
    </p>
  </div>
</template>
