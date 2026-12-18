<script setup lang="ts">
const props = defineProps<{ min: string; max: string }>();
const date = defineModel<string | null>({ required: true });
const { titre, premier, dernier, decaler, joursSemaine, cases } = useCalendrier(
  props,
  date.value ?? props.min,
);
</script>

<template>
  <div class="max-w-md">
    <BilletterieCalendrierNav
      v-bind="{ titre, premier, dernier }"
      @decaler="decaler"
    />

    <div
      class="mt-5 grid grid-cols-7 gap-1.5 text-center"
      role="group"
      :aria-label="titre"
    >
      <span
        v-for="jour in joursSemaine"
        :key="jour.long"
        :title="jour.long"
        class="pb-1 text-xs font-semibold text-galerie/50 capitalize"
      >
        {{ jour.court }}
      </span>
      <template v-for="(jour, i) in cases" :key="jour?.iso ?? `vide-${i}`">
        <span v-if="!jour" aria-hidden="true" />
        <UiIconButton
          v-else
          class="tabular-nums"
          :class="{ 'line-through': jour.ferme }"
          :actif="jour.iso === date"
          :disabled="!jour.disponible"
          :aria-pressed="String(jour.iso === date)"
          :label="
            jour.ferme
              ? $t('billetterie.calendrier.ferme', { date: jour.libelle })
              : jour.libelle
          "
          @click="date = jour.iso"
        >
          {{ jour.numero }}
        </UiIconButton>
      </template>
    </div>

    <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-galerie/70">
      <p class="flex items-center gap-2">
        <span
          class="size-3 rounded-full bg-terracotta-fonce"
          aria-hidden="true"
        />
        {{ $t("billetterie.calendrier.choisi") }}
      </p>
      <p class="flex items-center gap-2">
        <span class="line-through" aria-hidden="true">12</span>
        {{ $t("billetterie.calendrier.legende") }}
      </p>
    </div>
  </div>
</template>
