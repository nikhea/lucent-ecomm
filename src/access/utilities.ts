import type { PayloadMcpApiKey, User } from '@/payload-types'

export type AuthUser = User | PayloadMcpApiKey | null | undefined

/** Narrows Payload's authenticated user to a document from the `users` collection. */
export const asUser = (user: AuthUser): User | null => (user && 'email' in user ? user : null)

export const checkRole = (allRoles: User['roles'] = [], user?: AuthUser): boolean => {
  const account = asUser(user)
  if (account && allRoles) {
    return allRoles.some((role) => {
      return account.roles?.some((individualRole) => {
        return individualRole === role
      })
    })
  }

  return false
}
