<script setup lang="ts">
withDefaults(
  defineProps<{
    libelle: string;
    type?: string;
    autocomplete?: string;
    aide?: string;
    minlength?: number;
    maxlength?: number;
    min?: string;
    max?: string;
    readonly?: boolean;
    facultatif?: boolean;
    placeholder?: string;
    lignes?: number;
    options?: { valeur: string; libelle: string }[];
  }>(),
  { type: "text", lignes: 3 },
);

const valeur = defineModel<string>({ required: true });
const id = useId();

const classes =
  "rounded-lg bg-white px-3.5 py-2.5 text-galerie ring-2 ring-sauge/60 transition-shadow outline-none placeholder:text-galerie/50 focus:ring-acacia read-only:bg-sable read-only:text-galerie/70";
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-galerie"
      >{{ libelle }}
      <span v-if="facultatif" class="font-normal text-galerie/70"
        >(facultatif)</span
      ></label
    >
    <select
      v-if="options"
      :id="id"
      v-model="valeur"
      :aria-describedby="aide ? `${id}-aide` : undefined"
      :required="!facultatif"
      :class="classes"
    >
      <option
        v-for="option in options"
        :key="option.valeur"
        :value="option.valeur"
      >
        {{ option.libelle }}
      </option>
    </select>
    <textarea
      v-else-if="type === 'textarea'"
      :id="id"
      v-model="valeur"
      :rows="lignes"
      :minlength="minlength"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :readonly="readonly"
      :aria-describedby="aide ? `${id}-aide` : undefined"
      :required="!facultatif"
      :class="classes"
    />
    <input
      v-else
      :id="id"
      v-model="valeur"
      :type="type"
      :autocomplete="autocomplete"
      :minlength="minlength"
      :maxlength="maxlength"
      :min="min"
      :max="max"
      :placeholder="placeholder"
      :readonly="readonly"
      :aria-describedby="aide ? `${id}-aide` : undefined"
      :required="!facultatif"
      :class="classes"
    />
    <p v-if="aide" :id="`${id}-aide`" class="text-sm text-galerie/70">
      {{ aide }}
    </p>
  </div>
</template>
