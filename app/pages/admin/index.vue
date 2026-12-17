<script setup lang="ts">
definePageMeta({ middleware: "admin" });

useSeoMeta({ title: "Administration", robots: "noindex" });
</script>

<template>
  <main class="mx-auto max-w-site px-4 py-16 sm:px-6">
    <CompteBienvenue sous-titre="Administration" />
  </main>
</template>
