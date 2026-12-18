<script setup lang="ts">
import { House, PartyPopper, Printer } from "lucide-vue-next";

definePageMeta({ middleware: "client" });

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();

if (Object.keys(route.query).length) {
  await navigateTo({ path: route.path, query: {} }, { replace: true });
}

useSeoMeta({
  title: () => t("billetterie.confirmation.titre"),
  robots: "noindex",
});

const { data: commande, error } = await useFetch("/api/commandes/derniere", {
  headers: useRequestHeaders(["cookie"]),
});
if (error.value || !commande.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t("billetterie.confirmation.introuvable"),
    fatal: true,
  });
}

const imprimer = () => window.print();
</script>

<template>
  <main
    class="mx-auto max-w-3xl px-6 pt-12 pb-24 sm:px-12 lg:pt-16 print:max-w-none print:p-0"
  >
    <div class="flex flex-col items-center text-center print:hidden">
      <UiPastille class="size-20 bg-acacia text-white">
        <PartyPopper class="size-9" />
      </UiPastille>
      <h1 class="mt-6 font-titre text-4xl text-acacia sm:text-5xl">
        {{ $t("billetterie.confirmation.titre") }}
      </h1>
      <p
        class="mt-4 max-w-xl text-lg leading-relaxed text-pretty text-galerie/75"
      >
        {{ $t("billetterie.confirmation.texte") }}
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-4">
        <UiButton taille="xl" @click="imprimer">
          <Printer aria-hidden="true" />
          {{ $t("billetterie.confirmation.imprimer") }}
        </UiButton>
        <UiButton taille="xl" couleur="acacia" :to="localePath('/compte/billetterie')">
          <House aria-hidden="true" />
          {{ $t("billetterie.confirmation.compte") }}
        </UiButton>
      </div>
    </div>

    <BilletterieBillet
      v-if="commande"
      :commande="commande"
      class="mt-14 print:mt-0"
    />
  </main>
</template>
