import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { Notification } from '@/payload-types'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type NotificationSummary = {
  id: string
  title: string | null
  type: string | null
  read: boolean | null
  recipient: string | null
  createdAt: string | null
}

type PaginatedNotificationSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: NotificationSummary[]
}

const listInputSchema = z.object({ recipientId: z.string().optional(), page: z.number().default(1), limit: z.number().default(10) })
const idInputSchema = z.object({ id: z.string() })
const createInputSchema = z.object({
  recipientId: z.string(),
  title: z.string(),
  message: z.string(),
  type: z.enum(['info', 'order', 'promotion', 'system']).default('info'),
})

const summarizeNotification = (doc: Notification): NotificationSummary | null => {
  if (!doc) return null
  const recipientVal = doc.recipient
  const recipientId = typeof recipientVal === 'object' && recipientVal !== null ? ((recipientVal as { id: string }).id ?? null) : (recipientVal as string | null) ?? null
  return { id: doc.id, title: doc.title ?? null, type: doc.type ?? null, read: doc.read ?? null, recipient: recipientId, createdAt: doc.createdAt ?? null }
}
const summarizeNotifications = (res: PaginatedDocs<Notification>): PaginatedNotificationSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeNotification(d) as NotificationSummary),
})

const toText = (data: NotificationSummary | PaginatedNotificationSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listNotificationsTool = createTool({
  id: 'list-notifications',
  description: 'List notifications for a recipient',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Notification>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'notifications',
      page: inputData.page,
      limit: inputData.limit,
      where: inputData.recipientId ? { recipient: { equals: inputData.recipientId } } : undefined,
    })
    return serializeDoc(res as PaginatedDocs<Notification>)
  },
  toModelOutput: (output: PaginatedDocs<Notification>) => toText(summarizeNotifications(output)),
})

export const markNotificationReadTool = createTool({
  id: 'mark-notification-read',
  description: 'Mark a notification as read',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Notification>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.update({ collection: 'notifications', id: inputData.id, data: { read: true } })) as Notification)
  },
  toModelOutput: (output: Notification) => toText(summarizeNotification(output)),
})

export const createNotificationTool = createTool({
  id: 'create-notification',
  description: 'Create a notification',
  inputSchema: createInputSchema,
  outputSchema: z.custom<Notification>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof createInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc(
      (await payload.create({
        collection: 'notifications',
        data: { recipient: inputData.recipientId, title: inputData.title, message: inputData.message, type: inputData.type },
      })) as Notification,
    )
  },
  toModelOutput: (output: Notification) => toText(summarizeNotification(output)),
})
