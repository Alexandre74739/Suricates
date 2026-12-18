<script setup lang="ts">
import { PawPrint } from "lucide-vue-next";
import { LIBELLES_ETAT_ENCLOS, type EnclosSoins } from "#shared/soins";

defineProps<{ enclos: EnclosSoins }>();
</script>

<template>
  <NuxtLink
    :to="{ query: { onglet: 'enclos', enclos: enclos.id } }"
    class="group flex h-full items-center gap-3 rounded-2xl bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
  >
    <UiPastille class="size-10 bg-acacia-pale text-acacia">
      <PawPrint class="size-5" />
    </UiPastille>
    <div class="min-w-0 flex-1">
      <p
        class="font-semibold text-pretty transition-colors duration-200 group-hover:text-acacia"
      >
        {{ enclos.espece }}
      </p>
      <p class="text-sm text-galerie/70">
        {{ enclos.effectif }} individu(s)
        <span
          v-if="enclos.etat !== 'OUVERT'"
          class="font-semibold text-terracotta-fonce"
          >· {{ LIBELLES_ETAT_ENCLOS[enclos.etat] }}</span
        >
      </p>
    </div>
    <span
      v-if="enclos.tachesOuvertes"
      class="rounded-full bg-terracotta-pale px-2.5 py-0.5 text-sm font-semibold text-terracotta-fonce tabular-nums"
    >
      {{ enclos.tachesOuvertes }}
      <span class="sr-only">tâche(s) à faire</span>
    </span>
  </NuxtLink>
</template>
