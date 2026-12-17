<script setup lang="ts">
definePageMeta({ middleware: "client" });

const { t } = useI18n();

useSeoMeta({
  title: () => t("compte.accueil.titre"),
  description: () => t("compte.accueil.texte"),
  robots: "noindex",
});
</script>

<template>
  <CompteEspace>
    <div>
      <h1 class="font-titre text-4xl text-acacia sm:text-5xl">{{ $t("compte.accueil.titre") }}</h1>
      <p class="mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-galerie/75">
        {{ $t("compte.accueil.texte") }}
      </p>
    </div>
  </CompteEspace>
</template>
