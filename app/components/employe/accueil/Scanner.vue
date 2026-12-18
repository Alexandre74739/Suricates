<script setup lang="ts">
import { Camera, ImageUp, X } from "lucide-vue-next";

const emit = defineEmits<{ lu: [valeur: string] }>();

const { lireImage, lireVideo } = useLecteurQr();

const cameraPossible = ref(false);
const actif = ref(false);
const erreur = ref<string | null>(null);
const video = useTemplateRef<HTMLVideoElement>("video");
const fichier = useTemplateRef<HTMLInputElement>("fichier");
let flux: MediaStream | null = null;
let minuterie: ReturnType<typeof setTimeout> | undefined;

function lu(valeur: string) {
  arreter();
  erreur.value = null;
  emit("lu", valeur);
}

async function demarrer() {
  erreur.value = null;
  try {
    flux = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });
  } catch {
    erreur.value =
      "Caméra inaccessible. Autorisez-la dans le navigateur, ou prenez le QR code en photo.";
    return;
  }
  actif.value = true;
  await nextTick();
  if (!video.value) return arreter();
  video.value.srcObject = flux;
  await video.value.play();
  const scruter = async () => {
    if (!actif.value || !video.value) return;
    const valeur = await lireVideo(video.value);
    if (valeur) return lu(valeur);
    minuterie = setTimeout(scruter, 200);
  };
  scruter();
}

function arreter() {
  actif.value = false;
  clearTimeout(minuterie);
  flux?.getTracks().forEach((piste) => piste.stop());
  flux = null;
}

async function photoChoisie(evenement: Event) {
  const champ = evenement.target as HTMLInputElement;
  const image = champ.files?.[0];
  champ.value = "";
  if (!image) return;
  arreter();
  erreur.value = null;
  const valeur = await lireImage(image).catch(() => null);
  if (valeur) lu(valeur);
  else
    erreur.value =
      "Aucun QR code lisible sur la photo. Recommencez de plus près, bien à plat.";
}

onMounted(() => {
  cameraPossible.value = !!navigator.mediaDevices?.getUserMedia;
  if (cameraPossible.value) demarrer();
});
onDeactivated(arreter);
onBeforeUnmount(arreter);
</script>

<template>
  <div class="flex flex-col items-start gap-3">
    <template v-if="actif">
      <div
        class="relative w-full max-w-sm overflow-hidden rounded-xl bg-galerie"
      >
        <video
          ref="video"
          muted
          playsinline
          class="aspect-square w-full object-cover"
        />
        <div
          class="pointer-events-none absolute inset-[18%] rounded-xl ring-4 ring-white/80"
          aria-hidden="true"
        />
      </div>
      <p class="text-sm text-galerie/70">
        Placez le QR code du billet dans le cadre.
      </p>
    </template>

    <div class="flex flex-wrap gap-3">
      <UiButton v-if="actif" couleur="galerie" taille="xs" @click="arreter">
        <X aria-hidden="true" />
        Fermer la caméra
      </UiButton>
      <UiButton v-else-if="cameraPossible" couleur="acacia" @click="demarrer">
        <Camera aria-hidden="true" />
        Scanner un billet
      </UiButton>
      <UiButton
        :couleur="cameraPossible ? 'sable' : 'acacia'"
        :taille="actif ? 'xs' : 'sm'"
        @click="fichier?.click()"
      >
        <ImageUp aria-hidden="true" />
        {{
          cameraPossible
            ? "Ou prendre une photo"
            : "Prendre le QR code en photo"
        }}
      </UiButton>
    </div>
    <input
      ref="fichier"
      type="file"
      accept="image/*"
      capture="environment"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="photoChoisie"
    />
    <p v-if="erreur" role="alert" class="text-sm text-terracotta-fonce">
      {{ erreur }}
    </p>
  </div>
</template>
