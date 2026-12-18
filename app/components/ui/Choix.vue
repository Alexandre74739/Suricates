<script setup lang="ts">
import type { Component } from "vue";

export interface OptionChoix {
  valeur: string;
  libelle: string;
  icone?: Component;
  lang?: string;
}

withDefaults(
  defineProps<{ options: OptionChoix[]; taille?: "xs" | "sm" | "xl" }>(),
  { taille: "sm" },
);

const choisi = defineModel<string>();
</script>

<template>
  <div role="radiogroup" class="flex flex-wrap gap-3">
    <UiButton
      v-for="option in options"
      :key="option.valeur"
      role="radio"
      :aria-checked="choisi === option.valeur"
      :lang="option.lang"
      :taille="taille"
      :couleur="choisi === option.valeur ? 'acacia' : 'sable'"
      @click="choisi = option.valeur"
    >
      <component :is="option.icone" v-if="option.icone" aria-hidden="true" />
      {{ option.libelle }}
    </UiButton>
  </div>
</template>
