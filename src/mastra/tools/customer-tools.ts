import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { CustomerProfile, User } from '@/payload-types'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type UserSummary = {
  id: string
  email: string | null
  name: string | null
  role: string | null
  createdAt: string | null
}

type ProfileSummary = {
  id: string
  customer: string | null
  firstName: string | null
  lastName: string | null
  phone: string | null
}

type PaginatedUserSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: UserSummary[]
}

const listInputSchema = z.object({ page: z.number().default(1), limit: z.number().default(10) })
const idInputSchema = z.object({ id: z.string() })
const userIdInputSchema = z.object({ userId: z.string() })
const updateInputSchema = z.object({
  id: z.string(),
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
})

const summarizeUser = (doc: User): UserSummary | null => {
  if (!doc) return null
  const role = Array.isArray(doc.roles) ? doc.roles[0] ?? null : (doc.roles as string | null) ?? null
  return { id: doc.id, email: doc.email ?? null, name: doc.name ?? null, role, createdAt: doc.createdAt ?? null }
}
const summarizeUsers = (res: PaginatedDocs<User>): PaginatedUserSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeUser(d) as UserSummary),
})
const summarizeProfile = (doc: CustomerProfile): ProfileSummary | null => {
  if (!doc) return null
  const customerVal = doc.customer
  const customerId = typeof customerVal === 'object' && customerVal !== null ? ((customerVal as { id: string }).id ?? null) : (customerVal as string | null) ?? null
  const parts = (doc.displayName ?? '').trim().split(/\s+/)
  return { id: doc.id, customer: customerId, firstName: parts[0] || (doc.displayName ?? null), lastName: parts.length > 1 ? parts.slice(1).join(' ') : null, phone: doc.phone ?? null }
}
const toUserText = (data: UserSummary | PaginatedUserSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})
const toProfileText = (data: ProfileSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listCustomersTool = createTool({
  id: 'list-customers',
  description: 'List users/customers',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<User>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'users', page: inputData.page, limit: inputData.limit, depth: 1 })
    return serializeDoc(res as PaginatedDocs<User>)
  },
  toModelOutput: (output: PaginatedDocs<User>) => toUserText(summarizeUsers(output)),
})

export const getCustomerTool = createTool({
  id: 'get-customer',
  description: 'Get a user by ID with profile',
  inputSchema: idInputSchema,
  outputSchema: z.custom<User | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.findByID({ collection: 'users', id: inputData.id, depth: 2 })) as User)
  },
  toModelOutput: (output: User | null) => toUserText(output ? summarizeUser(output) : null),
})

export const getCustomerProfileTool = createTool({
  id: 'get-customer-profile',
  description: 'Get customer-profile by user ID',
  inputSchema: userIdInputSchema,
  outputSchema: z.custom<CustomerProfile | null>(),
  execute: async (inputData: z.infer<typeof userIdInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'customer-profiles',
      where: { customer: { equals: inputData.userId } },
      limit: 1,
      depth: 2,
    })
    return serializeDoc((res.docs[0] as CustomerProfile | undefined) ?? null)
  },
  toModelOutput: (output: CustomerProfile | null) => toProfileText(output ? summarizeProfile(output) : null),
})

export const updateCustomerTool = createTool({
  id: 'update-customer',
  description: 'Update a user',
  inputSchema: updateInputSchema,
  outputSchema: z.custom<User>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.update({ collection: 'users', id: inputData.id, data: inputData.data })) as User)
  },
  toModelOutput: (output: User) => toUserText(summarizeUser(output)),
})
