<script setup lang="ts">
import { CalendarClock, Info, PawPrint, Settings, Ticket, UserRound } from "lucide-vue-next";
import type { CommandeCompte } from "~/components/compte/commandes/Carte.vue";

definePageMeta({ middleware: "client" });

const { t } = useI18n();
const localePath = useLocalePath();
const { utilisateur } = useUtilisateur();

useSeoMeta({
  title: () => t("compte.accueil.titre"),
  description: () => t("compte.accueil.texte"),
  robots: "noindex",
});

const { data: commandes } = await useFetch<CommandeCompte[]>("/api/commandes", {
  headers: useRequestHeaders(["cookie"]),
  default: () => [],
});
const derniers = computed(() =>
  [...commandes.value].sort((a, b) => b.creeLe.localeCompare(a.creeLe)).slice(0, 3),
);

const VISITE = [
  { to: "/parc", cle: "nav.parc", icone: PawPrint },
  { to: "/animations", cle: "nav.animations", icone: CalendarClock },
  { to: "/infos-pratiques", cle: "nav.infos", icone: Info },
  { to: "/billetterie", cle: "header.billetterie", icone: Ticket },
];
const REGLAGES = [
  { to: "/compte/billetterie", cle: "compte.nav.billets", icone: Ticket },
  { to: "/compte/informations", cle: "compte.nav.infos", icone: UserRound },
  { to: "/compte/parametres", cle: "compte.nav.parametres", icone: Settings },
];
</script>

<template>
  <CompteEspace>
    <div class="flex flex-col gap-10">
      <div>
        <h1 class="font-titre text-4xl text-acacia sm:text-5xl">
          {{ $t("auth.bonjour", { prenom: utilisateur?.prenom }) }}
        </h1>
        <p class="mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-galerie/75">
          {{ $t("compte.accueil.texte") }}
        </p>
      </div>

      <CompteParametresBloc
        :titre="$t('compte.accueil.derniers')"
        :texte="$t(commandes.length ? 'compte.accueil.derniersTexte' : 'compte.commandes.vide')"
      >
        <ul v-if="derniers.length" class="flex flex-col gap-3">
          <CompteCommandesCarte
            v-for="commande in derniers"
            :key="commande.numero"
            :commande="commande"
            @voir="navigateTo(localePath('/compte/billetterie'))"
          />
        </ul>
        <div v-if="commandes.length > derniers.length" class="mt-6 flex justify-center">
          <UiButton :to="localePath('/compte/billetterie')">
            {{ $t("compte.accueil.voirPlus") }}
          </UiButton>
        </div>
      </CompteParametresBloc>

      <div class="grid gap-8 md:grid-cols-2">
        <CompteParametresBloc
          :titre="$t('compte.accueil.visite.titre')"
          :texte="$t('compte.accueil.visite.texte')"
        >
          <div class="flex flex-wrap gap-3">
            <UiButton
              v-for="lien in VISITE"
              :key="lien.to"
              :to="localePath(lien.to)"
              couleur="acacia"
              taille="xs"
            >
              <component :is="lien.icone" aria-hidden="true" />
              {{ $t(lien.cle) }}
            </UiButton>
          </div>
        </CompteParametresBloc>

        <CompteParametresBloc
          :titre="$t('compte.accueil.reglages.titre')"
          :texte="
            $t('compte.accueil.reglages.texte', {
              nom: `${utilisateur?.prenom} ${utilisateur?.nom}`,
              email: utilisateur?.email,
            })
          "
        >
          <div class="flex flex-wrap gap-3">
            <UiButton
              v-for="lien in REGLAGES"
              :key="lien.to"
              :to="localePath(lien.to)"
              couleur="acacia"
              taille="xs"
            >
              <component :is="lien.icone" aria-hidden="true" />
              {{ $t(lien.cle) }}
            </UiButton>
          </div>
        </CompteParametresBloc>
      </div>
    </div>
  </CompteEspace>
</template>
