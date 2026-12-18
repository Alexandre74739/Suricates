<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "lucide-vue-next";

defineProps<{ titre: string; premier: boolean; dernier: boolean }>();
defineEmits<{ decaler: [sens: -1 | 1] }>();
</script>

<template>
  <div class="flex items-center justify-between gap-4">
    <UiIconButton
      :label="$t('billetterie.calendrier.precedent')"
      :disabled="premier"
      @click="$emit('decaler', -1)"
    >
      <ChevronLeft class="size-5" aria-hidden="true" />
    </UiIconButton>
    <p class="text-lg font-semibold capitalize" aria-live="polite">
      {{ titre }}
    </p>
    <UiIconButton
      :label="$t('billetterie.calendrier.suivant')"
      :disabled="dernier"
      @click="$emit('decaler', 1)"
    >
      <ChevronRight class="size-5" aria-hidden="true" />
    </UiIconButton>
  </div>
</template>
