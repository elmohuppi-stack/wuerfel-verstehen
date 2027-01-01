import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import HomePage from './pages/HomePage.vue'
import LabPage from './pages/LabPage.vue'
import NotationPage from './pages/NotationPage.vue'
import PathPage from './pages/PathPage.vue'
import SolvePage from './pages/SolvePage.vue'
import StagePage from './pages/StagePage.vue'
import WorkbenchPage from './pages/WorkbenchPage.vue'
import './style.css'

// Alte Lesezeichen mit „#/…“ auf die neue Adresse umschreiben, bevor der Router startet.
if (location.hash.startsWith('#/')) history.replaceState(null, '', location.hash.slice(1))

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/loesen', component: SolvePage },
    { path: '/lernpfad', component: PathPage },
    { path: '/stufe/:id', component: StagePage },
    { path: '/notation', component: NotationPage },
    { path: '/werkbank', component: WorkbenchPage },
    { path: '/labor', component: LabPage },
    { path: '/:rest(.*)', redirect: '/' },
  ],
})

createApp(App).use(router).mount('#app')
