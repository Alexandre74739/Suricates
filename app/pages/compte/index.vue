<script setup lang="ts">
import { House, Settings, Ticket, UserRound } from "lucide-vue-next";

definePageMeta({ middleware: "client" });

const { t } = useI18n();
const route = useRoute();

useSeoMeta({ title: () => t("header.compte"), robots: "noindex" });

const LIENS = [
  { ancre: "", cle: "header.compte", icone: House },
  { ancre: "#billets", cle: "compte.nav.billets", icone: Ticket },
  { ancre: "#informations", cle: "compte.nav.infos", icone: UserRound },
  { ancre: "#parametres", cle: "compte.nav.parametres", icone: Settings },
];
const liens = computed(() =>
  LIENS.map((lien) => ({
    to: { hash: lien.ancre },
    libelle: t(lien.cle),
    icone: lien.icone,
    actif: route.hash === lien.ancre,
  })),
);
</script>

<template>
  <main class="mx-auto max-w-6xl px-6 pt-10 pb-24 sm:px-12 lg:pt-16 lg:pb-32">
    <div class="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
      <UiMenuVertical :label="$t('compte.nav.sections')" :liens="liens" />
    </div>
  </main>
</template>
