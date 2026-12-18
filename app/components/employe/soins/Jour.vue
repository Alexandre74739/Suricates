<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { ajouterJours, aujourdhuiAParis } from "#shared/parc";

const date = defineModel<string>({ required: true });

const aujourdhui = aujourdhuiAParis();
const { formatDateHeure } = useFormatage();

const libelle = computed(() =>
  date.value === aujourdhui
    ? "Aujourd'hui"
    : formatDateHeure(`${date.value}T12:00:00Z`).date,
);
</script>

<template>
  <div class="flex items-center gap-1.5 rounded-xl bg-white p-1.5 shadow-sm">
    <UiButton
      couleur="sable"
      taille="xs"
      aria-label="Jour précédent"
      @click="date = ajouterJours(date, -1)"
    >
      <ChevronLeft aria-hidden="true" />
    </UiButton>
    <button
      type="button"
      class="min-w-28 flex-1 px-2 text-center text-sm font-semibold first-letter:uppercase"
      :title="date === aujourdhui ? undefined : 'Revenir à aujourd’hui'"
      @click="date = aujourdhui"
    >
      {{ libelle }}
    </button>
    <UiButton
      couleur="sable"
      taille="xs"
      aria-label="Jour suivant"
      @click="date = ajouterJours(date, 1)"
    >
      <ChevronRight aria-hidden="true" />
    </UiButton>
  </div>
</template>
