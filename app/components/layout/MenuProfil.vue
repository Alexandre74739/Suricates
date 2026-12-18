<script setup lang="ts">
import { House, LogOut, Settings, Ticket, UserRound } from "lucide-vue-next";

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const { utilisateur, espace, deconnecter } = useUtilisateur();

const libelle = computed(() =>
  utilisateur.value
    ? `${t("header.compte")} (${[utilisateur.value.prenom, utilisateur.value.nom].filter(Boolean).join(" ")})`
    : t("header.compte"),
);

const liens = computed(() =>
  utilisateur.value?.role === "CLIENT"
    ? [
        { to: "/compte", cle: "header.compte", icone: House },
        { to: "/compte/billetterie", cle: "compte.nav.billets", icone: Ticket },
        {
          to: "/compte/informations",
          cle: "compte.nav.infos",
          icone: UserRound,
        },
        {
          to: "/compte/parametres",
          cle: "compte.nav.parametres",
          icone: Settings,
        },
      ]
    : [{ to: espace.value, cle: "header.compte", icone: House }],
);
const estActif = (to: string) => route.fullPath === localePath(to);

const ouvert = ref(false);
const menu = useTemplateRef<HTMLElement>("menu");

function fermerSiDehors(event: Event) {
  if (!menu.value?.contains(event.target as Node)) ouvert.value = false;
}
watch(ouvert, (oui) => {
  if (oui) document.addEventListener("pointerdown", fermerSiDehors);
  else document.removeEventListener("pointerdown", fermerSiDehors);
});
watch(
  () => route.fullPath,
  () => (ouvert.value = false),
);
onBeforeUnmount(() =>
  document.removeEventListener("pointerdown", fermerSiDehors),
);

async function seDeconnecter() {
  ouvert.value = false;
  await deconnecter();
  await navigateTo(localePath("/"));
}
</script>

<template>
  <div
    v-if="utilisateur"
    ref="menu"
    class="relative"
    @keydown.esc="ouvert = false"
  >
    <UiIconButton
      :label="libelle"
      :aria-expanded="ouvert"
      aria-controls="menu-profil"
      @click="ouvert = !ouvert"
    >
      <LayoutAvatarCompte />
    </UiIconButton>

    <ul
      v-show="ouvert"
      id="menu-profil"
      class="absolute top-full right-0 z-30 mt-3 w-60 rounded-2xl bg-white p-2 shadow-xl shadow-galerie/15"
    >
      <li v-for="lien in liens" :key="lien.to">
        <NuxtLink
          :to="localePath(lien.to)"
          class="flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold tracking-tight transition-colors"
          :class="
            estActif(lien.to)
              ? 'bg-terracotta-pale text-galerie'
              : 'text-terracotta-fonce hover:bg-acacia-pale hover:text-acacia focus-visible:bg-acacia-pale focus-visible:text-acacia'
          "
          :aria-current="estActif(lien.to) ? 'page' : undefined"
        >
          <component :is="lien.icone" class="size-5" aria-hidden="true" />
          {{ $t(lien.cle) }}
        </NuxtLink>
      </li>
      <li class="mt-2 border-t border-galerie/10 pt-2">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 font-semibold tracking-tight text-terracotta-fonce transition-colors hover:bg-acacia-pale hover:text-acacia focus-visible:bg-acacia-pale focus-visible:text-acacia"
          @click="seDeconnecter"
        >
          <LogOut class="size-5" aria-hidden="true" />
          {{ $t("auth.deconnexion") }}
        </button>
      </li>
    </ul>
  </div>

  <UiIconButton v-else :to="localePath(espace)" :label="libelle">
    <LayoutAvatarCompte />
  </UiIconButton>
</template>
