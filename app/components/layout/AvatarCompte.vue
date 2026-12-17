<script setup lang="ts">
import { User } from "lucide-vue-next";

// Pastille aux initiales de la personne connectée, ou bonhomme si personne ne l'est.

const { initiales } = useUtilisateur();
</script>

<template>
  <UiPastille
    v-if="initiales"
    class="size-8 bg-acacia text-xs font-semibold tracking-wide text-white"
  >
    {{ initiales }}
  </UiPastille>
  <User v-else class="size-5" aria-hidden="true" />
</template>
