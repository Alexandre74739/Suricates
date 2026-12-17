<script setup lang="ts">
import type { Component } from "vue";

export interface BoutonBloc {
  libelle: string;
  icone?: Component;
  couleur?: "terracotta" | "acacia" | "sable";
  lien?: string;
  telecharger?: boolean;
  action?: () => void;
}

export interface ChoixBloc {
  valeur: string;
  libelle: string;
  lang?: string;
}

withDefaults(
  defineProps<{
    titre: string;
    texte: string;
    alerte?: boolean;
    boutons?: BoutonBloc[];
    choix?: ChoixBloc[];
  }>(),
  { alerte: false, boutons: () => [], choix: () => [] },
);

const choisi = defineModel<string>("choisi");
const titreId = useId();
</script>

<template>
  <UiBrushCard
    tag="section"
    :aria-labelledby="titreId"
    :shadow="alerte ? 'bg-terracotta-pale' : undefined"
    class="px-7 py-9 sm:px-10"
  >
    <h2
      :id="titreId"
      class="font-titre text-2xl"
      :class="alerte ? 'text-terracotta-fonce' : 'text-acacia'"
    >
      {{ titre }}
    </h2>
    <p class="mt-2 max-w-2xl leading-relaxed text-galerie/75">{{ texte }}</p>

    <div
      v-if="choix.length"
      role="radiogroup"
      :aria-labelledby="titreId"
      class="mt-6 flex flex-wrap gap-3"
    >
      <UiButton
        v-for="option in choix"
        :key="option.valeur"
        role="radio"
        :aria-checked="choisi === option.valeur"
        :lang="option.lang"
        :couleur="choisi === option.valeur ? 'acacia' : 'sable'"
        @click="choisi = option.valeur"
      >
        {{ option.libelle }}
      </UiButton>
    </div>

    <div v-if="boutons.length" class="mt-6 flex flex-wrap gap-3">
      <UiButton
        v-for="bouton in boutons"
        :key="bouton.libelle"
        :to="bouton.lien"
        :external="bouton.lien ? true : undefined"
        :download="bouton.telecharger || undefined"
        :couleur="bouton.couleur ?? (alerte ? 'terracotta' : 'acacia')"
        @click="bouton.action?.()"
      >
        <component :is="bouton.icone" v-if="bouton.icone" aria-hidden="true" />
        {{ bouton.libelle }}
      </UiButton>
    </div>

    <div v-if="$slots.default" class="mt-6">
      <slot />
    </div>
  </UiBrushCard>
</template>
