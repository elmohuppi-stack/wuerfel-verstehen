<script setup lang="ts">
/** Eine Seite des 5×5: Welche Art Teil liegt wo? */
const KINDS = {
  corner: ['Ecke', '#6b7280'],
  midge: ['Mittelkante', '#0e7490'],
  wing: ['Flügel', '#7c3aed'],
  x: ['X-Zentrum', '#be185d'],
  plus: ['Plus-Zentrum', '#c2410c'],
  fixed: ['festes Zentrum', '#374151'],
} as const

const cells = Array.from({ length: 25 }, (_, n) => {
  const [row, col] = [Math.floor(n / 5), n % 5]
  const outer = [row, col].filter((v) => v === 0 || v === 4).length
  const middle = [row, col].filter((v) => v === 2).length
  if (outer === 2) return 'corner'
  if (outer === 1) return middle ? 'midge' : 'wing'
  if (middle === 2) return 'fixed'
  return middle ? 'plus' : 'x'
})
</script>

<template>
  <figure class="diagram">
    <div class="pieces" aria-hidden="true">
      <span v-for="(kind, i) in cells" :key="i" :style="{ background: KINDS[kind][1] }" />
    </div>
    <figcaption>
      <span v-for="[name, color] in Object.values(KINDS)" :key="name"><i :style="{ background: color }" />{{ name }}</span>
    </figcaption>
  </figure>
</template>
