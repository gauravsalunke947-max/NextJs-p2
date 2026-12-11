import type { Access, FieldAccess } from 'payload'

export type UserRole = 'admin' | 'seller' | 'buyer'

/**
 * Checks whether the authenticated user has one of the allowed roles.
 */
export const hasRole = (user: unknown, roles: UserRole[]): boolean => {
  if (!user || typeof user !== 'object' || !('role' in user)) return false
  return roles.includes((user as { role: UserRole }).role)
}

export const isAdmin: Access = ({ req: { user } }) => hasRole(user, ['admin'])

export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user, ['admin'])

export const isAdminOrSeller: Access = ({ req: { user } }) =>
  hasRole(user, ['admin', 'seller'])

export const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, ['admin'])) return true
  return {
    id: {
      equals: user.id,
    },
  }
}

export const anyone: Access = () => true
