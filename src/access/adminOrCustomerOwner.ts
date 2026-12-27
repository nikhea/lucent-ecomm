import type { Access } from 'payload'

import { asUser, checkRole } from '@/access/utilities'

export const adminOrCustomerOwner: Access = ({ req: { user } }) => {
  if (user && checkRole(['admin'], user)) {
    return true
  }

  const account = asUser(user)
  if (account?.id) {
    return {
      customer: {
        equals: account.id,
      },
    }
  }

  return false
}
