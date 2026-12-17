<script setup lang="ts">
definePageMeta({ middleware: "employe" });

const { utilisateur } = useUtilisateur();

useSeoMeta({ title: "Mon tableau de bord", robots: "noindex" });
</script>

<template>
  <main class="mx-auto max-w-site px-4 py-16 sm:px-6">
    <CompteBienvenue
      :sous-titre="`${utilisateur?.role === 'ADJOINT' ? 'Adjoint' : 'Agent'} · pôle ${utilisateur?.pole?.toLowerCase()}`"
    />
  </main>
</template>
