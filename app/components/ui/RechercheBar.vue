<script setup lang="ts">
import { Search, X } from "lucide-vue-next";

const texte = defineModel<string>({ default: "" });

withDefaults(
  defineProps<{
    libelle: string;
    exemple?: string;
    libelleEffacer: string;
    longueurMax?: number;
    compacte?: boolean;
  }>(),
  { longueurMax: 40, compacte: false },
);

const id = useId();
const champ = useTemplateRef<HTMLInputElement>("champ");

function effacer() {
  texte.value = "";
  champ.value?.focus();
}
</script>

<template>
  <form role="search" @submit.prevent>
    <label :for="id" class="sr-only">{{ libelle }}</label>
    <div
      class="flex items-center gap-3 bg-white ring-2 ring-sauge/60 transition-shadow focus-within:ring-acacia"
      :class="
        compacte
          ? 'rounded-xl p-1.5 shadow-sm'
          : 'rounded-2xl py-2 pr-2 pl-2.5 shadow-lg shadow-galerie/5'
      "
    >
      <UiPastille
        class="bg-acacia text-white"
        :class="compacte ? 'size-8' : 'size-10'"
      >
        <Search :class="compacte ? 'size-4' : 'size-5'" />
      </UiPastille>
      <input
        :id="id"
        ref="champ"
        v-model="texte"
        type="search"
        enterkeyhint="search"
        autocomplete="off"
        spellcheck="false"
        :maxlength="longueurMax"
        :placeholder="exemple"
        :class="compacte ? 'py-1 text-sm' : 'py-2'"
        class="min-w-0 flex-1 bg-transparent text-galerie outline-none placeholder:text-galerie/50 [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        v-if="texte"
        type="button"
        class="flex shrink-0 items-center justify-center rounded-xl text-galerie/70 transition-colors hover:bg-sauge/30 hover:text-galerie focus-visible:outline-2 focus-visible:outline-terracotta"
        :class="compacte ? 'size-8' : 'size-10'"
        @click="effacer"
      >
        <X :class="compacte ? 'size-4' : 'size-5'" aria-hidden="true" />
        <span class="sr-only">{{ libelleEffacer }}</span>
      </button>
    </div>
  </form>
</template>
