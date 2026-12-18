<script setup lang="ts">
import type { Component } from "vue";
import type { RouteLocationRaw } from "vue-router";
import { ChevronDown } from "lucide-vue-next";

const props = defineProps<{
  label: string;
  liens: {
    to: RouteLocationRaw;
    libelle: string;
    icone: Component;
    actif: boolean;
    section?: string;
  }[];
}>();

const route = useRoute();
const id = useId();
const menu = useTemplateRef<HTMLElement>("menu");
const ouvert = ref(false);
const courant = computed(
  () => props.liens.find((lien) => lien.actif) ?? props.liens[0],
);

watch(
  () => route.fullPath,
  () => (ouvert.value = false),
);

function fermerSiDehors(evenement: PointerEvent) {
  if (ouvert.value && !menu.value?.contains(evenement.target as Node))
    ouvert.value = false;
}

onMounted(() => document.addEventListener("pointerdown", fermerSiDehors));
onBeforeUnmount(() =>
  document.removeEventListener("pointerdown", fermerSiDehors),
);
</script>

<template>
  <nav
    ref="menu"
    :aria-label="label"
    class="relative z-20 min-w-0 lg:sticky lg:top-8 lg:self-start"
    @keydown.esc="ouvert = false"
  >
    <button
      v-if="courant"
      type="button"
      class="flex w-full items-center gap-3 rounded-xl bg-white px-4 py-3 font-semibold tracking-tight text-galerie shadow-sm transition-colors hover:bg-acacia-pale focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta lg:hidden"
      :aria-expanded="ouvert"
      :aria-controls="id"
      @click="ouvert = !ouvert"
    >
      <component
        :is="courant.icone"
        class="size-5 text-terracotta-fonce"
        aria-hidden="true"
      />
      <span class="flex-1 text-left">{{ courant.libelle }}</span>
      <ChevronDown
        class="size-5 transition-transform"
        :class="{ 'rotate-180': ouvert }"
        aria-hidden="true"
      />
    </button>

    <ul
      :id="id"
      class="flex-col gap-1 max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:mt-2 max-lg:max-h-[70vh] max-lg:overflow-y-auto max-lg:rounded-xl max-lg:bg-white max-lg:p-2 max-lg:shadow-lg max-lg:shadow-galerie/10 lg:flex"
      :class="ouvert ? 'flex' : 'hidden'"
    >
      <template v-for="(lien, i) in liens" :key="lien.libelle">
        <li
          v-if="lien.section && lien.section !== liens[i - 1]?.section"
          role="presentation"
          class="px-4 pt-3 pb-1 text-xs font-semibold tracking-wider text-galerie/55 uppercase first:pt-1 lg:first:pt-0"
        >
          {{ lien.section }}
        </li>
        <li>
          <NuxtLink
            :to="lien.to"
            class="flex items-center gap-3 rounded-lg px-4 py-2.5 font-semibold tracking-tight whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
            :class="
              lien.actif
                ? 'bg-terracotta-pale text-galerie'
                : 'text-terracotta-fonce hover:bg-acacia-pale hover:text-acacia focus-visible:bg-acacia-pale focus-visible:text-acacia'
            "
            :aria-current="lien.actif ? 'page' : undefined"
          >
            <component :is="lien.icone" class="size-5" aria-hidden="true" />
            {{ lien.libelle }}
          </NuxtLink>
        </li>
      </template>
    </ul>
  </nav>
</template>
