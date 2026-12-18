<script setup lang="ts">
import { CalendarDays, Clock, Users } from "lucide-vue-next";
import {
  aujourdhuiAParis,
  derniereEntree,
  estFerme,
  saisonDu,
} from "#shared/parc";

const { formatHeure } = useFormatage();

const date = aujourdhuiAParis();
const ferme = estFerme(date);
const { ouverture, fermeture } = saisonDu(date);

const dateCourte = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
}).format(new Date(`${date}T00:00:00Z`));

const { data: places } = await useFetch("/api/billetterie/places", {
  key: "places-du-jour",
  query: { date },
});

const cases = computed(() => [
  { icone: CalendarDays, valeur: dateCourte, detail: "Aujourd'hui" },
  ferme
    ? { icone: Clock, valeur: "Fermé", detail: "Aucune entrée" }
    : {
        icone: Clock,
        valeur: `${formatHeure(ouverture)} – ${formatHeure(fermeture)}`,
        detail: `Dernière entrée ${formatHeure(derniereEntree(fermeture))}`,
      },
  {
    icone: Users,
    valeur: places.value?.restantes?.toLocaleString("fr-FR") ?? "…",
    detail: "Places restantes",
  },
]);
</script>

<template>
  <ul
    class="grid grid-cols-3 divide-x divide-sauge/50 rounded-xl bg-white py-2.5 shadow-sm sm:flex sm:self-start sm:py-2 xl:self-auto"
    aria-label="Le parc aujourd'hui"
  >
    <li
      v-for="info in cases"
      :key="info.detail"
      class="flex min-w-0 flex-col gap-1 px-3 sm:flex-row sm:items-center sm:gap-2.5 sm:px-4"
    >
      <component
        :is="info.icone"
        class="size-4 shrink-0 text-acacia sm:size-5"
        aria-hidden="true"
      />
      <div class="min-w-0 leading-tight">
        <p
          class="text-sm font-semibold tabular-nums first-letter:uppercase sm:text-base sm:whitespace-nowrap"
        >
          {{ info.valeur }}
        </p>
        <p class="text-xs text-galerie/60 sm:whitespace-nowrap">
          {{ info.detail }}
        </p>
      </div>
    </li>
  </ul>
</template>
