<script setup lang="ts">
const links = [
  ['/', 'Lernpfad'],
  ['/notation', 'Notation'],
  ['/werkbank', 'Werkbank'],
  ['/labor', 'Labor'],
] as const
</script>

<template>
  <header class="top">
    <RouterLink to="/" class="brand">Würfel verstehen</RouterLink>
    <nav aria-label="Bereiche">
      <RouterLink v-for="[to, label] in links" :key="to" :to="to">{{ label }}</RouterLink>
    </nav>
  </header>
  <main>
    <RouterView :key="$route.path" />
  </main>
  <footer class="bottom">
    <a href="https://games.elmarhepp.de/">Alle Spiele</a>
    <a href="https://elmarhepp.de/impressum">Impressum</a>
    <a href="https://elmarhepp.de/datenschutz">Datenschutz</a>
  </footer>
</template>
