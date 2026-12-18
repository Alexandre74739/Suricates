<script setup lang="ts">
import { ClipboardList, PawPrint, UserRound, Users } from "lucide-vue-next";

definePageMeta({ middleware: "pole" });
useSeoMeta({ title: "Soins", robots: "noindex" });

const ONGLETS = [
  { valeur: "taches", libelle: "Tâches", icone: ClipboardList },
  { valeur: "enclos", libelle: "Enclos", icone: PawPrint },
];
const FILTRES = [
  { valeur: "miennes", libelle: "Les miennes", icone: UserRound },
  { valeur: "pole", libelle: "Tout le pôle", icone: Users },
];

const route = useRoute();
const onglet = computed({
  get: () => (route.query.onglet === "enclos" ? "enclos" : "taches"),
  set: (valeur) =>
    navigateTo(
      { query: valeur === "taches" ? {} : { onglet: valeur } },
      { replace: true },
    ),
});
const enclosOuvert = computed(() => Number(route.query.enclos) || null);

const {
  date,
  filtre,
  recherche,
  groupes,
  zones,
  envoi,
  erreur,
  echec,
  chargement,
  avancer,
  actualiser,
} = await useSoins();

watch(enclosOuvert, (id) => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (!id) actualiser();
});
</script>

<template>
  <EmployeEspace
    :titre="enclosOuvert ? undefined : 'Soins'"
    :texte="
      enclosOuvert
        ? undefined
        : 'Soins, nourrissages et nettoyages du pôle, et suivi des enclos.'
    "
  >
    <EmployeSoinsEnclos
      v-if="enclosOuvert"
      :id="enclosOuvert"
      :key="enclosOuvert"
    />

    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="w-full rounded-xl bg-white p-1.5 shadow-sm sm:w-auto">
          <UiChoix
            v-model="onglet"
            :options="ONGLETS"
            taille="xs"
            aria-label="Affichage"
            class="gap-1.5 *:flex-1 sm:*:flex-none"
          />
        </div>

        <div
          v-if="onglet === 'taches'"
          class="flex w-full flex-col gap-3 sm:flex-row lg:w-auto"
        >
          <EmployeSoinsJour v-model="date" />
          <div class="rounded-xl bg-white p-1.5 shadow-sm">
            <UiChoix
              v-model="filtre"
              :options="FILTRES"
              taille="xs"
              aria-label="Tâches affichées"
              class="gap-1.5 *:flex-1 *:whitespace-nowrap"
            />
          </div>
        </div>

        <UiRechercheBar
          v-else
          v-model="recherche"
          libelle="Chercher un enclos"
          exemple="Suricates, fauves…"
          libelle-effacer="Effacer la recherche"
          compacte
          class="w-full sm:w-72"
        />
      </div>

      <p
        v-if="erreur || echec"
        role="alert"
        class="rounded-lg bg-terracotta-pale px-4 py-3 text-terracotta-fonce"
      >
        {{ erreur ?? "Impossible de charger le pôle soins. Réessayez." }}
      </p>

      <template v-if="onglet === 'taches'">
        <EmployeSoinsListe
          v-for="groupe in groupes"
          :key="groupe.titre"
          v-bind="groupe"
          :envoi="envoi"
          :avec-date="groupe.alerte"
          :class="chargement && 'opacity-60'"
          @avancer="avancer"
        />
      </template>

      <template v-else>
        <p
          v-if="!zones.length"
          class="rounded-2xl bg-white px-6 py-5 text-galerie/75 shadow-sm"
        >
          Aucun enclos ne correspond.
        </p>
        <section
          v-for="zone in zones"
          :key="zone.nom"
          class="flex flex-col gap-3"
        >
          <h2 class="text-xl font-semibold">{{ zone.nom }}</h2>
          <ul class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <li v-for="e in zone.enclos" :key="e.id">
              <EmployeSoinsCarteEnclos :enclos="e" />
            </li>
          </ul>
        </section>
      </template>
    </template>
  </EmployeEspace>
</template>
