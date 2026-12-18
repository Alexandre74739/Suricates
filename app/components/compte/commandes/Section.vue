<script setup lang="ts">
import type { CommandeCompte } from "./Carte.vue";

defineProps<{ titre: string; commandes: CommandeCompte[] }>();
defineEmits<{ voir: [numero: string] }>();
const id = useId();
</script>

<template>
  <section :aria-labelledby="id">
    <h2 :id="id" class="text-xl font-semibold tracking-tight">{{ titre }}</h2>
    <ul v-if="commandes.length" class="mt-4 flex flex-col gap-3">
      <CompteCommandesCarte
        v-for="commande in commandes"
        :key="commande.numero"
        :commande="commande"
        @voir="$emit('voir', $event)"
      />
    </ul>
    <div v-else class="mt-4 rounded-2xl bg-white p-6 ring-1 ring-galerie/10">
      <slot />
    </div>
  </section>
</template>
