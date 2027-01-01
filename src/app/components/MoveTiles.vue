<script setup lang="ts">
/** Züge als farbige Kacheln, jede in der Farbe ihrer Seite. Kommutatoren in vier Päckchen. */
import { computed } from 'vue'
import { formatMove, invertMoves, parseMoves } from '../../engine'
import { STICKER_COLORS } from '../../view/colors'

const props = defineProps<{ moves: string }>()

const groups = computed(() => {
  // [A, B] mit höchstens einer inneren Klammer in B.
  const parts = /^\[([^[\],]+), (.+)\]$/.exec(props.moves)
  const parse = (text: string) => parseMoves(5, text)
  if (!parts) return [{ label: '', moves: parse(props.moves).map(formatMove) }]
  const a = parse(parts[1]!)
  const b = parse(parts[2]!)
  return [
    { label: 'A', moves: a },
    { label: 'B', moves: b },
    { label: 'A zurück', moves: invertMoves(a) },
    { label: 'B zurück', moves: invertMoves(b) },
  ].map((g) => ({ label: g.label, moves: g.moves.map(formatMove) }))
})

function style(move: string) {
  const face = /[RLUDFB]/.exec(move)?.[0] as keyof typeof STICKER_COLORS | undefined
  const color = face ? STICKER_COLORS[face] : '#9ca3af'
  const dark = face === 'U' || face === 'D' || face === 'L' || !face
  return { background: color, color: dark ? '#17191c' : '#fff' }
}
</script>

<template>
  <div class="tiles">
    <div v-for="(g, i) in groups" :key="i" class="tile-group">
      <div class="tile-row">
        <span v-for="(m, k) in g.moves" :key="k" class="tile" :style="style(m)">{{ m }}</span>
      </div>
      <small v-if="g.label" class="muted">{{ g.label }}</small>
    </div>
  </div>
</template>
