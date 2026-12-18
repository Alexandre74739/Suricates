<script setup lang="ts">
import { CalendarDays } from "lucide-vue-next";
import { useSelectionBilletterie } from "~/composables/useSelectionBilletterie";

const { date, restantes } = useSelectionBilletterie();
const { formatDateLongue } = useFormatage();
</script>

<template>
  <div class="mt-6 flex gap-3 rounded-xl bg-sable/70 p-4">
    <CalendarDays
      class="mt-0.5 size-5 shrink-0 text-acacia"
      aria-hidden="true"
    />
    <div>
      <p class="text-xs font-semibold tracking-wide text-galerie/60 uppercase">
        {{ $t("billetterie.recap.date") }}
      </p>
      <p class="font-semibold first-letter:uppercase">
        {{ date ? formatDateLongue(date) : $t("billetterie.recap.aucuneDate") }}
      </p>
      <p
        v-if="restantes !== null && restantes < 100"
        class="mt-1 text-sm font-medium text-terracotta-fonce"
      >
        {{
          restantes
            ? $t("billetterie.recap.dernieresPlaces", restantes)
            : $t("billetterie.recap.complet")
        }}
      </p>
    </div>
  </div>
</template>
