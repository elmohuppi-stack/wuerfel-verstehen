<script setup lang="ts">
import { computed } from 'vue'
import { FACES, colorAt, geometry, type Cube } from '../../engine'
import { COLOR_NAMES, STICKER_COLORS } from '../../view/colors'

const props = defineProps<{
  cube: Cube
  highlight?: ReadonlySet<number> | null
  selected?: number | null
}>()
const emit = defineEmits<{ pick: [slot: number] }>()

const faces = computed(() => {
  const { grid, pieceOfSlot, size } = geometry(props.cube.size)
  return FACES.map((face) => ({
    face,
    size,
    cells: grid[face].flat().map((slot) => {
      const piece = pieceOfSlot[slot]!
      const color = colorAt(props.cube, slot)
      return {
        slot,
        color: STICKER_COLORS[color],
        label: COLOR_NAMES[color],
        dim: !!props.highlight && !props.highlight.has(piece),
        selected: piece === props.selected,
      }
    }),
  }))
})
</script>

<template>
  <div class="net" role="img" aria-label="Würfelnetz mit allen sechs Seiten">
    <div
      v-for="f in faces"
      :key="f.face"
      :class="['net-face', f.face]"
      :style="{ gridTemplateColumns: `repeat(${f.size}, 1fr)` }"
    >
      <span
        v-for="c in f.cells"
        :key="c.slot"
        :class="{ dim: c.dim, selected: c.selected }"
        :style="{ background: c.color }"
        :title="`${f.face}: ${c.label}`"
        @click="emit('pick', c.slot)"
      />
    </div>
  </div>
</template>
