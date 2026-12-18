<script setup lang="ts">
export interface CommandeBillet {
  numero: string;
  creeLe: string;
  dateVisite: string;
  nbPlein: number;
  nbReduit: number;
  nbGratuit: number;
  prixPleinCentimes: number;
  prixReduitCentimes: number;
  totalCentimes: number;
  utilisateur: { prenom: string; nom: string } | null;
  qrCode: string;
}

const props = defineProps<{ commande: CommandeBillet }>();
const { t } = useI18n();
const { formatPrix, formatDateHeure } = useFormatage();

const lignes = computed(() => {
  const c = props.commande;
  return [
    { cle: "plein", nombre: c.nbPlein, unitaire: c.prixPleinCentimes },
    { cle: "reduit", nombre: c.nbReduit, unitaire: c.prixReduitCentimes },
    { cle: "gratuit", nombre: c.nbGratuit, unitaire: 0 },
  ]
    .filter((ligne) => ligne.nombre > 0)
    .map((ligne) => ({
      ...ligne,
      nom: t(`horairesTarifs.tarifs.${ligne.cle}.nom`),
    }));
});
</script>

<template>
  <div class="rounded-2xl bg-white px-5 py-4 ring-1 ring-galerie/10">
    <p class="text-sm font-semibold text-acacia">
      {{ $t("billetterie.billet.recapitulatif") }}
    </p>
    <ul class="mt-1 divide-y divide-sauge/40 text-sm">
      <li
        v-for="ligne in lignes"
        :key="ligne.cle"
        class="flex justify-between gap-4 py-2"
      >
        <span>
          {{ ligne.nombre }} × {{ ligne.nom }}
          <span class="text-galerie/60">
            · {{ formatPrix(ligne.unitaire) }}
            {{ $t("billetterie.billet.lUnite") }}
          </span>
        </span>
        <span class="tabular-nums">{{
          formatPrix(ligne.nombre * ligne.unitaire)
        }}</span>
      </li>
    </ul>
    <div
      class="mt-1 flex items-baseline justify-between gap-4 border-t-2 border-galerie/15 pt-3"
    >
      <p class="font-semibold">
        {{ $t("billetterie.billet.total") }}
        <span class="ml-1 text-xs font-normal text-galerie/60">
          {{
            $t("billetterie.billet.payeLe", {
              date: formatDateHeure(commande.creeLe).dateCourte,
            })
          }}
        </span>
      </p>
      <p class="text-2xl font-bold text-terracotta-fonce tabular-nums">
        {{ formatPrix(commande.totalCentimes) }}
      </p>
    </div>
  </div>
</template>
