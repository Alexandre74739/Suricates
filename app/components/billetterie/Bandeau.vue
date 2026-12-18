<script setup lang="ts">
const props = defineProps<{ paiement: boolean }>();
const cle = computed(() =>
  props.paiement ? "billetterie.paiement.bandeau" : "billetterie",
);
</script>

<template>
  <LayoutSemiHero
    :titre="$t(`${cle}.titre`)"
    :texte="$t(`${cle}.intro`)"
    image="/images/billetterie/allee-du-parc.webp"
    :alt="$t('billetterie.hero.alt')"
  />
</template>
