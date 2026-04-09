import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const AUTH_TOKEN_KEY = 'auth_token'
const AUTH_USER_KEY = 'auth_user'

export type AuthUser = {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  is_active: boolean
  is_admin: boolean
  is_trashed: boolean
}

function hasWindow() {
  return typeof window !== 'undefined'
}

function readStoredToken() {
  if (!hasWindow()) {
    return null
  }

  return window.localStorage.getItem(AUTH_TOKEN_KEY)
}

function readStoredUser(): AuthUser | null {
  if (!hasWindow()) {
    return null
  }

  const rawUser = window.localStorage.getItem(AUTH_USER_KEY)

  if (!rawUser) {
    return null
  }

  try {
    return JSON.parse(rawUser) as AuthUser
  }
  catch {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    window.localStorage.removeItem(AUTH_USER_KEY)
    return null
  }
}

function syncStorage(token: string | null, user: AuthUser | null) {
  if (!hasWindow()) {
    return
  }

  if (token) {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token)
  }
  else {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
  }

  if (user) {
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  }
  else {
    window.localStorage.removeItem(AUTH_USER_KEY)
  }
}

export const useSessionStore = defineStore('session', () => {
  const bearerToken = ref<string | null>(readStoredToken())
  const user = ref<AuthUser | null>(readStoredUser())

  const isAuthenticated = computed(() => Boolean(bearerToken.value))
  const isAdmin = computed(() => Boolean(user.value?.is_admin))

  function setSession(token: string, nextUser: AuthUser) {
    bearerToken.value = token
    user.value = nextUser
    syncStorage(token, nextUser)
  }

  function setUser(nextUser: AuthUser | null) {
    user.value = nextUser
    syncStorage(bearerToken.value, nextUser)
  }

  function clearSession() {
    bearerToken.value = null
    user.value = null
    syncStorage(null, null)
  }

  return {
    bearerToken,
    isAuthenticated,
    isAdmin,
    user,
    setSession,
    setUser,
    clearSession,
  }
})