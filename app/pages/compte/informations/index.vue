<script setup lang="ts">
import { KeyRound, Mail, UserRound } from "lucide-vue-next";
import type { SectionInformations } from "~/composables/useInformations";

definePageMeta({ middleware: "client" });

const { t } = useI18n();
const { utilisateur } = useUtilisateur();

useSeoMeta({
  title: () => t("compte.informations.titre"),
  description: () => t("compte.informations.texte"),
  robots: "noindex",
});

const sections = computed<SectionInformations[]>(() => [
  {
    cle: "identite",
    icone: UserRound,
    titre: t("compte.informations.identite.titre"),
    texte: t("compte.informations.identite.texte"),
    bouton: t("compte.informations.identite.bouton"),
    succes: t("compte.informations.identite.ok"),
    champs: [
      {
        nom: "prenom",
        libelle: t("auth.champs.prenom"),
        autocomplete: "given-name",
      },
      {
        nom: "nom",
        libelle: t("auth.champs.nom"),
        autocomplete: "family-name",
      },
    ],
  },
  {
    cle: "email",
    icone: Mail,
    titre: t("compte.informations.email.titre"),
    texte: t("compte.informations.email.texte"),
    bouton: t("compte.informations.email.bouton"),
    succes: t("compte.informations.email.ok", {
      email: utilisateur.value?.email,
    }),
    uneColonne: true,
    champs: [
      {
        nom: "actuelle",
        libelle: t("compte.informations.email.actuelle"),
        readonly: true,
      },
      {
        nom: "nouvelle",
        libelle: t("compte.informations.email.nouvelle"),
        type: "email",
        autocomplete: "email",
      },
    ],
  },
  {
    cle: "motDePasse",
    icone: KeyRound,
    titre: t("compte.informations.motDePasse.titre"),
    texte: t("compte.informations.motDePasse.texte"),
    bouton: t("compte.informations.motDePasse.bouton"),
    succes: t("compte.informations.motDePasse.ok"),
    champs: [
      {
        nom: "actuel",
        libelle: t("compte.informations.motDePasse.actuel"),
        type: "password",
        autocomplete: "current-password",
      },
      {
        nom: "nouveau",
        libelle: t("compte.informations.motDePasse.nouveau"),
        type: "password",
        autocomplete: "new-password",
        minlength: 8,
      },
    ],
  },
]);
</script>

<template>
  <CompteEspace>
    <div class="flex flex-col gap-10">
      <div>
        <h1 class="font-titre text-4xl text-acacia sm:text-5xl">
          {{ $t("compte.informations.titre") }}
        </h1>
        <p
          class="mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-galerie/75"
        >
          {{ $t("compte.informations.texte") }}
        </p>
      </div>
      <CompteInformations :sections="sections" />
    </div>
  </CompteEspace>
</template>
