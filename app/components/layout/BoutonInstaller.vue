<script setup lang="ts">
import { Grid2x2Plus } from "lucide-vue-next";

const { boutonVisible, lancerInstallation } = useInstallation();

const monte = ref(false);
onMounted(() => (monte.value = true));
</script>

<template>
  <UiIconButton
    v-if="monte && boutonVisible"
    :label="$t('header.installer')"
    @click="lancerInstallation"
  >
    <Grid2x2Plus class="size-5" aria-hidden="true" />
  </UiIconButton>
</template>
