<script setup lang="ts">
import { CalendarPlus } from "lucide-vue-next";
import { aujourdhuiAParis } from "#shared/parc";
import {
  LIBELLES_TYPE_TACHE,
  TYPES_TACHE_SOINS,
  type Personne,
  type TypeTacheSoins,
} from "#shared/soins";
import type { NouvelleTache } from "~/composables/useSoins";

const props = defineProps<{ soigneurs: Personne[]; envoi: boolean }>();
const emit = defineEmits<{ planifier: [NouvelleTache] }>();

const TYPES = TYPES_TACHE_SOINS.map((valeur) => ({
  valeur,
  libelle: LIBELLES_TYPE_TACHE[valeur],
}));

const aujourdhui = aujourdhuiAParis();
const options = computed(() =>
  props.soigneurs.map((s) => ({
    valeur: String(s.id),
    libelle: `${s.prenom} ${s.nom}`,
  })),
);

const type = ref<string>("SOIN");
const date = ref(aujourdhui);
const heure = ref("10:00");
const soigneur = ref(options.value[0]?.valeur ?? "");

function envoyer() {
  emit("planifier", {
    type: type.value as TypeTacheSoins,
    assigneeId: Number(soigneur.value),
    date: date.value,
    heure: heure.value,
  });
}
</script>

<template>
  <CompteParametresBloc
    v-model:choisi="type"
    titre="Planifier une tâche"
    texte="Le soigneur la retrouvera dans ses tâches du jour."
    :choix="TYPES"
  >
    <form class="flex flex-col gap-4" @submit.prevent="envoyer">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <UiChamp v-model="date" type="date" :min="aujourdhui" libelle="Date" />
        <UiChamp v-model="heure" type="time" libelle="Heure" />
        <UiChamp
          v-model="soigneur"
          :options="options"
          libelle="Soigneur"
          class="sm:col-span-2 lg:col-span-1"
        />
      </div>
      <UiButton
        type="submit"
        class="sm:self-start"
        :disabled="envoi || !soigneur"
      >
        <CalendarPlus aria-hidden="true" />
        Planifier
      </UiButton>
    </form>
  </CompteParametresBloc>
</template>
