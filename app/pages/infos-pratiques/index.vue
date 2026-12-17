<script setup lang="ts">
import { Accessibility, Bus, Car, SquareParking } from "lucide-vue-next";

definePageMeta({ surHero: true });

const { t } = useI18n();
const localePath = useLocalePath();

const ACCES = [
  { cle: "voiture", icone: Car },
  { cle: "parking", icone: SquareParking },
  { cle: "car", icone: Bus },
  { cle: "accessibilite", icone: Accessibility },
];

useSeoMeta({
  title: () => t("infos.seo.titre"),
  description: () => t("infos.seo.description"),
  ogTitle: () => t("infos.seo.titre"),
  ogDescription: () => t("infos.seo.description"),
});
</script>

<template>
  <main>
    <LayoutSemiHero
      :titre="$t('infos.hero.titre')"
      :texte="$t('infos.hero.texte')"
      image="/images/infos/vue-du-parc.webp"
      :alt="$t('infos.hero.alt')"
    >
      <UiButton :to="localePath('/billetterie')" taille="xl">
        {{ $t("menu.reserver") }}
      </UiButton>
    </LayoutSemiHero>

    <section
      :aria-label="$t('infos.journee.titre')"
      class="overflow-x-clip py-20 lg:py-28"
    >
      <LazyAccueilAboutPart
        image="/images/animations/lemuriens-soigneuse.webp"
        :alt="$t('animations.faq.alt')"
        format="portrait"
        :titre="$t('infos.journee.titre')"
        :texte="$t('infos.journee.texte')"
        :points="[
          $t('infos.journee.points.duree'),
          $t('infos.journee.points.entree'),
          $t('infos.journee.points.repas'),
        ]"
        :cadre="{
          titre: $t('infos.journee.cadre.titre'),
          texte: $t('infos.journee.cadre.texte'),
          libelle: $t('infos.journee.cadre.bouton'),
          lien: $t('infos.journee.cadre.lien'),
        }"
        :empreintes="3"
        hydrate-on-visible
      />
    </section>

    <LazyAccueilZones
      id="acces"
      prefixe="infos.acces"
      :points="ACCES"
      lien="/parc"
      hydrate-on-visible
    />

    <section
      :aria-label="$t('infos.billet.titre')"
      class="overflow-x-clip py-20 lg:py-28"
    >
      <LazyAccueilAboutPart
        image="/images/illustrations/panda-roux.webp"
        :alt="$t('accueil.apropos.habitants.alt')"
        format="carre"
        :titre="$t('infos.billet.titre')"
        :texte="$t('infos.billet.texte')"
        :points="[
          $t('infos.billet.points.date'),
          $t('infos.billet.points.avance'),
          $t('infos.billet.points.gratuit'),
        ]"
        :cadre="{
          titre: $t('infos.billet.cadre.titre'),
          texte: $t('infos.billet.cadre.texte'),
          libelle: $t('infos.billet.cadre.bouton'),
          lien: $t('infos.billet.cadre.lien'),
        }"
        :empreintes="2"
        inverse
        hydrate-on-visible
      />
    </section>

    <LazyInfosHorairesTarifs id="horaires&tarifs" hydrate-on-visible />

    <LazyConservationEngagements
      :titre="$t('infos.engagements.titre')"
      :texte="$t('infos.engagements.texte')"
      hydrate-on-visible
    />
  </main>
</template>
