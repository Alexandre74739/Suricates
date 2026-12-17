<script setup lang="ts">
import { Globe, Menu, Ticket } from "lucide-vue-next";
import logo from "~/assets/images/logos/logo-principal.svg";

useHead({
  link: [{ rel: "preload", as: "image", href: logo, fetchpriority: "high" }],
});

const { liens } = useNavigation();
const menuOuvert = ref(false);

const { locale, t } = useI18n();
const localePath = useLocalePath();
const { utilisateur, espace } = useUtilisateur();
// Connecté : le nom complet complète le libellé, pour les lecteurs d'écran et l'infobulle.
const libelleCompte = computed(() =>
  utilisateur.value
    ? `${t("header.compte")} (${[utilisateur.value.prenom, utilisateur.value.nom].filter(Boolean).join(" ")})`
    : t("header.compte"),
);
const switchLocalePath = useSwitchLocalePath();
// Le bouton propose toujours l'autre langue.
const autreLangue = computed(() => (locale.value === "fr" ? "en" : "fr"));

const route = useRoute();
const surHero = computed(() => route.meta.surHero === true);
</script>

<template>
  <header
    class="px-2 pt-2 sm:px-3 sm:pt-3 md:px-6 md:pt-5"
    :class="{ 'absolute inset-x-0 top-0 z-20': surHero }"
  >
    <div
      class="mx-auto flex max-w-site items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-lg shadow-galerie/5 sm:gap-8 sm:px-5 sm:py-4 md:px-8"
    >
      <NuxtLink
        :to="localePath('/')"
        class="min-w-0"
        :aria-label="$t('header.retourAccueil')"
      >
        <img
          :src="logo"
          alt="Le Domaine des Suricates"
          width="706"
          height="174"
          class="h-8 w-auto max-w-full object-contain object-left text-transparent sm:h-12 lg:h-16"
        />
      </NuxtLink>

      <div class="flex shrink-0 flex-col items-end lg:flex-1">
        <div class="flex items-center sm:gap-2">
          <!-- Mobile : profil et menu seulement ; installation et langue passent dans le menu latéral. -->
          <UiIconButton :to="localePath(espace)" :label="libelleCompte">
            <LayoutAvatarCompte />
          </UiIconButton>

          <UiIconButton
            :label="`${autreLangue.toUpperCase()} – ${$t('header.changerLangue')}`"
            :lang="autreLangue"
            :to="switchLocalePath(autreLangue)"
            class="max-sm:hidden"
          >
            <Globe class="size-5" aria-hidden="true" />
            {{ autreLangue.toUpperCase() }}
          </UiIconButton>

          <LayoutBoutonInstaller class="max-sm:hidden" />

          <UiButton :to="localePath('/billetterie')" class="ml-2 max-md:hidden">
            <Ticket aria-hidden="true" />
            {{ $t("header.billetterie") }}
          </UiButton>

          <UiIconButton
            :label="$t('header.ouvrirMenu')"
            class="lg:hidden"
            :aria-expanded="menuOuvert"
            aria-controls="menu-lateral"
            @click="menuOuvert = true"
          >
            <Menu class="size-6" aria-hidden="true" />
          </UiIconButton>
        </div>

        <nav
          :aria-label="$t('nav.principale')"
          class="mt-3 hidden w-full border-t border-galerie/15 pt-3 lg:block"
        >
          <ul class="flex items-center justify-end gap-10">
            <li v-for="lien in liens" :key="lien.to">
              <NuxtLink
                :to="lien.to"
                class="text-base font-semibold tracking-tight duration-200 transition-colors hover:text-acacia"
                :class="lien.actif ? 'text-acacia' : 'text-terracotta-fonce'"
                :aria-current="lien.actif ? 'page' : undefined"
              >
                {{ lien.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <LayoutMenuLateral v-model="menuOuvert" />
  </header>
</template>
