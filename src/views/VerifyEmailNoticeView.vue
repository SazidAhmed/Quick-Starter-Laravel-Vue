<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import AuthCardShell from '@/components/auth/AuthCardShell.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { API_BASE_URL, apiRequest } from '@/lib/api'

type VerificationResponse = {
  message?: string
  errors?: Record<string, string[]>
}

const route = useRoute()

const form = reactive({
  email: typeof route.query.email === 'string' ? route.query.email : '',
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
    errorMessage.value = 'Enter the email address used during registration.'
    return
  }

  isSubmitting.value = true

  try {
    const { response, payload } = await apiRequest<VerificationResponse>(
      '/email/verification-notification',
      {
        method: 'POST',
        body: JSON.stringify({
          email: form.email,
        }),
      },
    )

    if (!response.ok) {
      fieldError.value = payload.errors?.email?.[0] ?? ''
      errorMessage.value = payload.message ?? 'Unable to resend the verification email right now.'
      return
    }

    successMessage.value =
      payload.message ?? 'If the account exists and is not yet verified, a verification email has been sent.'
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
    title="Verify your email"
    description="Your account stays inactive until the email address is verified. Resend the verification email if needed."
  >
    <form class="flex flex-col gap-5" @submit.prevent="submitForm">
      <Alert>
        <AlertTitle>Before you can log in</AlertTitle>
        <AlertDescription>
          Check your inbox for the verification link sent by the backend. Once verified, your account becomes active automatically.
        </AlertDescription>
      </Alert>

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
        <AlertTitle>Resend failed</AlertTitle>
        <AlertDescription>{{ errorMessage }}</AlertDescription>
      </Alert>

      <Alert v-if="successMessage">
        <AlertTitle>Verification email requested</AlertTitle>
        <AlertDescription>{{ successMessage }}</AlertDescription>
      </Alert>

      <Button type="submit" :disabled="isSubmitting" class="w-full">
        {{ isSubmitting ? 'Resending...' : 'Resend verification email' }}
      </Button>
    </form>

    <template #footer>
      <p class="text-sm text-muted-foreground">
        Already verified?
        <RouterLink to="/login" class="text-primary underline-offset-4 hover:underline">
          Go to login
        </RouterLink>
      </p>
      <p class="text-sm text-muted-foreground">
        Need a new account?
        <RouterLink to="/register" class="text-primary underline-offset-4 hover:underline">
          Register again
        </RouterLink>
      </p>
      <p class="text-xs text-muted-foreground">
        API base URL: {{ API_BASE_URL }}
      </p>
    </template>
  </AuthCardShell>
</template>