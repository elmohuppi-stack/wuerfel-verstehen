import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HomePage from './pages/HomePage.vue'
import LabPage from './pages/LabPage.vue'
import NotationPage from './pages/NotationPage.vue'
import PathPage from './pages/PathPage.vue'
import SolvePage from './pages/SolvePage.vue'
import StagePage from './pages/StagePage.vue'
import WorkbenchPage from './pages/WorkbenchPage.vue'
import './style.css'

const router = createRouter({
  history: createWebHashHistory(),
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
