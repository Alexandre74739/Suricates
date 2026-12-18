<script setup lang="ts">
defineProps<{
  libelle: string;
  type?: string;
  autocomplete?: string;
  aide?: string;
  minlength?: number;
  min?: string;
  max?: string;
  readonly?: boolean;
}>();

const valeur = defineModel<string>({ required: true });
const id = useId();
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-galerie">{{
      libelle
    }}</label>
    <input
      :id="id"
      v-model="valeur"
      :type="type ?? 'text'"
      :autocomplete="autocomplete"
      :minlength="minlength"
      :min="min"
      :max="max"
      :readonly="readonly"
      :aria-describedby="aide ? `${id}-aide` : undefined"
      required
      class="rounded-lg bg-white px-3.5 py-2.5 text-galerie ring-2 ring-sauge/60 transition-shadow outline-none focus:ring-acacia read-only:bg-sable read-only:text-galerie/70"
    />
    <p v-if="aide" :id="`${id}-aide`" class="text-sm text-galerie/70">
      {{ aide }}
    </p>
  </div>
</template>
