import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/pages/HomePage.vue'),
      meta: { layout: false }
    },
    {
      path: '/simular',
      component: () => import('@/pages/SimulatorPage.vue')
    },
    {
      path: '/temporada',
      component: () => import('@/pages/SeasonPage.vue')
    }
  ]
})

export { router }
