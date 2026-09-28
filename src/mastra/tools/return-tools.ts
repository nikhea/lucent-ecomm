import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { ReturnRequest } from '@/payload-types'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type ReturnSummary = {
  id: string
  status: string | null
  order: string | null
  reason: string | null
  createdAt: string | null
}

type PaginatedReturnSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: ReturnSummary[]
}

const listInputSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'completed']).optional(),
  page: z.number().default(1),
  limit: z.number().default(10),
})
const idInputSchema = z.object({ id: z.string() })
const updateInputSchema = z.object({ id: z.string(), status: z.enum(['pending', 'approved', 'rejected', 'completed']) })

const summarizeReturn = (doc: ReturnRequest): ReturnSummary | null => {
  if (!doc) return null
  const orderVal = doc.order
  const orderId =
    typeof orderVal === 'object' && orderVal !== null
      ? ((orderVal as { id: string }).id ?? (orderVal as { orderNumber: string }).orderNumber ?? null)
      : (orderVal as string | null) ?? null
  return { id: doc.id, status: doc.status ?? null, order: orderId, reason: doc.reason ?? null, createdAt: doc.createdAt ?? null }
}

const summarizeReturns = (res: PaginatedDocs<ReturnRequest>): PaginatedReturnSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeReturn(d) as ReturnSummary),
})

const toText = (data: ReturnSummary | PaginatedReturnSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listReturnRequestsTool = createTool({
  id: 'list-return-requests',
  description: 'List return requests',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<ReturnRequest>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'return-requests',
      page: inputData.page,
      limit: inputData.limit,
      where: inputData.status ? { status: { equals: inputData.status } } : undefined,
      depth: 1,
    })
    return serializeDoc(res as PaginatedDocs<ReturnRequest>)
  },
  toModelOutput: (output: PaginatedDocs<ReturnRequest>) => toText(summarizeReturns(output)),
})

export const getReturnRequestTool = createTool({
  id: 'get-return-request',
  description: 'Get a return request by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<ReturnRequest | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.findByID({ collection: 'return-requests', id: inputData.id, depth: 2 })) as ReturnRequest)
  },
  toModelOutput: (output: ReturnRequest | null) => toText(output ? summarizeReturn(output) : null),
})

export const updateReturnRequestTool = createTool({
  id: 'update-return-request',
  description: 'Update return request status',
  inputSchema: updateInputSchema,
  outputSchema: z.custom<ReturnRequest>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.update({ collection: 'return-requests', id: inputData.id, data: { status: inputData.status } })) as ReturnRequest)
  },
  toModelOutput: (output: ReturnRequest) => toText(summarizeReturn(output)),
})
