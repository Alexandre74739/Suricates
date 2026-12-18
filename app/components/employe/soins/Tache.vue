<script setup lang="ts">
import { Check, Hand } from "lucide-vue-next";
import {
  COMPTE_RENDU_MAX,
  LIBELLES_STATUT_TACHE,
  LIBELLES_TYPE_TACHE,
  type StatutTache,
  type TacheSoins,
  type TypeTacheSoins,
} from "#shared/soins";

const props = withDefaults(
  defineProps<{
    tache: TacheSoins;
    envoi?: boolean;
    avecEnclos?: boolean;
    avecDate?: boolean;
  }>(),
  { envoi: false, avecEnclos: true, avecDate: false },
);
const emit = defineEmits<{ avancer: [StatutTache, string?] }>();

const COULEURS_TYPE: Record<TypeTacheSoins, string> = {
  SOIN: "bg-terracotta-pale text-terracotta-fonce",
  NOURRISSAGE: "bg-acacia-pale text-acacia",
  NETTOYAGE: "bg-sable text-galerie",
};

const route = useRoute();
const { utilisateur } = useUtilisateur();
const { formatDateHeure } = useFormatage();

const quand = computed(() => formatDateHeure(props.tache.datePrevue));
const terminee = computed(() => props.tache.statut === "TERMINEE");
const peutAgir = computed(
  () =>
    !terminee.value &&
    (estPilote(utilisateur.value) ||
      !props.tache.assignee ||
      props.tache.assignee.id === utilisateur.value?.id),
);
const soigneur = computed(() => {
  const a = props.tache.assignee;
  if (!a) return "À prendre";
  return a.id === utilisateur.value?.id ? "Vous" : `${a.prenom} ${a.nom}`;
});

const cloture = ref(false);
const compteRendu = ref("");

function terminer() {
  emit("avancer", "TERMINEE", compteRendu.value);
  cloture.value = false;
}
</script>

<template>
  <li
    class="@container relative rounded-2xl p-4 shadow-sm ring-2 transition duration-300 has-[a:hover]:-translate-y-1 has-[a:hover]:shadow-xl sm:p-5"
    :class="[
      tache.enRetard ? 'ring-terracotta/40' : 'ring-transparent',
      terminee ? 'bg-white/60' : 'bg-white',
    ]"
  >
    <div
      class="flex flex-wrap items-start gap-x-4 gap-y-3 @xl:flex-nowrap @xl:items-center"
    >
      <p class="w-16 shrink-0 leading-tight">
        <span
          class="block text-lg font-semibold tabular-nums"
          :class="terminee && 'text-galerie/50 line-through'"
          >{{ quand.heure }}</span
        >
        <span
          v-if="avecDate"
          class="text-xs text-galerie/60 first-letter:uppercase"
          >{{ quand.dateCourte }}</span
        >
      </p>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="rounded-full px-2.5 py-0.5 text-sm font-semibold"
            :class="COULEURS_TYPE[tache.type]"
            >{{ LIBELLES_TYPE_TACHE[tache.type] }}</span
          >
          <NuxtLink
            v-if="avecEnclos && tache.enclos"
            :to="{ query: { ...route.query, enclos: tache.enclos.id } }"
            class="truncate font-semibold outline-none after:absolute after:inset-0 after:rounded-2xl transition-colors duration-200 hover:text-acacia focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-terracotta"
            >{{ tache.enclos.espece }}</NuxtLink
          >
          <span
            v-if="tache.statut !== 'A_FAIRE'"
            class="text-sm font-semibold"
            :class="terminee ? 'text-acacia' : 'text-ocre'"
            >{{ LIBELLES_STATUT_TACHE[tache.statut] }}</span
          >
        </div>
        <p class="mt-1 truncate text-sm text-galerie/70">{{ soigneur }}</p>
      </div>

      <UiButton
        v-if="peutAgir && !cloture && !tache.assignee"
        couleur="sable"
        taille="xs"
        class="relative z-10 w-full @xl:w-auto"
        :disabled="envoi"
        @click="emit('avancer', 'EN_COURS')"
      >
        <Hand aria-hidden="true" />
        Je m'en occupe
      </UiButton>
      <UiButton
        v-else-if="peutAgir && !cloture"
        couleur="acacia"
        taille="xs"
        class="relative z-10 w-full @xl:w-auto"
        :disabled="envoi"
        @click="cloture = true"
      >
        <Check aria-hidden="true" />
        Terminer
      </UiButton>
    </div>

    <p
      v-if="tache.compteRendu"
      class="mt-3 rounded-lg bg-sable px-4 py-3 text-sm whitespace-pre-line @xl:ml-20"
    >
      {{ tache.compteRendu }}
    </p>

    <form
      v-if="cloture"
      class="relative z-10 mt-4 flex flex-col gap-3 @xl:ml-20"
      @submit.prevent="terminer"
    >
      <UiChamp
        v-model="compteRendu"
        type="textarea"
        libelle="Compte rendu"
        facultatif
        :maxlength="COMPTE_RENDU_MAX"
        placeholder="Appétit, comportement, observations…"
      />
      <div class="flex gap-2 *:flex-1 sm:*:flex-none">
        <UiButton type="submit" couleur="acacia" taille="xs" :disabled="envoi">
          <Check aria-hidden="true" />
          Valider
        </UiButton>
        <UiButton couleur="sable" taille="xs" @click="cloture = false">
          Annuler
        </UiButton>
      </div>
    </form>
  </li>
</template>
