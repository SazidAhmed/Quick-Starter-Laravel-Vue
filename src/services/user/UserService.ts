import { http } from '@/services/http'
import type { AuthUser } from '@/stores/session'

type UserResponse = {
  data?: AuthUser
  id?: number
  name?: string
  email?: string
  email_verified_at?: string | null
  is_active?: boolean
  is_admin?: boolean
  is_trashed?: boolean
}

function normalizeAuthUser(payload: UserResponse): AuthUser | null {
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

const UserService = {
  async me() {
    const payload = await http.get<UserResponse>('/user', { authenticated: true })
    const user = normalizeAuthUser(payload)

    if (!user) {
      throw new Error('Unable to normalize authenticated user data.')
    }

    return user
  },
}

export default UserService