<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppLayout from '@/layouts/AppLayout.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { API_BASE_URL, isApiError } from '@/services/http'
import SessionService from '@/services/session/SessionService'
import UserService from '@/services/user/UserService'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const sessionStore = useSessionStore()
const { user } = storeToRefs(sessionStore)

const errorMessage = ref('')
const isLoading = ref(true)
const isLoggingOut = ref(false)

async function loadProfile() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const profile = await UserService.me()
    sessionStore.setUser(profile)
  }
  catch (error) {
    if (isApiError(error) && error.status === 401) {
      await router.replace({ name: 'login' })
      return
    }

    errorMessage.value = 'Unable to load the authenticated user profile.'
  }
  finally {
    isLoading.value = false
  }
}

async function logout() {
  isLoggingOut.value = true
  errorMessage.value = ''

  try {
    await SessionService.logout()
  }
  catch {
  }
  finally {
    sessionStore.clearSession()
    isLoggingOut.value = false
    await router.replace({ name: 'login' })
  }
}

onMounted(async () => {
  await loadProfile()
})
</script>

<template>
  <AppLayout
    title="Dashboard"
    description="Authenticated frontend shell connected to the Laravel API."
  >
    <template #actions>
      <Button variant="outline" :disabled="isLoggingOut" @click="logout">
        {{ isLoggingOut ? 'Signing out...' : 'Sign out' }}
      </Button>
    </template>

    <Alert v-if="errorMessage" variant="destructive">
      <AlertTitle>Profile load failed</AlertTitle>
      <AlertDescription>{{ errorMessage }}</AlertDescription>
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
  </AppLayout>
</template>