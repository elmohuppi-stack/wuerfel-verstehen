<script setup lang="ts">
import type { CubeSize } from '../../engine'

withDefaults(defineProps<{ modelValue: CubeSize; sizes?: CubeSize[] }>(), {
  sizes: () => [2, 3, 4, 5],
})
const emit = defineEmits<{ 'update:modelValue': [size: CubeSize] }>()
</script>

<template>
  <div class="row" role="group" aria-label="Würfelgröße">
    <button
      v-for="s in sizes"
      :key="s"
      type="button"
      :class="{ active: s === modelValue }"
      :aria-pressed="s === modelValue"
      @click="emit('update:modelValue', s)"
    >
      {{ s }}×{{ s }}
    </button>
  </div>
</template>
