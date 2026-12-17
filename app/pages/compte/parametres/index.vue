<script setup lang="ts">
import { Download, Grid2x2Plus, Mail, Phone } from "lucide-vue-next";
import type { Preferences } from "#shared/preferences";

definePageMeta({ middleware: "client" });

const { t } = useI18n();
const switchLocalePath = useSwitchLocalePath();
const { boutonVisible, lancerInstallation } = useInstallation();

useSeoMeta({
  title: () => t("compte.parametres.titre"),
  description: () => t("compte.parametres.texte"),
  robots: "noindex",
});

const LANGUES = [
  { valeur: "FR", libelle: "Français", lang: "fr" },
  { valeur: "EN", libelle: "English", lang: "en" },
];

const { data: preferences } = await useFetch<Preferences>("/api/moi/preferences");
const erreurLangue = ref(false);

async function choisirLangue(valeur: string | undefined) {
  const langue = valeur as Preferences["langue"];
  if (!preferences.value || preferences.value.langue === langue) return;
  erreurLangue.value = false;
  try {
    await $fetch("/api/moi/preferences", { method: "PATCH", body: { langue } });
    preferences.value.langue = langue;
    await navigateTo(switchLocalePath(langue === "FR" ? "fr" : "en"));
  } catch {
    erreurLangue.value = true;
  }
}

const monte = ref(false);
onMounted(() => (monte.value = true));
</script>

<template>
  <CompteEspace>
    <div class="flex flex-col gap-10">
      <div>
        <h1 class="font-titre text-4xl text-acacia sm:text-5xl">{{ $t("compte.parametres.titre") }}</h1>
        <p class="mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-galerie/75">
          {{ $t("compte.parametres.texte") }}
        </p>
      </div>

      <CompteParametresBloc
        v-if="preferences"
        :titre="$t('compte.parametres.langue.titre')"
        :texte="$t('compte.parametres.langue.texte')"
        :choix="LANGUES"
        :choisi="preferences.langue"
        @update:choisi="choisirLangue"
      >
        <p v-if="erreurLangue" role="alert" class="text-sm font-medium text-terracotta-fonce">
          {{ $t("compte.parametres.erreur") }}
        </p>
      </CompteParametresBloc>

      <CompteParametresBloc
        v-if="monte && boutonVisible"
        :titre="$t('compte.parametres.application.titre')"
        :texte="$t('compte.parametres.application.texte')"
        :boutons="[{ libelle: $t('compte.parametres.application.bouton'), icone: Grid2x2Plus, action: lancerInstallation }]"
      />

      <CompteParametresBloc
        :titre="$t('compte.parametres.donnees.titre')"
        :texte="$t('compte.parametres.donnees.texte')"
        :boutons="[
          { libelle: $t('compte.parametres.donnees.exporter'), icone: Download, lien: '/api/moi/export', telecharger: true },
        ]"
      />

      <CompteParametresBloc :titre="$t('compte.parametres.droits.titre')" :texte="$t('compte.parametres.droits.texte')" />

      <CompteParametresBloc
        :titre="$t('compte.parametres.aide.titre')"
        :texte="$t('compte.parametres.aide.texte')"
        :boutons="[
          { libelle: '04 65 71 20 26', icone: Phone, lien: 'tel:+33465712026', couleur: 'sable' },
          { libelle: 'contact@domainedessuricates.com', icone: Mail, lien: 'mailto:contact@domainedessuricates.com', couleur: 'sable' },
        ]"
      />

      <CompteParametresBlocDelete />
    </div>
  </CompteEspace>
</template>
