<script setup lang="ts">
import type { Component } from "vue";
import { Minus, Plus } from "lucide-vue-next";

defineProps<{
  nom: string;
  condition: string;
  prix?: string;
  icone: Component;
  max: number;
  libelles?: { moins: string; plus: string };
}>();
const nombre = defineModel<number>({ required: true });
const id = useId();
</script>

<template>
  <div class="flex flex-wrap items-center gap-4 py-5 sm:flex-nowrap">
    <span
      class="flex size-11 shrink-0 items-center justify-center rounded-full bg-acacia-pale text-acacia"
    >
      <component :is="icone" class="size-5" aria-hidden="true" />
    </span>
    <div class="min-w-0 flex-1">
      <p :id="id" class="font-semibold">{{ nom }}</p>
      <p class="text-sm text-pretty text-galerie/65">{{ condition }}</p>
    </div>
    <p v-if="prix" class="font-semibold tabular-nums sm:w-20 sm:text-right">
      {{ prix }}
    </p>
    <div
      class="ml-auto flex items-center gap-1 rounded-full bg-sable p-1"
      role="group"
      :aria-labelledby="id"
    >
      <UiIconButton
        :label="libelles?.moins ?? $t('billetterie.quantites.moins', { nom })"
        :disabled="nombre <= 0"
        @click="nombre--"
      >
        <Minus class="size-4" aria-hidden="true" />
      </UiIconButton>
      <span
        class="w-8 text-center text-lg font-semibold tabular-nums"
        aria-live="polite"
        >{{ nombre }}</span
      >
      <UiIconButton
        :label="libelles?.plus ?? $t('billetterie.quantites.plus', { nom })"
        :disabled="nombre >= max"
        @click="nombre++"
      >
        <Plus class="size-4" aria-hidden="true" />
      </UiIconButton>
    </div>
  </div>
</template>
