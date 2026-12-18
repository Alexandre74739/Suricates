<script setup lang="ts">
definePageMeta({ middleware: "employe" });

const { utilisateur } = useUtilisateur();

const sousTitre = computed(() => {
  const u = utilisateur.value;
  if (!u || u.role === "ADMIN") return "Administration";
  return `${u.role === "ADJOINT" ? "Adjoint" : "Agent"} · pôle ${u.pole?.toLowerCase()}`;
});

useSeoMeta({ title: "Mon tableau de bord", robots: "noindex" });
</script>

<template>
  <EmployeEspace
    :titre="`Bonjour ${utilisateur?.prenom ?? ''} !`"
    :texte="sousTitre"
  />
</template>
