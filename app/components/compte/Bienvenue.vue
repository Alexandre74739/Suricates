<script setup lang="ts">
import { LogOut } from "lucide-vue-next";

// En-tête commun des espaces (client, employé, admin) : salutation et déconnexion.
defineProps<{ sousTitre?: string }>();

const { utilisateur, deconnecter } = useUtilisateur();
const localePath = useLocalePath();

async function seDeconnecter() {
  await deconnecter();
  await navigateTo(localePath("/"));
}
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-6">
    <div>
      <h1 class="font-titre text-4xl text-acacia sm:text-5xl">
        {{ $t("auth.bonjour", { prenom: utilisateur?.prenom }) }}
      </h1>
      <p v-if="sousTitre" class="mt-2 text-galerie/80">{{ sousTitre }}</p>
    </div>
    <UiButton couleur="galerie" taille="xs" @click="seDeconnecter">
      <LogOut aria-hidden="true" />
      {{ $t("auth.deconnexion") }}
    </UiButton>
  </div>
</template>
