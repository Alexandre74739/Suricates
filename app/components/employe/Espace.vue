<script setup lang="ts">
defineProps<{ titre?: string; texte?: string }>();

const liens = useMenuEspace();
</script>

<template>
  <main class="mx-auto max-w-6xl px-6 pt-10 pb-24 sm:px-12 lg:pt-16 lg:pb-32">
    <div class="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
      <UiMenuVertical label="Pages de mon espace" :liens="liens" />
      <div class="flex min-w-0 flex-col gap-8">
        <div v-if="titre">
          <h1 class="font-titre text-4xl text-acacia sm:text-5xl">
            {{ titre }}
          </h1>
          <p
            v-if="texte"
            class="mt-3 max-w-2xl leading-relaxed text-pretty text-galerie/75"
          >
            {{ texte }}
          </p>
        </div>
        <slot />
      </div>
    </div>
  </main>
</template>
