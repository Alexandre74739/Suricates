<script setup lang="ts">
import { CLE_BILLETTERIE } from "~/composables/useSelectionBilletterie";

definePageMeta({ surHero: true });

const QUESTIONS = [
  "reduit",
  "toutPetits",
  "surPlace",
  "billet",
  "remboursement",
];

const selection = useBilletterie();
const paiement = usePaiement(selection);
provide(CLE_BILLETTERIE, { ...selection, ...paiement });
useSeoBilletterie(selection.prixDe, QUESTIONS);
await selection.chargement;

const { aujourdhui, dateMax, date } = selection;
const { etape } = paiement;

const formulaire = useTemplateRef<HTMLDivElement>("formulaire");
watch(etape, async () => {
  await nextTick();
  formulaire.value?.scrollIntoView({ behavior: "smooth", block: "start" });
  formulaire.value?.focus({ preventScroll: true });
});
</script>

<template>
  <main>
    <BilletterieBandeau :paiement="etape === 'paiement'" />

    <div
      id="reservation"
      ref="formulaire"
      tabindex="-1"
      class="mx-auto max-w-6xl scroll-mt-6 px-6 pt-12 pb-8 outline-none sm:px-12 lg:pt-16"
    >
      <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
        <div v-if="etape === 'choix'" class="flex flex-col gap-8">
          <BilletterieEtape
            :numero="1"
            :titre="$t('billetterie.date.titre')"
            :texte="$t('billetterie.date.texte')"
          >
            <BilletterieCalendrier
              v-model="date"
              :min="aujourdhui"
              :max="dateMax"
            />
          </BilletterieEtape>
          <BilletterieEtape
            :numero="2"
            :titre="$t('billetterie.quantites.titre')"
          >
            <BilletterieQuantites />
          </BilletterieEtape>
        </div>
        <BilletteriePaiement v-else />

        <BilletterieRecapitulatif />
      </div>
    </div>

    <LazyUiFaq
      v-if="etape === 'choix'"
      id="faq"
      image="/images/illustrations/suricate-sentinelle.webp"
      :alt="$t('billetterie.faq.alt')"
      prefixe="billetterie.faq"
      :questions="QUESTIONS"
      hydrate-on-visible
    />
  </main>
</template>
