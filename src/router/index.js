import { createRouter, createWebHistory } from 'vue-router'
import PeriodViewBetter from '@/pages/PeriodViewBetter.vue'
import CatalogViewP from '@/pages/CatalogViewP.vue'
const homeTitle='AGAVE 2.0'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'period-view-p',
      component: PeriodViewBetter,
      meta: {
      title: 'Периоды и начисления'
      }
    },
    {
      path: '/catalog',
      name: 'catalog-view-p',
      component: CatalogViewP,
      meta: {
      title: 'Справочник'
      }
    },
      {
    path: '/:pathMatch(.*)*',
    redirect: '/'
      }
  ],
})

router.beforeEach((to, from, next) => {
  const defaultTitle = 'Моё приложение'
  document.title = to.meta.title +' - ' + homeTitle || defaultTitle
  next()
})

export default router
