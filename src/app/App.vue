<script setup lang="ts">
import { setTheme, theme, type Theme } from './theme'

const links = [
  ['/', 'Start'],
  ['/loesen', 'Lösen'],
  ['/lernpfad', 'Lernpfad'],
  ['/notation', 'Notation'],
  ['/werkbank', 'Werkbank'],
  ['/labor', 'Labor'],
] as const

const themes: [Theme, string][] = [
  ['system', 'System'],
  ['light', 'Hell'],
  ['dark', 'Dunkel'],
]
</script>

<template>
  <header class="top">
    <RouterLink to="/" class="brand">Würfel verstehen</RouterLink>
    <nav aria-label="Bereiche">
      <RouterLink v-for="[to, label] in links" :key="to" :to="to">{{ label }}</RouterLink>
    </nav>
    <div class="theme" role="group" aria-label="Darstellung">
      <button
        v-for="[value, label] in themes"
        :key="value"
        type="button"
        :aria-pressed="theme === value"
        @click="setTheme(value)"
      >
        {{ label }}
      </button>
    </div>
  </header>
  <main>
    <RouterView :key="$route.path" />
  </main>
  <footer class="bottom">
    <a href="https://elmarhepp.de/">← elmarhepp.de</a>
    <a href="https://elmarhepp.de/impressum">Impressum</a>
    <a href="https://elmarhepp.de/datenschutz">Datenschutz</a>
  </footer>
</template>
