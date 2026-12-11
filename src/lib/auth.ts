import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { User } from '@/payload-types'

/**
 * Returns the currently authenticated Payload user on the server, or null.
 */
export async function getCurrentUser(): Promise<User | null> {
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  return (user as User) || null
}
