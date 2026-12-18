<script setup lang="ts">
const props = defineProps<{ dateVisite: string; aVenir: boolean }>();
const { locale, localeProperties } = useI18n();

const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(localeProperties.value.language ?? locale.value, {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${props.dateVisite}T00:00:00Z`));
</script>

<template>
  <div
    class="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl"
    :class="aVenir ? 'bg-acacia text-white' : 'bg-sable text-galerie/60'"
    aria-hidden="true"
  >
    <span class="text-2xl leading-none font-bold">
      {{ format({ day: "numeric" }) }}
    </span>
    <span class="mt-1 text-xs uppercase">{{ format({ month: "short" }) }}</span>
  </div>
</template>
