<script setup lang="ts">
import { reactive, ref } from 'vue'

import AuthCardShell from '@/components/auth/AuthCardShell.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { API_BASE_URL, apiRequest } from '@/lib/api'

type ForgotPasswordResponse = {
  message?: string
  errors?: Record<string, string[]>
}

const form = reactive({
  email: '',
})

const fieldError = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const isSubmitting = ref(false)

async function submitForm() {
  fieldError.value = ''
  errorMessage.value = ''
  successMessage.value = ''

  if (!form.email.trim()) {
    fieldError.value = 'Email is required.'
    errorMessage.value = 'Please provide the email address for the account.'
    return
  }

  isSubmitting.value = true

  try {
    const { response, payload } = await apiRequest<ForgotPasswordResponse>('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({
        email: form.email,
      }),
    })

    if (!response.ok) {
      fieldError.value = payload.errors?.email?.[0] ?? ''
      errorMessage.value = payload.message ?? 'Unable to send the reset link right now.'
      return
    }

    successMessage.value =
      payload.message ?? 'If an account with that email exists, a password reset link has been sent.'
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
    title="Forgot your password?"
    description="Enter your email address and we will ask the API to send a password reset link."
  >
    <form class="flex flex-col gap-5" @submit.prevent="submitForm">
      <div class="flex flex-col gap-2">
        <Label for="email">Email</Label>
        <Input
          id="email"
          v-model="form.email"
          type="email"
          placeholder="john@example.com"
          :aria-invalid="Boolean(fieldError)"
        />
        <p v-if="fieldError" class="text-sm text-destructive">
          {{ fieldError }}
        </p>
      </div>

      <Alert v-if="errorMessage" variant="destructive">
        <AlertTitle>Reset request failed</AlertTitle>
        <AlertDescription>{{ errorMessage }}</AlertDescription>
      </Alert>

      <Alert v-if="successMessage">
        <AlertTitle>Reset link requested</AlertTitle>
        <AlertDescription>{{ successMessage }}</AlertDescription>
      </Alert>

      <Button type="submit" :disabled="isSubmitting" class="w-full">
        {{ isSubmitting ? 'Sending reset link...' : 'Send reset link' }}
      </Button>
    </form>

    <template #footer>
      <p class="text-sm text-muted-foreground">
        Remembered your password?
        <RouterLink to="/login" class="text-primary underline-offset-4 hover:underline">
          Back to login
        </RouterLink>
      </p>
      <p class="text-xs text-muted-foreground">
        API base URL: {{ API_BASE_URL }}
      </p>
    </template>
  </AuthCardShell>
</template>