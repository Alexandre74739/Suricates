<script setup lang="ts">
import { ArrowLeft, PawPrint, Save } from "lucide-vue-next";
import { ETATS_ENCLOS, LIBELLES_ETAT_ENCLOS } from "#shared/soins";

const props = defineProps<{ id: number }>();

const ETATS = ETATS_ENCLOS.map((valeur) => ({
  valeur,
  libelle: LIBELLES_ETAT_ENCLOS[valeur],
}));

const route = useRoute();
const router = useRouter();
const retour = computed(() => {
  const { enclos, ...query } = route.query;
  return router.resolve({ query }).fullPath;
});

const {
  fiche,
  chargement,
  pilote,
  groupes,
  effectif,
  effectifModifie,
  envoi,
  erreur,
  avancer,
  changerEtat,
  enregistrerEffectif,
  planifier,
} = useFicheEnclos(props.id);
</script>

<template>
  <div class="flex flex-col gap-8">
    <UiButton :to="retour" couleur="sable" taille="xs" class="self-start">
      <ArrowLeft aria-hidden="true" />
      Retour
    </UiButton>

    <p v-if="!fiche" :role="chargement ? 'status' : 'alert'">
      {{ chargement ? "Chargement…" : "Cet enclos est introuvable." }}
    </p>

    <template v-else>
      <div class="flex items-center gap-4">
        <UiPastille class="size-14 bg-acacia-pale text-acacia">
          <PawPrint class="size-7" />
        </UiPastille>
        <div class="min-w-0">
          <h1 class="font-titre text-4xl text-acacia sm:text-5xl">
            {{ fiche.enclos.espece }}
          </h1>
          <p class="mt-1 text-galerie/75">
            {{ fiche.enclos.zone.nom }} ·
            <span
              :class="
                fiche.enclos.etat === 'OUVERT'
                  ? 'text-acacia'
                  : 'font-semibold text-terracotta-fonce'
              "
              >{{ LIBELLES_ETAT_ENCLOS[fiche.enclos.etat] }}</span
            >
          </p>
        </div>
      </div>

      <p
        v-if="erreur"
        role="alert"
        class="rounded-lg bg-terracotta-pale px-4 py-3 text-terracotta-fonce"
      >
        {{ erreur }}
      </p>

      <div class="grid items-start gap-6 md:grid-cols-2">
        <CompteParametresBloc
          titre="Accès du public"
          texte="Fermez l'enclos le temps d'un soin ou de travaux."
          :choix="ETATS"
          :choisi="fiche.enclos.etat"
          @update:choisi="changerEtat"
        />
        <CompteParametresBloc
          titre="Effectif"
          texte="Naissance, arrivée ou départ : gardez le compte à jour."
        >
          <BilletterieQuantite
            v-model="effectif"
            nom="Individus"
            condition="Dans l'enclos"
            :libelles="{
              moins: 'Un individu de moins',
              plus: 'Un individu de plus',
            }"
            :icone="PawPrint"
            :max="10000"
          />
          <UiButton
            v-if="effectifModifie"
            couleur="acacia"
            class="mt-5 w-full"
            :disabled="envoi === 'enclos'"
            @click="enregistrerEffectif"
          >
            <Save aria-hidden="true" />
            Enregistrer l'effectif
          </UiButton>
        </CompteParametresBloc>
      </div>

      <EmployeSoinsPlanifier
        v-if="pilote"
        :soigneurs="fiche.soigneurs"
        :envoi="envoi === 'planifier'"
        @planifier="planifier"
      />

      <EmployeSoinsListe
        v-for="groupe in groupes"
        :key="groupe.titre"
        v-bind="groupe"
        :envoi="envoi"
        :avec-enclos="false"
        avec-date
        @avancer="avancer"
      />
    </template>
  </div>
</template>
