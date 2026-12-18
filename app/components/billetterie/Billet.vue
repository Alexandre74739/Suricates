<script setup lang="ts">
import { Scissors } from "lucide-vue-next";
import type { CommandeBillet } from "./BilletLignes.vue";

defineProps<{ commande: CommandeBillet }>();
</script>

<template>
  <div class="zone-impression flex flex-col gap-6 print:gap-4">
    <BilletterieBilletTicket :commande="commande" />

    <p class="flex items-center gap-3 text-xs text-galerie/55">
      <Scissors class="size-4 shrink-0" aria-hidden="true" />
      <span class="flex-1 border-t-2 border-dashed border-galerie/20" />
      {{ $t("billetterie.billet.decouper") }}
      <span class="flex-1 border-t-2 border-dashed border-galerie/20" />
    </p>

    <BilletterieBilletPratique :date-visite="commande.dateVisite" />
    <BilletterieBilletLignes :commande="commande" />
    <BilletterieBilletMentions />
  </div>
</template>
