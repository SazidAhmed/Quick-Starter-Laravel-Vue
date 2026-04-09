<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import AuthCardShell from '@/components/auth/AuthCardShell.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { API_BASE_URL, isApiError, type ValidationErrors } from '@/services/http'
import SessionService, { type RegisterBody, type RegisterResponse } from '@/services/session/SessionService'

type FieldErrors = Partial<Record<keyof RegisterBody, string>>

const router = useRouter()

const form = reactive<RegisterBody>({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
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
  for (const key of Object.keys(fieldErrors) as (keyof RegisterBody)[]) {
    delete fieldErrors[key]
  }
}

function applyFieldErrors(errors?: ValidationErrors) {
  clearFieldErrors()

  if (!errors) {
    return
  }

  for (const [key, messages] of Object.entries(errors)) {
    const field = key as keyof RegisterBody

    if (field in form && messages.length > 0) {
      fieldErrors[field] = messages[0]
    }
  }
}

function validateForm() {
  clearFieldErrors()

  if (!form.name.trim()) {
    fieldErrors.name = 'Name is required.'
  }

  if (!form.email.trim()) {
    fieldErrors.email = 'Email is required.'
  }

  if (!form.password) {
    fieldErrors.password = 'Password is required.'
  }

  if (!form.password_confirmation) {
    fieldErrors.password_confirmation = 'Please confirm your password.'
  }

  if (form.password && form.password_confirmation && form.password !== form.password_confirmation) {
    fieldErrors.password_confirmation = 'Passwords do not match.'
  }

  return Object.keys(fieldErrors).length === 0
}

function resetForm() {
  form.name = ''
  form.email = ''
  form.password = ''
  form.password_confirmation = ''
}

async function submitForm() {
  clearMessages()

  if (!validateForm()) {
    errorMessage.value = 'Please fix the highlighted fields and try again.'
    return
  }

  isSubmitting.value = true

  try {
    const submittedEmail = form.email
    const payload = await SessionService.register(form)

    successMessage.value = payload.message ?? 'Registration successful. Please verify your email address.'
    clearFieldErrors()
    resetForm()

    await router.push({
      name: 'verify-email',
      query: {
        email: submittedEmail,
      },
    })
  }
  catch (error) {
    if (isApiError<RegisterResponse>(error)) {
      applyFieldErrors(error.payload.errors as ValidationErrors | undefined)
      errorMessage.value = error.payload.message ?? 'Registration failed. Please try again.'
      return
    }

    errorMessage.value = 'Unable to connect to the server. Check that the API is running and try again.'
  }
  finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <AuthCardShell
    title="Create your account"
    description="Register with your name, email address, and password. After submission, you will need to verify your email before logging in."
  >
    <form class="flex flex-col gap-5" @submit.prevent="submitForm">
      <div class="flex flex-col gap-2">
        <Label for="name">Full Name</Label>
        <Input
          id="name"
          v-model="form.name"
          type="text"
          placeholder="John Doe"
          :aria-invalid="Boolean(fieldErrors.name)"
        />
        <p v-if="fieldErrors.name" class="text-sm text-destructive">
          {{ fieldErrors.name }}
        </p>
      </div>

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
        <Label for="password">Password</Label>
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

      <div class="flex flex-col gap-2">
        <Label for="password_confirmation">Confirm Password</Label>
        <Input
          id="password_confirmation"
          v-model="form.password_confirmation"
          type="password"
          placeholder="Confirm your password"
          :aria-invalid="Boolean(fieldErrors.password_confirmation)"
        />
        <p v-if="fieldErrors.password_confirmation" class="text-sm text-destructive">
          {{ fieldErrors.password_confirmation }}
        </p>
      </div>

      <Alert v-if="errorMessage" variant="destructive">
        <AlertTitle>Registration failed</AlertTitle>
        <AlertDescription>{{ errorMessage }}</AlertDescription>
      </Alert>

      <Alert v-if="successMessage">
        <AlertTitle>Registration submitted</AlertTitle>
        <AlertDescription>{{ successMessage }}</AlertDescription>
      </Alert>

      <Button type="submit" :disabled="isSubmitting" class="w-full">
        {{ isSubmitting ? 'Creating account...' : 'Create account' }}
      </Button>
    </form>

    <template #footer>
      <p class="text-sm text-muted-foreground">
        Already have an account?
        <RouterLink to="/login" class="text-primary underline-offset-4 hover:underline">
          Sign in
        </RouterLink>
      </p>
      <p class="text-xs text-muted-foreground">
        API base URL: {{ API_BASE_URL }}
      </p>
    </template>
  </AuthCardShell>
</template>