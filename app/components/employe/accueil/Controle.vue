<script setup lang="ts">
import { Keyboard, ScanLine, Search, Ticket } from "lucide-vue-next";

const MODES = [
  { valeur: "saisie", libelle: "Saisir", icone: Keyboard },
  { valeur: "scan", libelle: "Scanner", icone: ScanLine },
];

const {
  recherche,
  billets,
  chargement,
  erreur,
  enValidation,
  valides,
  chercher,
  valider,
} = useControleEntree();

const mode = ref("saisie");
const formulaire = useTemplateRef<HTMLFormElement>("formulaire");
const pretPourLaSuite = () =>
  nextTick(() => formulaire.value?.querySelector("input")?.select());

async function lancer(valeur?: string) {
  await chercher(valeur);
  pretPourLaSuite();
}

async function validerBillet(numero: string) {
  await valider(numero);
  pretPourLaSuite();
}

watch(mode, pretPourLaSuite);
onMounted(pretPourLaSuite);
onActivated(pretPourLaSuite);
</script>

<template>
  <div
    class="grid items-start gap-6 xl:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]"
  >
    <section
      class="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm"
      aria-label="Retrouver un billet"
    >
      <UiChoix
        v-model="mode"
        :options="MODES"
        taille="xs"
        aria-label="Retrouver le billet"
        class="*:flex-1"
      />

      <EmployeAccueilScanner v-if="mode === 'scan'" @lu="lancer" />

      <form
        v-else
        ref="formulaire"
        role="search"
        class="flex flex-col gap-3"
        @submit.prevent="lancer()"
      >
        <UiChamp
          v-model="recherche"
          type="search"
          autocomplete="off"
          libelle="Numéro de commande ou nom"
          aide="SUR-2026-K7QX4M, K7QX4M ou Martin. Le nom ne cherche que dans les billets du jour."
        />
        <UiButton type="submit" :disabled="chargement">
          <Search aria-hidden="true" />
          {{ chargement ? "Recherche…" : "Chercher" }}
        </UiButton>
      </form>
    </section>

    <section
      aria-live="polite"
      aria-label="Billets trouvés"
      class="flex flex-col gap-4"
    >
      <p
        v-if="erreur"
        role="alert"
        class="rounded-lg bg-terracotta-pale px-4 py-3 text-terracotta-fonce"
      >
        {{ erreur }}
      </p>

      <div
        v-if="!billets"
        class="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-sauge px-6 py-14 text-center text-galerie/70"
      >
        <Ticket class="size-10 text-sauge" aria-hidden="true" />
        <p>Le billet s'affichera ici.</p>
      </div>

      <p
        v-else-if="!billets.length"
        class="rounded-2xl bg-white px-6 py-5 text-galerie/75 shadow-sm"
      >
        Aucun billet trouvé pour « {{ recherche }} ». Vérifiez le numéro, ou
        cherchez par nom.
      </p>

      <ul v-else class="flex flex-col gap-4">
        <EmployeAccueilBillet
          v-for="billet in billets"
          :key="billet.numero"
          :billet="billet"
          :envoi="enValidation === billet.numero"
          :valide-ici="valides.has(billet.numero)"
          @valider="validerBillet(billet.numero)"
        />
      </ul>
    </section>
  </div>
</template>
