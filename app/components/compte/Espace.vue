<script setup lang="ts">
const liens = useMenuEspace();
</script>

<template>
  <main class="mx-auto max-w-6xl px-6 pt-10 pb-24 sm:px-12 lg:pt-16 lg:pb-32">
    <div class="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
      <UiMenuVertical :label="$t('compte.nav.sections')" :liens="liens" />
      <slot />
    </div>
  </main>
</template>
