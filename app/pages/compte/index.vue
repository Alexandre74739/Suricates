<script setup lang="ts">
definePageMeta({ middleware: "client" });

const { t } = useI18n();
const { utilisateur } = useUtilisateur();

useSeoMeta({ title: () => t("header.compte"), robots: "noindex" });
</script>

<template>
  <main class="mx-auto max-w-site px-4 py-16 sm:px-6">
    <CompteBienvenue :sous-titre="utilisateur?.email" />
  </main>
</template>
