<script setup lang="ts">
import { CircleAlert, CircleCheck } from "lucide-vue-next";
import type { SectionInformations } from "~/composables/useInformations";

defineProps<{ sections: SectionInformations[] }>();

const { valeurs, envoi, retours, envoyer } = useInformations();
</script>

<template>
  <UiBrushCard class="px-7 py-4 sm:px-10">
    <form
      v-for="(section, rang) in sections"
      :key="section.cle"
      :aria-labelledby="`informations-${section.cle}`"
      class="grid gap-6 py-8 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10"
      :class="{ 'border-t-2 border-dashed border-sauge/70': rang > 0 }"
      @submit.prevent="envoyer(section.cle)"
    >
      <div class="flex items-start gap-4 md:flex-col md:gap-3">
        <UiPastille
          :decalage="rang * 2"
          class="size-11 bg-sauge/60 text-acacia"
        >
          <component :is="section.icone" class="size-5" />
        </UiPastille>
        <div>
          <h2
            :id="`informations-${section.cle}`"
            class="font-titre text-2xl text-acacia"
          >
            {{ section.titre }}
          </h2>
          <p class="mt-1 text-sm leading-relaxed text-galerie/70">
            {{ section.texte }}
          </p>
        </div>
      </div>

      <div class="flex flex-col gap-5">
        <div
          class="grid gap-4"
          :class="{ 'sm:grid-cols-2': !section.uneColonne }"
        >
          <UiChamp
            v-for="champ in section.champs"
            :key="champ.nom"
            v-model="valeurs[section.cle][champ.nom]!"
            :libelle="champ.libelle"
            :type="champ.type"
            :autocomplete="champ.autocomplete"
            :minlength="champ.minlength"
            :readonly="champ.readonly"
          />
        </div>
        <p
          v-if="retours[section.cle]"
          :role="retours[section.cle]!.ok ? 'status' : 'alert'"
          class="flex items-start gap-2.5 rounded-lg px-4 py-3 text-sm font-medium"
          :class="
            retours[section.cle]!.ok
              ? 'bg-acacia-pale text-acacia'
              : 'bg-terracotta-pale text-terracotta-fonce'
          "
        >
          <component
            :is="retours[section.cle]!.ok ? CircleCheck : CircleAlert"
            class="mt-px size-4 shrink-0"
            aria-hidden="true"
          />
          {{ retours[section.cle]!.erreur ?? section.succes }}
        </p>
        <div class="flex justify-end">
          <UiButton type="submit" :disabled="envoi === section.cle">{{
            section.bouton
          }}</UiButton>
        </div>
      </div>
    </form>
  </UiBrushCard>
</template>
