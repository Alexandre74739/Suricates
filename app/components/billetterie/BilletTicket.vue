<script setup lang="ts">
import type { CommandeBillet } from "./BilletLignes.vue";

const props = defineProps<{ commande: CommandeBillet }>();
const { t } = useI18n();
const { formatDateLongue } = useFormatage();
const visiteurs = computed(() => {
  const { nbPlein, nbReduit, nbGratuit } = props.commande;
  return Object.entries({
    plein: nbPlein,
    reduit: nbReduit,
    gratuit: nbGratuit,
  })
    .filter(([, nombre]) => nombre > 0)
    .map(
      ([cle, nombre]) => `${nombre} × ${t(`horairesTarifs.tarifs.${cle}.nom`)}`,
    );
});

const ETIQUETTE =
  "text-xs font-semibold tracking-widest text-galerie/55 uppercase";
</script>

<template>
  <div class="drop-shadow-xl drop-shadow-galerie/15 print:drop-shadow-none">
    <div
      class="flex flex-col overflow-hidden rounded-3xl bg-white sm:flex-row sm:encoches-billet print:flex-row print:encoches-billet"
    >
      <div class="min-w-0 flex-1">
        <div class="relative isolate px-7 py-6 text-white">
          <img
            src="/images/billetterie/allee-du-parc.webp"
            alt=""
            class="absolute inset-0 -z-20 size-full object-cover"
          />
          <div
            class="absolute inset-0 -z-10 bg-linear-to-r from-acacia via-acacia/85 to-acacia/30"
            aria-hidden="true"
          />
          <p
            class="text-xs font-semibold tracking-widest text-white/80 uppercase"
          >
            {{ $t("billetterie.billet.titre") }}
          </p>
          <p class="mt-1 font-titre text-3xl leading-tight sm:text-4xl">
            Le Domaine des Suricates
          </p>
          <p class="text-sm text-white/85">
            {{ $t("billetterie.billet.sousTitre") }}
          </p>
        </div>

        <div class="grid gap-5 px-7 py-6 sm:grid-cols-2 print:grid-cols-2">
          <div class="sm:col-span-2 print:col-span-2">
            <p :class="ETIQUETTE">{{ $t("billetterie.billet.date") }}</p>
            <p
              class="mt-1 text-3xl font-bold tracking-tight text-acacia first-letter:uppercase"
            >
              {{ formatDateLongue(commande.dateVisite) }}
            </p>
          </div>
          <div>
            <p :class="ETIQUETTE">{{ $t("billetterie.billet.personnes") }}</p>
            <ul class="mt-1 font-semibold">
              <li v-for="ligne in visiteurs" :key="ligne">{{ ligne }}</li>
            </ul>
          </div>
          <div v-if="commande.utilisateur">
            <p :class="ETIQUETTE">{{ $t("billetterie.billet.titulaire") }}</p>
            <p class="mt-1 font-semibold">
              {{ commande.utilisateur.prenom }} {{ commande.utilisateur.nom }}
            </p>
          </div>
        </div>
      </div>

      <BilletterieBilletSouche :commande="commande" />
    </div>
  </div>
</template>
