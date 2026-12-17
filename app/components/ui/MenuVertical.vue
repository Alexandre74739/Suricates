<script setup lang="ts">
import type { Component } from "vue";
import type { RouteLocationRaw } from "vue-router";

defineProps<{
  label: string;
  liens: {
    to: RouteLocationRaw;
    libelle: string;
    icone: Component;
    actif: boolean;
  }[];
}>();
</script>

<template>
  <nav :aria-label="label" class="min-w-0 lg:sticky lg:top-8 lg:self-start">
    <ul
      class="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:flex-col lg:gap-1"
    >
      <li v-for="lien in liens" :key="lien.libelle">
        <NuxtLink
          :to="lien.to"
          class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold tracking-tight whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta sm:gap-3 sm:px-4 sm:text-base"
          :class="
            lien.actif
              ? 'bg-terracotta-pale text-galerie'
              : 'text-terracotta-fonce hover:bg-acacia-pale hover:text-acacia focus-visible:bg-acacia-pale focus-visible:text-acacia max-lg:bg-white'
          "
          :aria-current="lien.actif ? 'page' : undefined"
        >
          <component :is="lien.icone" class="size-5" aria-hidden="true" />
          {{ lien.libelle }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
