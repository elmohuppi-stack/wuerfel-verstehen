<script setup lang="ts">
/** Züge per Knopf, Tastatur oder Notation eingeben. */
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { parseMoves, type CubeSize, type Move } from '../../engine'

const props = defineProps<{ size: CubeSize; undoable?: boolean }>()
const emit = defineEmits<{ moves: [moves: Move[]]; undo: [] }>()

const text = ref('')
const error = ref('')

const names = computed(() => {
  const list = ['R', 'L', 'U', 'D', 'F', 'B']
  if (props.size % 2 === 1) list.push('M')
  if (props.size >= 4) list.push('2R', '2L', '2U', '2D', '2F')
  if (props.size === 5) list.push('3R', '3U')
  return list
})

function send(source: string): boolean {
  try {
    const moves = parseMoves(props.size, source)
    error.value = ''
    if (moves.length) emit('moves', moves)
    return true
  } catch (e) {
    error.value = (e as Error).message
    return false
  }
}

function submit() {
  if (send(text.value)) text.value = ''
}

function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (target.closest('input, textarea, select') || event.metaKey || event.ctrlKey || event.altKey) return
  const letter = event.key.toUpperCase()
  if (!'RLUDFB'.includes(letter) || letter.length !== 1) return
  send(event.shiftKey ? `${letter}'` : letter)
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="movepad">
    <div class="movepad-keys">
      <template v-for="name in names" :key="name">
        <button type="button" class="key" @click="send(name)">{{ name }}</button>
        <button type="button" class="key" @click="send(name + `'`)">{{ name }}'</button>
        <button type="button" class="key" @click="send(name + '2')">{{ name }}2</button>
      </template>
    </div>
    <form class="row" @submit.prevent="submit">
      <input v-model="text" class="mono grow" aria-label="Zugfolge eingeben" placeholder="z. B. [F: [R U R', D]]" spellcheck="false" />
      <button type="submit" class="primary">Ausführen</button>
      <button v-if="undoable !== false" type="button" @click="emit('undo')">Rückgängig</button>
    </form>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p class="muted">Tastatur: R L U D F B, mit Umschalttaste rückwärts.</p>
  </div>
</template>
