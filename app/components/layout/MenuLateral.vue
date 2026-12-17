<script setup lang="ts">
import { Globe, Ticket, X } from "lucide-vue-next";
import { AnimatePresence, motion } from "motion-v";
import { fondu, apparaitreEnCascade, glisserDepuisDroite } from "~/animations/apparitionCote";

const ouvert = defineModel<boolean>({ required: true });
const { liens } = useNavigation();
const route = useRoute();
const localePath = useLocalePath();
// Sur mobile, installation et changement de langue ne sont plus dans l'en-tête : ils sont ici.
const { locale } = useI18n();
const switchLocalePath = useSwitchLocalePath();
const autreLangue = computed(() => (locale.value === "fr" ? "en" : "fr"));
const dialogue = ref<HTMLDialogElement>();

watch(ouvert, (valeur) => valeur && dialogue.value?.showModal(), {
  flush: "post",
});
watch(
  () => route.path,
  () => (ouvert.value = false),
);
</script>

<template>
  <dialog
    id="menu-lateral"
    ref="dialogue"
    class="m-0 size-full max-h-none max-w-none bg-transparent backdrop:bg-transparent"
    @cancel.prevent="ouvert = false"
    @close="ouvert = false"
  >
    <AnimatePresence :on-exit-complete="() => dialogue?.close()">
      <motion.div
        v-if="ouvert"
        key="fond"
        v-bind="fondu"
        class="fixed inset-0 bg-galerie/40 backdrop-blur-sm"
        @click="ouvert = false"
      />
      <motion.nav
        v-if="ouvert"
        key="panneau"
        v-bind="glisserDepuisDroite"
        :aria-label="$t('nav.principale')"
        class="fixed inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col overflow-y-auto rounded-l-2xl bg-white p-5 shadow-2xl sm:p-6"
      >
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-galerie/60">{{ $t("menu.titre") }}</span>
          <div class="ml-auto flex items-center sm:hidden">
            <LayoutBoutonInstaller />
            <UiIconButton
              :label="`${autreLangue.toUpperCase()} – ${$t('header.changerLangue')}`"
              :lang="autreLangue"
              :to="switchLocalePath(autreLangue)"
            >
              <Globe class="size-5" aria-hidden="true" />
              {{ autreLangue.toUpperCase() }}
            </UiIconButton>
          </div>
          <button
            type="button"
            autofocus
            class="rounded-lg p-2 text-terracotta-fonce transition-colors hover:bg-terracotta-pale"
            :aria-label="$t('menu.fermer')"
            @click="ouvert = false"
          >
            <X class="size-7" aria-hidden="true" />
          </button>
        </div>

        <ul class="mt-4 flex flex-col gap-1 sm:mt-6">
          <motion.li
            v-for="(lien, i) in liens"
            :key="lien.to"
            v-bind="apparaitreEnCascade(i)"
          >
            <NuxtLink
              :to="lien.to"
              class="block rounded-lg px-3 py-3 text-lg font-semibold tracking-tight transition-colors sm:text-xl"
              :class="
                lien.actif
                  ? 'bg-terracotta-pale text-galerie'
                  : 'text-terracotta-fonce hover:bg-acacia-pale hover:text-acacia'
              "
              :aria-current="lien.actif ? 'page' : undefined"
            >
              {{ lien.label }}
            </NuxtLink>
          </motion.li>
        </ul>

        <motion.div
          v-bind="apparaitreEnCascade(liens.length)"
          class="mt-auto pt-6"
        >
          <!-- Le compte est accessible par la pastille de l'en-tête : seul reste l'appel à l'action (terracotta). -->
          <UiButton :to="localePath('/billetterie')" class="w-full">
            <Ticket aria-hidden="true" />
            {{ $t("menu.reserver") }}
          </UiButton>
        </motion.div>
      </motion.nav>
    </AnimatePresence>
  </dialog>
</template>
