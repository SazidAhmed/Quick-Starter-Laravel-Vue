<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import AuthCardShell from '@/components/auth/AuthCardShell.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { API_BASE_URL, isApiError, type ValidationErrors } from '@/services/http'
import SessionService, { type MessageResponse, type ResetPasswordBody } from '@/services/session/SessionService'

type FieldErrors = Partial<Record<keyof ResetPasswordBody, string>>

const route = useRoute()

const form = reactive<ResetPasswordBody>({
  email: typeof route.query.email === 'string' ? route.query.email : '',
  token: typeof route.query.token === 'string' ? route.query.token : '',
  password: '',
  password_confirmation: '',
})

const fieldErrors = reactive<FieldErrors>({})
const errorMessage = ref('')
const successMessage = ref('')
const isSubmitting = ref(false)

const hasResetLinkData = computed(() => Boolean(form.email && form.token))

function clearFieldErrors() {
  for (const key of Object.keys(fieldErrors) as (keyof ResetPasswordBody)[]) {
    delete fieldErrors[key]
  }
}

function applyFieldErrors(errors?: ValidationErrors) {
  clearFieldErrors()

  if (!errors) {
    return
  }

  for (const [key, messages] of Object.entries(errors)) {
    const field = key as keyof ResetPasswordBody

    if (field in form && messages.length > 0) {
      fieldErrors[field] = messages[0]
    }
  }
}

function validateForm() {
  clearFieldErrors()

  if (!form.email.trim()) {
    fieldErrors.email = 'Email is required.'
  }

  if (!form.token.trim()) {
    fieldErrors.token = 'Reset token is required.'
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

async function submitForm() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) {
    errorMessage.value = 'Please fix the highlighted fields and try again.'
    return
  }

  isSubmitting.value = true

  try {
    const payload = await SessionService.resetPassword(form)

    successMessage.value = payload.message ?? 'Password reset successfully.'
    form.password = ''
    form.password_confirmation = ''
  }
  catch (error) {
    if (isApiError<MessageResponse>(error)) {
      applyFieldErrors(error.payload.errors as ValidationErrors | undefined)
      errorMessage.value = error.payload.message ?? 'Unable to reset the password.'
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
    title="Reset your password"
    description="Use the reset token and email from the password reset link to set a new password."
  >
    <form class="flex flex-col gap-5" @submit.prevent="submitForm">
      <Alert v-if="!hasResetLinkData">
        <AlertTitle>Reset link details required</AlertTitle>
        <AlertDescription>
          Open this page from the password reset link email, or paste the email and token manually before submitting the form.
        </AlertDescription>
      </Alert>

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
        <Label for="token">Reset Token</Label>
        <Input
          id="token"
          v-model="form.token"
          type="text"
          placeholder="Paste the reset token"
          :aria-invalid="Boolean(fieldErrors.token)"
        />
        <p v-if="fieldErrors.token" class="text-sm text-destructive">
          {{ fieldErrors.token }}
        </p>
      </div>

      <div class="flex flex-col gap-2">
        <Label for="password">New Password</Label>
        <Input
          id="password"
          v-model="form.password"
          type="password"
          placeholder="Enter a new password"
          :aria-invalid="Boolean(fieldErrors.password)"
        />
        <p v-if="fieldErrors.password" class="text-sm text-destructive">
          {{ fieldErrors.password }}
        </p>
      </div>

      <div class="flex flex-col gap-2">
        <Label for="password_confirmation">Confirm New Password</Label>
        <Input
          id="password_confirmation"
          v-model="form.password_confirmation"
          type="password"
          placeholder="Confirm the new password"
          :aria-invalid="Boolean(fieldErrors.password_confirmation)"
        />
        <p v-if="fieldErrors.password_confirmation" class="text-sm text-destructive">
          {{ fieldErrors.password_confirmation }}
        </p>
      </div>

      <Alert v-if="errorMessage" variant="destructive">
        <AlertTitle>Password reset failed</AlertTitle>
        <AlertDescription>{{ errorMessage }}</AlertDescription>
      </Alert>

      <Alert v-if="successMessage">
        <AlertTitle>Password updated</AlertTitle>
        <AlertDescription>{{ successMessage }}</AlertDescription>
      </Alert>

      <Button type="submit" :disabled="isSubmitting" class="w-full">
        {{ isSubmitting ? 'Resetting password...' : 'Reset password' }}
      </Button>
    </form>

    <template #footer>
      <p class="text-sm text-muted-foreground">
        Back to login?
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