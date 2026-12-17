<script setup lang="ts">
import { Trash2 } from "lucide-vue-next";

const { t } = useI18n();
const localePath = useLocalePath();
const { utilisateur } = useUtilisateur();
const messageErreur = useErreurAuth();

const ouverte = ref(false);
const motDePasse = ref("");
const envoi = ref(false);
const erreur = ref<string | null>(null);

const boutons = computed(() =>
  ouverte.value
    ? []
    : [{ libelle: t("compte.parametres.suppression.ouvrir"), icone: Trash2, action: () => (ouverte.value = true) }],
);

async function supprimer() {
  envoi.value = true;
  erreur.value = null;
  try {
    await $fetch("/api/moi", { method: "DELETE", body: { motDePasse: motDePasse.value } });
    utilisateur.value = null;
    await navigateTo(localePath("/"));
  } catch (e) {
    erreur.value = messageErreur((e as { data?: { code?: string } }).data ?? {});
  } finally {
    envoi.value = false;
  }
}
</script>

<template>
  <CompteParametresBloc
    :titre="$t('compte.parametres.suppression.titre')"
    :texte="$t('compte.parametres.suppression.texte')"
    :boutons="boutons"
    alerte
  >
    <form v-if="ouverte" class="flex max-w-md flex-col gap-5" @submit.prevent="supprimer">
      <UiChamp
        v-model="motDePasse"
        :libelle="$t('compte.parametres.suppression.confirmation')"
        type="password"
        autocomplete="current-password"
      />
      <p v-if="erreur" role="alert" class="text-sm font-medium text-terracotta-fonce">
        {{ erreur }}
      </p>
      <div class="flex flex-wrap gap-3">
        <UiButton type="submit" :disabled="envoi">
          <Trash2 aria-hidden="true" />
          {{ $t("compte.parametres.suppression.bouton") }}
        </UiButton>
        <UiButton couleur="sable" @click="ouverte = false">
          {{ $t("compte.parametres.suppression.annuler") }}
        </UiButton>
      </div>
    </form>
  </CompteParametresBloc>
</template>
