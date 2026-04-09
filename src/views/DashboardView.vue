<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { API_BASE_URL, authenticatedApiRequest } from '@/lib/api'
import { clearAuthSession, getStoredAuthUser, type AuthUser } from '@/lib/auth'

type UserResponse = {
  data?: AuthUser
  id?: number
  name?: string
  email?: string
  email_verified_at?: string | null
  is_active?: boolean
  is_admin?: boolean
  is_trashed?: boolean
  message?: string
}

const router = useRouter()
const user = ref<AuthUser | null>(getStoredAuthUser())
const errorMessage = ref('')
const successMessage = ref('')
const isLoading = ref(true)
const isLoggingOut = ref(false)

function normalizeUser(payload: UserResponse): AuthUser | null {
  if (payload.data) {
    return payload.data
  }

  if (typeof payload.id !== 'number' || typeof payload.name !== 'string' || typeof payload.email !== 'string') {
    return null
  }

  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
    email_verified_at: payload.email_verified_at ?? null,
    is_active: Boolean(payload.is_active),
    is_admin: Boolean(payload.is_admin),
    is_trashed: Boolean(payload.is_trashed),
  }
}

async function loadProfile() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const { response, payload } = await authenticatedApiRequest<UserResponse>('/user', {
      method: 'GET',
    })

    if (!response.ok) {
      clearAuthSession()
      await router.replace('/login')
      return
    }

    const normalizedUser = normalizeUser(payload)

    if (!normalizedUser) {
      errorMessage.value = 'Unable to load the authenticated user profile.'
      return
    }

    user.value = normalizedUser
  }
  catch {
    errorMessage.value = 'Unable to connect to the server. Check that the API is running and try again.'
  }
  finally {
    isLoading.value = false
  }
}

async function logout() {
  isLoggingOut.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await authenticatedApiRequest<{ message?: string }>('/logout', {
      method: 'POST',
    })

    clearAuthSession()
    successMessage.value = 'Logged out successfully.'
    await router.replace('/login')
  }
  catch {
    clearAuthSession()
    await router.replace('/login')
  }
  finally {
    isLoggingOut.value = false
  }
}

onMounted(async () => {
  await loadProfile()
})
</script>

<template>
  <main class="min-h-screen bg-muted/30 px-4 py-10">
    <div class="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p class="text-sm text-muted-foreground">
            Authenticated frontend shell connected to the Laravel API.
          </p>
        </div>

        <Button variant="outline" :disabled="isLoggingOut" @click="logout">
          {{ isLoggingOut ? 'Signing out...' : 'Sign out' }}
        </Button>
      </div>

      <Alert v-if="errorMessage" variant="destructive">
        <AlertTitle>Profile load failed</AlertTitle>
        <AlertDescription>{{ errorMessage }}</AlertDescription>
      </Alert>

      <Alert v-if="successMessage">
        <AlertTitle>Status</AlertTitle>
        <AlertDescription>{{ successMessage }}</AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Authenticated User</CardTitle>
          <CardDescription>
            This data comes from <code>/api/user</code> using the stored Sanctum bearer token.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div v-if="isLoading" class="text-sm text-muted-foreground">
            Loading authenticated user...
          </div>

          <div v-else-if="user" class="grid gap-4 sm:grid-cols-2">
            <div class="rounded-lg border bg-background p-4">
              <p class="text-xs uppercase tracking-wide text-muted-foreground">Name</p>
              <p class="mt-2 text-sm font-medium">{{ user.name }}</p>
            </div>

            <div class="rounded-lg border bg-background p-4">
              <p class="text-xs uppercase tracking-wide text-muted-foreground">Email</p>
              <p class="mt-2 text-sm font-medium">{{ user.email }}</p>
            </div>

            <div class="rounded-lg border bg-background p-4">
              <p class="text-xs uppercase tracking-wide text-muted-foreground">Verified At</p>
              <p class="mt-2 text-sm font-medium">{{ user.email_verified_at ?? 'Not verified' }}</p>
            </div>

            <div class="rounded-lg border bg-background p-4">
              <p class="text-xs uppercase tracking-wide text-muted-foreground">Account Status</p>
              <p class="mt-2 text-sm font-medium">
                {{ user.is_active ? 'Active' : 'Inactive' }}
                <span v-if="user.is_admin"> | Admin</span>
                <span v-if="user.is_trashed"> | Trashed</span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <p class="text-xs text-muted-foreground">
        API base URL: {{ API_BASE_URL }}
      </p>
    </div>
  </main>
</template>