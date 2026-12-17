<script setup lang="ts">
import { AGE_MINIMUM_COMPTE, estMajeur, naissanceMaximum } from "#shared/droits";

definePageMeta({ middleware: "invite" });

const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const { charger } = useUtilisateur();
const messageErreur = useErreurAuth();

useSeoMeta({ title: () => t("auth.seo.inscription"), robots: "noindex" });

const prenom = ref("");
const nom = ref("");
const dateNaissance = ref("");
const email = ref("");
const motDePasse = ref("");
const envoi = ref(false);
const erreur = ref<string | null>(null);
const emailAVerifier = ref<string | null>(null);

async function creerCompte() {
  erreur.value = null;
  // Premier filtre pour un message immédiat ; le relais /api/auth refait le contrôle côté serveur.
  if (!estMajeur(dateNaissance.value)) {
    erreur.value = messageErreur({ code: "AGE_MINIMUM" });
    return;
  }
  envoi.value = true;
  try {
    // dateNaissance n'est pas un champ de Neon Auth : le relais la vérifie puis la retire.
    const inscription = {
      email: email.value,
      password: motDePasse.value,
      name: `${prenom.value.trim()} ${nom.value.trim()}`,
      dateNaissance: dateNaissance.value,
    };
    const { data, error } = await useClientAuth().signUp.email(inscription);
    if (error) {
      erreur.value = messageErreur(error);
      return;
    }
    // Pas de session tout de suite : Neon Auth demande de confirmer l'adresse d'abord.
    if (!data?.token) {
      emailAVerifier.value = email.value;
      return;
    }
    // Neon Auth ne garde qu'un nom complet : on enregistre prénom et nom séparément chez nous.
    await $fetch("/api/moi", { method: "PATCH", body: { prenom: prenom.value, nom: nom.value } });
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
  <CompteCadreAuth :titre="$t('auth.inscription.titre')" :texte="$t('auth.inscription.texte')" :erreur="erreur">
    <p v-if="emailAVerifier" role="status" class="rounded-lg bg-acacia-pale px-4 py-3 text-acacia">
      {{ $t("auth.inscription.verifierEmail", { email: emailAVerifier }) }}
    </p>

    <form v-else class="flex flex-col gap-5" @submit.prevent="creerCompte">
      <div class="grid gap-5 sm:grid-cols-2">
        <UiChamp v-model="prenom" :libelle="$t('auth.champs.prenom')" autocomplete="given-name" />
        <UiChamp v-model="nom" :libelle="$t('auth.champs.nom')" autocomplete="family-name" />
      </div>
      <UiChamp
        v-model="dateNaissance"
        :libelle="$t('auth.champs.dateNaissance')"
        type="date"
        autocomplete="bday"
        min="1900-01-01"
        :max="naissanceMaximum()"
        :aide="$t('auth.champs.aideDateNaissance', { age: AGE_MINIMUM_COMPTE })"
      />
      <UiChamp v-model="email" :libelle="$t('auth.champs.email')" type="email" autocomplete="email" />
      <UiChamp
        v-model="motDePasse"
        :libelle="$t('auth.champs.motDePasse')"
        type="password"
        autocomplete="new-password"
        :minlength="8"
        :aide="$t('auth.champs.aideMotDePasse')"
      />
      <UiButton type="submit" class="mt-2" :disabled="envoi">{{ $t("auth.inscription.bouton") }}</UiButton>
    </form>

    <template #pied>
      {{ $t("auth.inscription.dejaUnCompte") }}
      <NuxtLink
        :to="{ path: localePath('/connexion'), query: route.query.redirect ? { redirect: route.query.redirect } : {} }"
        class="font-semibold text-terracotta-fonce underline-offset-2 hover:underline"
      >
        {{ $t("auth.inscription.lienConnexion") }}
      </NuxtLink>
    </template>
  </CompteCadreAuth>
</template>
