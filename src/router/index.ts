import { createRouter, createWebHistory } from 'vue-router'

import { pinia } from '@/stores'
import { useSessionStore } from '@/stores/session'

import appRoutes from './app/dashboard'
import authRoutes from './guest/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: { name: 'login' },
    },
    ...authRoutes,
    ...appRoutes,
  ],
})

router.beforeEach((to) => {
  const sessionStore = useSessionStore(pinia)

  if (to.meta.requiresAuth && !sessionStore.isAuthenticated) {
    return { name: 'login' }
  }

  if (to.meta.guestOnly && sessionStore.isAuthenticated) {
    return { name: 'dashboard' }
  }

  return true
})

export default router