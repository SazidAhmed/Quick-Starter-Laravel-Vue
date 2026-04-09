import { http } from '@/services/http'
import type { AuthUser } from '@/stores/session'

export type RegisterBody = {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export type LoginBody = {
  email: string
  password: string
  device_name: string
}

export type ForgotPasswordBody = {
  email: string
}

export type ResetPasswordBody = {
  email: string
  token: string
  password: string
  password_confirmation: string
}

export type VerificationBody = {
  email: string
}

export type MessageResponse = {
  message?: string
  errors?: Record<string, string[]>
}

export type RegisterResponse = MessageResponse & {
  user?: AuthUser
}

export type LoginResponse = MessageResponse & {
  token?: string
  user?: AuthUser
}

const SessionService = {
  register(body: RegisterBody) {
    return http.post<RegisterResponse>('/register', body)
  },
  login(body: LoginBody) {
    return http.post<LoginResponse>('/login', body)
  },
  logout() {
    return http.post<MessageResponse>('/logout', {}, { authenticated: true })
  },
  forgotPassword(body: ForgotPasswordBody) {
    return http.post<MessageResponse>('/forgot-password', body)
  },
  resetPassword(body: ResetPasswordBody) {
    return http.post<MessageResponse>('/reset-password', body)
  },
  resendVerification(body: VerificationBody) {
    return http.post<MessageResponse>('/email/verification-notification', body)
  },
}

export default SessionService