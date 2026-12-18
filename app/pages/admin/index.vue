<script setup lang="ts">
definePageMeta({ middleware: "admin" });

const { utilisateur } = useUtilisateur();

useSeoMeta({ title: "Administration", robots: "noindex" });
</script>

<template>
  <EmployeEspace
    :titre="`Bonjour ${utilisateur?.prenom ?? ''} !`"
    texte="Administration"
  />
</template>
