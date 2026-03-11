// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import DpReports from '@/views/dpreport.vue'
import Profile   from '@/components/nav/profile.vue'

// Lazy-load any future pages easily:
// const SomePage = () => import('@/views/SomePage.vue')

const routes = [
  {
    path: '/',
    name: 'home',
    // redirect to reports as default, or create a HomeView
    redirect: '/Dp-Reports',
  },
  {
    path: '/Dp-Reports',
    name: 'dpreports',
    component: DpReports,
    meta: { title: 'DP Reports' }
  },
  {
    path: '/profile',
    name: 'profile',
    component: Profile,
    meta: { title: 'My Profile' }
  },
  // ── Add new pages here ──────────────────────────────────
  // {
  //   path: '/analytics',
  //   name: 'analytics',
  //   component: () => import('@/views/AnalyticsView.vue'),
  //   meta: { title: 'Analytics' }
  // },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, behavior: 'smooth' }
  }
})

// Update document title from meta
router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = `${to.meta.title} — Integrated`
  }
})

export default router
