<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import AuthCardShell from '@/components/auth/AuthCardShell.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { API_BASE_URL, apiRequest } from '@/lib/api'
import { clearAuthSession, persistAuthSession, type AuthUser } from '@/lib/auth'

type LoginForm = {
  email: string
  password: string
}

type FieldErrors = Partial<Record<keyof LoginForm, string>>

type LoginResponse = {
  message?: string
  token?: string
  user?: AuthUser
  errors?: Record<string, string[]>
}

const router = useRouter()

const form = reactive<LoginForm>({
  email: '',
  password: '',
})

const fieldErrors = reactive<FieldErrors>({})
const isSubmitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
}

function clearFieldErrors() {
  for (const key of Object.keys(fieldErrors) as (keyof LoginForm)[]) {
    delete fieldErrors[key]
  }
}

function validateForm() {
  clearFieldErrors()

  if (!form.email.trim()) {
    fieldErrors.email = 'Email is required.'
  }

  if (!form.password) {
    fieldErrors.password = 'Password is required.'
  }

  return Object.keys(fieldErrors).length === 0
}

async function submitForm() {
  clearMessages()

  if (!validateForm()) {
    errorMessage.value = 'Please fix the highlighted fields and try again.'
    return
  }

  isSubmitting.value = true

  try {
    const { response, payload } = await apiRequest<LoginResponse>('/login', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        device_name: 'vue-frontend',
      }),
    })

    if (!response.ok) {
      clearFieldErrors()

      if (payload.errors) {
        for (const [key, messages] of Object.entries(payload.errors)) {
          const field = key as keyof LoginForm
          if (field in form && messages.length > 0) {
            fieldErrors[field] = messages[0]
          }
        }
      }

      clearAuthSession()
      errorMessage.value = payload.message ?? 'Login failed. Please try again.'
      return
    }

    if (payload.token && payload.user) {
      persistAuthSession(payload.token, payload.user)
    }

    successMessage.value = payload.message ?? 'Login successful.'
    await router.replace('/dashboard')
  }
  catch {
    errorMessage.value = 'Unable to connect to the server. Check that the API is running and try again.'
  }
  finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <AuthCardShell
    title="Welcome back"
    description="Sign in with your email address and password to access the application."
  >
    <form class="flex flex-col gap-5" @submit.prevent="submitForm">
      <div class="flex flex-col gap-2">
        <Label for="email">Email</Label>
        <Input
          id="email"
          v-model="form.email"
          type="email"
          placeholder="john@example.com"
          :aria-invalid="Boolean(fieldErrors.email)"
        />
        <p v-if="fieldErrors.email" class="text-sm text-destructive">
          {{ fieldErrors.email }}
        </p>
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-3">
          <Label for="password">Password</Label>
          <RouterLink
            to="/forgot-password"
            class="text-sm text-primary underline-offset-4 hover:underline"
          >
            Forgot password?
          </RouterLink>
        </div>
        <Input
          id="password"
          v-model="form.password"
          type="password"
          placeholder="Enter your password"
          :aria-invalid="Boolean(fieldErrors.password)"
        />
        <p v-if="fieldErrors.password" class="text-sm text-destructive">
          {{ fieldErrors.password }}
        </p>
      </div>

      <Alert v-if="errorMessage" variant="destructive">
        <AlertTitle>Login failed</AlertTitle>
        <AlertDescription>{{ errorMessage }}</AlertDescription>
      </Alert>

      <Alert v-if="successMessage">
        <AlertTitle>Signed in</AlertTitle>
        <AlertDescription>{{ successMessage }}</AlertDescription>
      </Alert>

      <Button type="submit" :disabled="isSubmitting" class="w-full">
        {{ isSubmitting ? 'Signing in...' : 'Sign in' }}
      </Button>
    </form>

    <template #footer>
      <p class="text-sm text-muted-foreground">
        Need an account?
        <RouterLink to="/register" class="text-primary underline-offset-4 hover:underline">
          Register
        </RouterLink>
      </p>
      <p class="text-sm text-muted-foreground">
        Waiting on email approval?
        <RouterLink to="/verify-email" class="text-primary underline-offset-4 hover:underline">
          Resend verification email
        </RouterLink>
      </p>
      <p class="text-xs text-muted-foreground">
        API base URL: {{ API_BASE_URL }}
      </p>
    </template>
  </AuthCardShell>
</template>