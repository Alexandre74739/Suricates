<script setup lang="ts">
defineProps<{ titre: string; texte: string; erreur?: string | null }>();
</script>

<template>
  <main class="px-4 py-16 sm:py-24">
    <div class="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-lg shadow-galerie/5 sm:p-10">
      <h1 class="font-titre text-4xl text-acacia sm:text-5xl">{{ titre }}</h1>
      <p class="mt-3 text-galerie/80">{{ texte }}</p>

      <p
        v-if="erreur"
        role="alert"
        class="mt-6 rounded-lg bg-terracotta-pale px-4 py-3 text-sm font-medium text-terracotta-fonce"
      >
        {{ erreur }}
      </p>

      <div class="mt-8">
        <slot />
      </div>

      <p class="mt-8 text-center text-sm text-galerie/80">
        <slot name="pied" />
      </p>
    </div>
  </main>
</template>
