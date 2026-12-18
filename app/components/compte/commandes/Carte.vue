<script setup lang="ts">
import { Ticket } from "lucide-vue-next";
import { aujourdhuiAParis } from "#shared/parc";
import type { CommandeBillet } from "~/components/billetterie/BilletLignes.vue";

export type CommandeCompte = CommandeBillet & {
  aVenir: boolean;
  entreeValideeLe: string | null;
};

const props = defineProps<{ commande: CommandeCompte }>();
defineEmits<{ voir: [numero: string] }>();

const { t, locale, localeProperties } = useI18n();
const { formatPrix, formatDateLongue } = useFormatage();
const langue = computed(() => localeProperties.value.language ?? locale.value);

const date = computed(() => new Date(`${props.commande.dateVisite}T00:00:00Z`));
const personnes = computed(
  () =>
    props.commande.nbPlein + props.commande.nbReduit + props.commande.nbGratuit,
);

const statut = computed(() => {
  if (props.commande.entreeValideeLe)
    return t("compte.commandes.entreeValidee");
  if (!props.commande.aVenir) return t("compte.commandes.passee");
  const aujourdhui = new Date(`${aujourdhuiAParis()}T00:00:00Z`);
  const jours = Math.round(
    (date.value.getTime() - aujourdhui.getTime()) / 86_400_000,
  );
  return new Intl.RelativeTimeFormat(langue.value, { numeric: "auto" }).format(
    jours,
    "day",
  );
});
</script>

<template>
  <li
    class="@container relative rounded-2xl bg-white p-5 ring-1 ring-galerie/10"
    :class="{
      'transition hover:bg-sauge/15 hover:ring-terracotta/50': commande.aVenir,
    }"
  >
    <div class="flex flex-wrap items-center gap-x-5 gap-y-4 @xl:flex-nowrap">
      <CompteCommandesVignette
        :date-visite="commande.dateVisite"
        :a-venir="commande.aVenir"
      />

      <div class="min-w-0 grow basis-[calc(100%-5.25rem)] @xl:basis-0">
        <p class="font-semibold first-letter:uppercase">
          {{ formatDateLongue(commande.dateVisite) }}
        </p>
        <p class="text-sm text-galerie/70">
          {{ $t("compte.commandes.personnes", personnes) }} ·
          {{ formatPrix(commande.totalCentimes) }}
        </p>
        <p class="font-mono text-xs text-galerie/55">{{ commande.numero }}</p>
      </div>

      <span
        class="rounded-full px-3 py-1 text-xs font-semibold first-letter:uppercase"
        :class="
          commande.aVenir
            ? 'bg-terracotta-pale text-terracotta-fonce'
            : 'bg-sable text-galerie/70'
        "
      >
        {{ statut }}
      </span>
      <UiButton
        v-if="commande.aVenir"
        taille="xs"
        class="after:absolute after:inset-0 after:rounded-2xl"
        @click="$emit('voir', commande.numero)"
      >
        <Ticket aria-hidden="true" />
        {{ $t("compte.commandes.voir") }}
      </UiButton>
    </div>
  </li>
</template>
