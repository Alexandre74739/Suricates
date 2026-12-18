<script setup lang="ts">
import { ArrowLeft, Printer } from "lucide-vue-next";

definePageMeta({ middleware: "client" });

const { t } = useI18n();
const localePath = useLocalePath();

useSeoMeta({
  title: () => t("compte.commandes.titre"),
  description: () => t("compte.commandes.texte"),
  robots: "noindex",
});

const { data: commandes } = await useFetch("/api/commandes", {
  headers: useRequestHeaders(["cookie"]),
  default: () => [],
});
// Les visites à venir de la plus proche à la plus lointaine.
const aVenir = computed(() =>
  commandes.value.filter((c) => c.aVenir).reverse(),
);
const passees = computed(() => commandes.value.filter((c) => !c.aVenir));

const ouverte = ref<string | null>(null);
const billet = computed(() =>
  commandes.value.find((c) => c.numero === ouverte.value),
);
watch(ouverte, () => window.scrollTo({ top: 0, behavior: "smooth" }));
const imprimer = () => window.print();
</script>

<template>
  <CompteEspace>
    <div v-if="billet" class="flex flex-col gap-6">
      <div class="flex flex-wrap gap-3 print:hidden">
        <UiButton couleur="sable" taille="xs" @click="ouverte = null">
          <ArrowLeft aria-hidden="true" />
          {{ $t("compte.commandes.retour") }}
        </UiButton>
        <UiButton taille="xs" @click="imprimer">
          <Printer aria-hidden="true" />
          {{ $t("billetterie.confirmation.imprimer") }}
        </UiButton>
      </div>
      <BilletterieBillet :commande="billet" />
    </div>

    <div v-else class="flex flex-col gap-10">
      <div>
        <h1 class="font-titre text-4xl text-acacia sm:text-5xl">
          {{ $t("compte.commandes.titre") }}
        </h1>
        <p
          class="mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-galerie/75"
        >
          {{ $t("compte.commandes.texte") }}
        </p>
      </div>

      <CompteCommandesSection
        :titre="$t('compte.commandes.aVenir')"
        :commandes="aVenir"
        @voir="ouverte = $event"
      >
        <p class="text-galerie/75">{{ $t("compte.commandes.vide") }}</p>
        <UiButton :to="localePath('/billetterie')" class="mt-4">{{
          $t("menu.reserver")
        }}</UiButton>
      </CompteCommandesSection>

      <CompteCommandesSection
        v-if="passees.length"
        :titre="$t('compte.commandes.passees')"
        :commandes="passees"
      />
    </div>
  </CompteEspace>
</template>
