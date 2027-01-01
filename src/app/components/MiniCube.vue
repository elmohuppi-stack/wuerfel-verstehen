<script setup lang="ts">
/**
 * Kleines Würfelbild, das den Fortschritt zeigt: 0 verwürfelt, 1 Ecken am Platz,
 * 2 Ecken fertig, 3 Kanten am Platz, 4 gelöst.
 */
import { computed } from 'vue'
import { STICKER_COLORS } from '../../view/colors'

const props = defineProps<{ picture: 0 | 1 | 2 | 3 | 4 }>()

type Point = [number, number]
// Sichtbare Seiten: Ecke, erste Kante, zweite Kante.
const SIDES: { origin: Point; a: Point; b: Point; face: 'U' | 'F' | 'R' }[] = [
  { origin: [32, 3], a: [27, 14.5], b: [-27, 14.5], face: 'U' },
  { origin: [5, 17.5], a: [27, 14.5], b: [0, 29], face: 'F' },
  { origin: [32, 32], a: [27, -14.5], b: [0, 29], face: 'R' },
]
const ORDER = ['U', 'F', 'R'] as const
const MIXED = ['D', 'L', 'R', 'B', 'U', 'F', 'D', 'B', 'L'] as const

const stickers = computed(() =>
  SIDES.flatMap(({ origin, a, b, face }, side) =>
    Array.from({ length: 9 }, (_, n) => {
      const [i, j] = [n % 3, Math.floor(n / 3)]
      const corner = i !== 1 && j !== 1
      const center = i === 1 && j === 1
      const own = STICKER_COLORS[face]
      const other = STICKER_COLORS[ORDER[(side + 1) % 3]!]
      const grey = '#6b7280'
      let color: string
      if (props.picture === 0) color = STICKER_COLORS[MIXED[(n * 2 + side * 4) % 9]!]
      else if (center) color = own
      else if (corner) color = props.picture === 1 ? other : own
      else color = props.picture < 3 ? grey : props.picture === 3 ? other : own

      const points = [[0.09, 0.09], [0.91, 0.09], [0.91, 0.91], [0.09, 0.91]]
        .map(([u, v]) => {
          const [x, y] = [(i + u!) / 3, (j + v!) / 3]
          return `${origin[0] + a[0] * x + b[0] * y},${origin[1] + a[1] * x + b[1] * y}`
        })
        .join(' ')
      return { key: `${face}${n}`, color, points }
    }),
  ),
)
</script>

<template>
  <svg class="mini-cube" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 3 59 17.5V46.5L32 61 5 46.5V17.5Z" fill="#15161a" stroke="#15161a" stroke-width="4" stroke-linejoin="round" />
    <polygon v-for="s in stickers" :key="s.key" :points="s.points" :fill="s.color" />
  </svg>
</template>
