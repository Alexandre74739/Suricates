<script setup lang="ts">
import { ArrowLeft, LockKeyhole } from "lucide-vue-next";
import { useSelectionBilletterie } from "~/composables/useSelectionBilletterie";

const { etape, cgvAcceptees, envoi, total, payer } = useSelectionBilletterie();
const { formatPrix } = useFormatage();
const localePath = useLocalePath();
</script>

<template>
  <div class="flex flex-col gap-5">
    <UiButton
      couleur="sable"
      taille="xs"
      class="self-start"
      @click="etape = 'choix'"
    >
      <ArrowLeft aria-hidden="true" />
      {{ $t("billetterie.paiement.modifier") }}
    </UiButton>

    <BilletterieEtape :numero="3" :titre="$t('billetterie.paiement.titre')">
      <div class="flex gap-4 rounded-2xl bg-acacia-pale p-5">
        <LockKeyhole
          class="mt-0.5 size-6 shrink-0 text-acacia"
          aria-hidden="true"
        />
        <div>
          <p class="font-semibold text-acacia">
            {{ $t("billetterie.paiement.simule") }}
          </p>
          <p class="mt-1 text-sm leading-relaxed text-pretty text-galerie/75">
            {{ $t("billetterie.paiement.explication") }}
          </p>
        </div>
      </div>

      <label
        class="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed ring-2 ring-sauge/60 transition-colors has-checked:bg-sable has-checked:ring-acacia"
      >
        <input
          v-model="cgvAcceptees"
          type="checkbox"
          class="mt-1 size-4 shrink-0 accent-acacia"
        />
        <span>
          {{ $t("billetterie.paiement.cgvAvant") }}
          <NuxtLink
            :to="localePath('/legal/cgv')"
            target="_blank"
            class="font-semibold text-acacia underline"
          >
            {{ $t("billetterie.paiement.cgvLien") }}</NuxtLink
          >{{ $t("billetterie.paiement.cgvApres") }}
        </span>
      </label>

      <UiButton
        class="mt-6 w-full sm:w-auto"
        taille="xl"
        :disabled="!cgvAcceptees || envoi"
        @click="payer"
      >
        <LockKeyhole aria-hidden="true" />
        {{
          envoi
            ? $t("billetterie.paiement.envoi")
            : $t("billetterie.paiement.payer", { total: formatPrix(total) })
        }}
      </UiButton>
    </BilletterieEtape>
  </div>
</template>
