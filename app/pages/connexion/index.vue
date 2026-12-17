<script setup lang="ts">
definePageMeta({ middleware: "invite" });

const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const { charger } = useUtilisateur();
const messageErreur = useErreurAuth();

useSeoMeta({ title: () => t("auth.seo.connexion"), robots: "noindex" });

const email = ref("");
const motDePasse = ref("");
const envoi = ref(false);
const erreur = ref<string | null>(null);

async function seConnecter() {
  envoi.value = true;
  erreur.value = null;
  try {
    const { error } = await useClientAuth().signIn.email({ email: email.value, password: motDePasse.value });
    if (error) {
      erreur.value = messageErreur(error);
      return;
    }
    await charger();
    await navigateTo(destinationApresConnexion(route.query), { replace: true });
  } catch {
    erreur.value = t("auth.erreurs.generique");
  } finally {
    envoi.value = false;
  }
}
</script>

<template>
  <CompteCadreAuth :titre="$t('auth.connexion.titre')" :texte="$t('auth.connexion.texte')" :erreur="erreur">
    <form class="flex flex-col gap-5" @submit.prevent="seConnecter">
      <UiChamp v-model="email" :libelle="$t('auth.champs.email')" type="email" autocomplete="email" />
      <UiChamp
        v-model="motDePasse"
        :libelle="$t('auth.champs.motDePasse')"
        type="password"
        autocomplete="current-password"
      />
      <UiButton type="submit" class="mt-2" :disabled="envoi">{{ $t("auth.connexion.bouton") }}</UiButton>
    </form>

    <template #pied>
      {{ $t("auth.connexion.pasDeCompte") }}
      <NuxtLink
        :to="{ path: localePath('/inscription'), query: route.query.redirect ? { redirect: route.query.redirect } : {} }"
        class="font-semibold text-terracotta-fonce underline-offset-2 hover:underline"
      >
        {{ $t("auth.connexion.lienInscription") }}
      </NuxtLink>
    </template>
  </CompteCadreAuth>
</template>
