<script setup lang="ts">
const MENTIONS = ["validite", "retractation", "cgv", "societe"];
</script>

<template>
  <ul
    class="space-y-1 px-1 text-[0.7rem] leading-relaxed text-pretty text-galerie/60"
  >
    <li v-for="mention in MENTIONS" :key="mention">
      {{ $t(`billetterie.billet.${mention}`) }}
    </li>
  </ul>
</template>
