<script setup lang="ts">
/** Eine zuklappbare Erklärung. Wer sie zuklappt, behält sie zu. */
import { ref } from 'vue'

const props = defineProps<{ id: string; title: string }>()
const key = `wuerfel-verstehen.explain.${props.id}`

function stored(): boolean {
  try {
    return localStorage.getItem(key) !== 'closed'
  } catch {
    return true
  }
}
const open = ref(stored())

function toggle(event: Event) {
  open.value = (event.target as HTMLDetailsElement).open
  try {
    localStorage.setItem(key, open.value ? 'open' : 'closed')
  } catch {
    // Ohne Speicher gilt die Wahl nur bis zum Neuladen.
  }
}
</script>

<template>
  <details class="card rules" :open="open" @toggle="toggle">
    <summary><h1>{{ title }}</h1><span class="toggle" /></summary>
    <div class="stack"><slot /></div>
  </details>
</template>
