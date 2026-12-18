<script setup lang="ts">
import { RefreshCw } from "lucide-vue-next";

definePageMeta({ middleware: "pole" });
useSeoMeta({ title: "Fréquentation", robots: "noindex" });

const { formatDateLongue } = useFormatage();
const {
  jauge,
  jour,
  aVenir,
  vendus,
  chiffres,
  pourcent,
  actualiser,
  chargement,
} = await useFrequentation();

const jourCourt = (date: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
</script>

<template>
  <EmployeEspace
    titre="Fréquentation"
    texte="Remplissage de la jauge, ventes en ligne et au guichet confondues. Les tout-petits comptent dans la jauge."
  >
    <template v-if="jour">
      <section
        class="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
        aria-labelledby="titre-aujourdhui"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              id="titre-aujourdhui"
              class="text-xl font-semibold first-letter:uppercase"
            >
              {{ formatDateLongue(jour.date) }}
            </h2>
            <p v-if="jour.ferme" class="mt-1 text-terracotta-fonce">
              Parc fermé aujourd'hui.
            </p>
          </div>
          <UiButton
            couleur="sable"
            taille="xs"
            :disabled="chargement"
            @click="actualiser()"
          >
            <RefreshCw aria-hidden="true" />
            Actualiser
          </UiButton>
        </div>

        <div class="mt-6">
          <div class="flex items-baseline justify-between gap-4">
            <p>
              <span class="text-4xl font-semibold tabular-nums">{{
                vendus
              }}</span>
              <span class="text-galerie/70"> / {{ jauge }} places</span>
            </p>
            <p class="text-galerie/70">
              <strong class="text-galerie tabular-nums">{{
                jour.restantes
              }}</strong>
              restantes
            </p>
          </div>
          <div
            class="mt-3 flex h-4 overflow-hidden rounded-full bg-sable"
            role="img"
            :aria-label="`${jour.entres} entrés, ${jour.attendus} attendus, ${jour.restantes} places libres`"
          >
            <div
              class="bg-acacia"
              :style="{ width: `${pourcent(jour.entres)}%` }"
            />
            <div
              class="bg-sauge"
              :style="{ width: `${pourcent(jour.attendus)}%` }"
            />
          </div>
          <p
            class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-galerie/70"
          >
            <span class="flex items-center gap-2"
              ><span class="size-3 rounded-full bg-acacia" />Entrés</span
            >
            <span class="flex items-center gap-2"
              ><span class="size-3 rounded-full bg-sauge" />Attendus</span
            >
            <span class="flex items-center gap-2"
              ><span
                class="size-3 rounded-full bg-sable ring-1 ring-sauge"
              />Libres</span
            >
          </p>
        </div>

        <div class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div
            v-for="chiffre in chiffres"
            :key="chiffre.libelle"
            class="rounded-xl bg-sable px-5 py-4"
          >
            <p class="text-sm text-galerie/70">{{ chiffre.libelle }}</p>
            <p class="text-2xl font-semibold tabular-nums">
              {{ chiffre.valeur }}
            </p>
          </div>
        </div>
      </section>

      <section
        class="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
        aria-labelledby="titre-a-venir"
      >
        <h2 id="titre-a-venir" class="text-xl font-semibold">
          Les 14 prochains jours
        </h2>
        <p class="mt-1 text-sm text-galerie/70">
          Billets déjà vendus en ligne.
        </p>
        <ul class="mt-5 flex flex-col gap-2.5">
          <li
            v-for="j in aVenir"
            :key="j.date"
            class="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-2 text-sm sm:grid-cols-[6.5rem_minmax(0,1fr)_7rem] sm:gap-3"
          >
            <span class="font-semibold first-letter:uppercase">{{
              jourCourt(j.date)
            }}</span>
            <span v-if="j.ferme" class="text-galerie/50">Fermé</span>
            <span v-else class="h-2.5 overflow-hidden rounded-full bg-sable">
              <span
                class="block h-full bg-acacia"
                :style="{ width: `${pourcent(j.vendus)}%` }"
              />
            </span>
            <span class="text-right text-galerie/70 tabular-nums">
              <template v-if="!j.ferme">{{ j.vendus }} / {{ jauge }}</template>
            </span>
          </li>
        </ul>
      </section>
    </template>
    <p
      v-else
      role="alert"
      class="rounded-lg bg-terracotta-pale px-4 py-3 text-terracotta-fonce"
    >
      Impossible de charger la fréquentation. Réessayez dans un instant.
    </p>
  </EmployeEspace>
</template>
