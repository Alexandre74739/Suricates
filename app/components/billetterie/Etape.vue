<script setup lang="ts">
defineProps<{ numero: number; titre: string; texte?: string }>();
const id = useId();
</script>

<template>
  <section
    :aria-labelledby="id"
    class="rounded-3xl bg-white p-6 shadow-lg shadow-galerie/5 sm:p-8"
  >
    <div class="flex items-center gap-4">
      <UiPastille
        :decalage="numero * 2"
        class="size-12 bg-terracotta-fonce text-lg font-bold text-white"
      >
        {{ numero }}
      </UiPastille>
      <div>
        <h2 :id="id" class="text-xl font-semibold tracking-tight sm:text-2xl">
          {{ titre }}
        </h2>
        <p v-if="texte" class="mt-0.5 text-sm text-pretty text-galerie/70">
          {{ texte }}
        </p>
      </div>
    </div>
    <div class="mt-6">
      <slot />
    </div>
  </section>
</template>
