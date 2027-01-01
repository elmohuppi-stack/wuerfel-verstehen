<script setup lang="ts">
/** Eine Kette von Plätzen, die sich zum Anfang schließt. */
defineProps<{ labels: string[] }>()
</script>

<template>
  <div class="chain">
    <template v-for="label in labels" :key="label">
      <span class="link">{{ label }}</span>
      <span aria-hidden="true">→</span>
    </template>
    <span class="muted">↺</span>
  </div>
</template>
