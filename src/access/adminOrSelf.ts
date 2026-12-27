import type { Access } from 'payload'

import { asUser, checkRole } from '@/access/utilities'

/**
 * The ID of the document matches that of the user or the user is an admin.
 *
 * Useful to allow users to manage their own account, but not others.
 */
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (user) {
    if (checkRole(['admin'], user)) {
      return true
    }

    const account = asUser(user)
    if (account) {
      return {
        id: {
          equals: account.id,
        },
      }
    }
  }

  return false
}
