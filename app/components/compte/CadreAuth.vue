<script setup lang="ts">
defineProps<{ titre: string; texte: string; erreur?: string | null }>();
</script>

<template>
  <main class="relative overflow-x-clip px-6 py-16 sm:py-24">
    <UiBrushCard class="mx-auto max-w-md px-7 py-10 sm:px-10 sm:py-12">
      <h1
        class="font-titre text-4xl leading-tight text-balance text-acacia sm:text-5xl"
      >
        {{ titre }}
      </h1>
      <p class="mt-3 leading-relaxed text-pretty text-galerie/75">
        {{ texte }}
      </p>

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
    </UiBrushCard>
  </main>
</template>
