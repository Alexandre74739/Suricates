<script setup lang="ts">
import type { StatutTache, TacheSoins } from "#shared/soins";

withDefaults(
  defineProps<{
    titre: string;
    taches: TacheSoins[];
    vide?: string;
    envoi?: string | number | null;
    alerte?: boolean;
    avecEnclos?: boolean;
    avecDate?: boolean;
  }>(),
  {
    vide: "",
    envoi: null,
    alerte: false,
    avecEnclos: true,
    avecDate: false,
  },
);
defineEmits<{ avancer: [number, StatutTache, string?] }>();

const id = useId();
</script>

<template>
  <section :aria-labelledby="id" class="flex flex-col gap-3">
    <h2
      :id="id"
      class="text-xl font-semibold first-letter:uppercase"
      :class="alerte && 'text-terracotta-fonce'"
    >
      {{ titre }}
    </h2>
    <ul v-if="taches.length" class="flex flex-col gap-3">
      <EmployeSoinsTache
        v-for="tache in taches"
        :key="tache.id"
        :tache="tache"
        :envoi="envoi === tache.id"
        :avec-enclos="avecEnclos"
        :avec-date="avecDate"
        @avancer="(statut, cr) => $emit('avancer', tache.id, statut, cr)"
      />
    </ul>
    <p
      v-else
      class="rounded-2xl border-2 border-dashed border-sauge px-6 py-10 text-center text-galerie/70"
    >
      {{ vide }}
    </p>
  </section>
</template>
