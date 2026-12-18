<script setup lang="ts">
import { ArrowRight, TriangleAlert } from "lucide-vue-next";
import { useSelectionBilletterie } from "~/composables/useSelectionBilletterie";

const {
  date,
  sansAdulte,
  complet,
  pret,
  etape,
  erreur,
  estPersonnel,
  utilisateur,
  continuer,
} = useSelectionBilletterie();

const aide = computed(() => {
  if (date.value && sansAdulte.value) return "billetterie.recap.sansAdulte";
  if (complet.value) return "billetterie.recap.tropDePersonnes";
  return null;
});
</script>

<template>
  <div>
    <p
      v-if="erreur"
      role="alert"
      class="mt-6 flex gap-2 rounded-xl bg-terracotta-pale p-3 text-sm font-semibold text-terracotta-fonce"
    >
      <TriangleAlert class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {{ erreur }}
    </p>

    <template v-if="etape === 'choix'">
      <p v-if="estPersonnel" class="mt-6 text-sm text-pretty">
        {{ $t("billetterie.erreurs.personnel") }}
      </p>
      <template v-else>
        <UiButton
          class="mt-6 w-full"
          taille="xl"
          :disabled="!pret"
          @click="continuer"
        >
          {{
            utilisateur
              ? $t("billetterie.recap.continuer")
              : $t("billetterie.recap.connexion")
          }}
          <ArrowRight aria-hidden="true" />
        </UiButton>
        <p v-if="aide" class="mt-3 text-sm text-pretty">{{ $t(aide) }}</p>
      </template>
    </template>
  </div>
</template>
