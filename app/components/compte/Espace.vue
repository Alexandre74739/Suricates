<script setup lang="ts">
import { House, Settings, Ticket, UserRound } from "lucide-vue-next";

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();

const LIENS = [
  { to: "/compte", cle: "header.compte", icone: House },
  { to: "/compte/billetterie", cle: "compte.nav.billets", icone: Ticket },
  { to: "/compte/informations", cle: "compte.nav.infos", icone: UserRound },
  { to: "/compte/parametres", cle: "compte.nav.parametres", icone: Settings },
];
const liens = computed(() =>
  LIENS.map((lien) => ({
    to: localePath(lien.to),
    libelle: t(lien.cle),
    icone: lien.icone,
    actif: route.fullPath === localePath(lien.to),
  })),
);
</script>

<template>
  <main class="mx-auto max-w-6xl px-6 pt-10 pb-24 sm:px-12 lg:pt-16 lg:pb-32">
    <div class="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
      <UiMenuVertical :label="$t('compte.nav.sections')" :liens="liens" />
      <slot />
    </div>
  </main>
</template>
