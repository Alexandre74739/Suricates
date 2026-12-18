<script setup lang="ts">
import {
  CircleCheck,
  Plus,
  ShoppingCart,
  TriangleAlert,
} from "lucide-vue-next";

const { formatPrix } = useFormatage();
const {
  ferme,
  restantes,
  tarifs,
  quantites,
  maxPour,
  bracelets,
  total,
  pret,
  envoi,
  erreur,
  vente,
  encaisser,
  nouvelleVente,
} = await useVenteGuichet();
</script>

<template>
  <p
    v-if="ferme"
    class="flex gap-3 rounded-xl bg-terracotta-pale px-5 py-4 text-terracotta-fonce"
  >
    <TriangleAlert class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
    Le parc est fermé aujourd'hui : aucune vente possible.
  </p>

  <UiBrushCard
    v-else-if="vente"
    tag="section"
    class="px-7 py-9 sm:px-10"
    aria-live="polite"
  >
    <div class="flex items-center gap-3 text-acacia">
      <CircleCheck class="size-8 shrink-0" aria-hidden="true" />
      <h2 class="font-titre text-3xl">Vente enregistrée</h2>
    </div>
    <div class="mt-6 grid gap-4 sm:grid-cols-3">
      <div class="rounded-xl bg-sable px-5 py-4">
        <p class="text-sm text-galerie/70">À encaisser</p>
        <p class="text-2xl font-semibold tabular-nums">
          {{ formatPrix(vente.totalCentimes) }}
        </p>
      </div>
      <div class="rounded-xl bg-sable px-5 py-4">
        <p class="text-sm text-galerie/70">Bracelets à remettre</p>
        <p class="text-2xl font-semibold tabular-nums">
          {{ vente.bracelets }}
        </p>
      </div>
      <div class="rounded-xl bg-sable px-5 py-4">
        <p class="text-sm text-galerie/70">Commande</p>
        <p class="text-lg font-semibold tracking-wide">{{ vente.numero }}</p>
      </div>
    </div>
    <p class="mt-5 text-sm text-galerie/70">
      L'entrée est déjà validée. Il reste {{ restantes }} place(s) aujourd'hui.
    </p>
    <UiButton class="mt-6" @click="nouvelleVente">
      <Plus aria-hidden="true" />
      Nouvelle vente
    </UiButton>
  </UiBrushCard>

  <div v-else class="grid gap-8 xl:grid-cols-[minmax(0,1fr)_18rem]">
    <UiBrushCard
      tag="section"
      class="px-7 py-6 sm:px-10"
      aria-label="Quantités"
    >
      <div class="divide-y divide-sauge/50">
        <BilletterieQuantite
          v-for="tarif in tarifs"
          :key="tarif.cle"
          v-model="quantites[tarif.cle]"
          :nom="tarif.nom"
          :condition="tarif.condition"
          :prix="tarif.prix"
          :icone="tarif.icone"
          :max="maxPour(tarif.cle)"
        />
      </div>
    </UiBrushCard>

    <aside
      class="flex flex-col gap-4 self-start rounded-2xl bg-white p-6 shadow-sm"
    >
      <div>
        <p class="text-sm text-galerie/70">
          Total · {{ bracelets }} personne(s)
        </p>
        <p class="text-4xl font-semibold tabular-nums" aria-live="polite">
          {{ formatPrix(total) }}
        </p>
      </div>
      <p
        v-if="erreur"
        role="alert"
        class="rounded-lg bg-terracotta-pale px-4 py-3 text-sm text-terracotta-fonce"
      >
        {{ erreur }}
      </p>
      <UiButton taille="xl" :disabled="!pret || envoi" @click="encaisser">
        <ShoppingCart aria-hidden="true" />
        {{ envoi ? "Enregistrement…" : "Encaisser" }}
      </UiButton>
      <p class="text-xs text-galerie/60">
        Le moyen de paiement n'est pas enregistré.
      </p>
    </aside>
  </div>
</template>
