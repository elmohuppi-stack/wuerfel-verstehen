<script setup lang="ts">
/** Durchsichtiger Würfel mit den Plätzen eines Werkzeugs und den Wegen dazwischen. */
import { computed } from 'vue'
import { pieceAt } from '../lessons/check'
import { PLACE_NAMES } from '../lessons/guide'

const props = defineProps<{ places: string[]; cycle: boolean }>()

type Point = [number, number]
/** Koordinaten von -1 bis 1: x rechts, y oben, z vorne. */
const project = (x: number, y: number, z: number): Point => [32 + 13.5 * (x - z), 32 + 7.25 * (x + z) - 14.5 * y]
const line = (a: Point, b: Point) => `M${a.join(' ')}L${b.join(' ')}`

const T = [-1, -1 / 3, 1 / 3, 1]
const grid = T.flatMap((t) => [
  line(project(t, 1, -1), project(t, 1, 1)),
  line(project(-1, 1, t), project(1, 1, t)),
  line(project(t, -1, 1), project(t, 1, 1)),
  line(project(-1, t, 1), project(1, t, 1)),
  line(project(1, -1, t), project(1, 1, t)),
  line(project(1, t, -1), project(1, t, 1)),
]).join('')

const spots = computed(() =>
  props.places.map((name, i) => {
    const [x, y, z] = pieceAt(3, name).position.map((v) => v / 2) as [number, number, number]
    const [px, py] = project(x, y, z)
    // Hinten unten ist von vorne nicht zu sehen.
    return { name, number: i + 1, x: px, y: py, hidden: x !== 1 && y !== 1 && z !== 1 }
  }),
)

const arrows = computed(() => {
  if (!props.cycle) return []
  return spots.value.map((from, i) => {
    const to = spots.value[(i + 1) % spots.value.length]!
    const [dx, dy] = [to.x - from.x, to.y - from.y]
    const length = Math.hypot(dx, dy)
    const [ux, uy] = [dx / length, dy / length]
    // Leicht gebogen, von Rand zu Rand der Kreise.
    const bend: Point = [(from.x + to.x) / 2 + uy * 7, (from.y + to.y) / 2 - ux * 7]
    return `M${from.x + ux * 6} ${from.y + uy * 6}Q${bend.join(' ')} ${to.x - ux * 7} ${to.y - uy * 7}`
  })
})
</script>

<template>
  <figure class="diagram">
    <svg viewBox="-4 -4 72 72" role="img" :aria-label="places.map((p, i) => `${i + 1}: ${PLACE_NAMES[p]}`).join(', ')">
      <defs>
        <marker id="tip" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10Z" class="arrow-tip" />
        </marker>
      </defs>
      <path :d="grid" class="grid" />
      <path v-for="a in arrows" :key="a" :d="a" class="arrow" marker-end="url(#tip)" />
      <g v-for="s in spots" :key="s.name">
        <circle :cx="s.x" :cy="s.y" r="5.5" :class="[`fill-${s.number}`, { hidden: s.hidden }]" />
        <text :x="s.x" :y="s.y + 2.4">{{ s.number }}</text>
      </g>
    </svg>
    <figcaption class="muted">{{ cycle ? 'Im Kreis' : 'Nur diese zwei' }}</figcaption>
  </figure>
</template>
