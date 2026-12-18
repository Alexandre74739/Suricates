<script setup lang="ts">
import { Clock, MapPin, Ticket } from "lucide-vue-next";
import { saisonDu } from "#shared/parc";

const props = defineProps<{ dateVisite: string }>();
const { t } = useI18n();
const { formatHeure } = useFormatage();

const horaires = computed(() => {
  const { ouverture, fermeture } = saisonDu(props.dateVisite);
  const [h = 0, m = 0] = fermeture.split(":").map(Number);
  return t("billetterie.billet.horaires", {
    ouverture: formatHeure(ouverture),
    fermeture: formatHeure(fermeture),
    derniere: formatHeure(`${h - 1}:${String(m).padStart(2, "0")}`),
  });
});

const cartes = computed(() => [
  { cle: "horaires", icone: Clock, texte: horaires.value },
  { cle: "entree", icone: Ticket, texte: t("billetterie.billet.entree") },
  { cle: "acces", icone: MapPin, texte: t("billetterie.billet.adresse") },
]);
</script>

<template>
  <ul class="grid gap-3 sm:grid-cols-3 print:grid-cols-3">
    <li
      v-for="carte in cartes"
      :key="carte.cle"
      class="rounded-2xl bg-white p-4 ring-1 ring-galerie/10"
    >
      <p class="flex items-center gap-2 text-sm font-semibold text-acacia">
        <component :is="carte.icone" class="size-4" aria-hidden="true" />
        {{ $t(`billetterie.billet.pratique.${carte.cle}`) }}
      </p>
      <p class="mt-1.5 text-sm leading-relaxed text-pretty text-galerie/80">
        {{ carte.texte }}
      </p>
    </li>
  </ul>
</template>
