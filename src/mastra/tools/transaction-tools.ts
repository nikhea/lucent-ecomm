import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { Transaction } from '@/payload-types'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type TxSummary = {
  id: string
  status: string | null
  amount: number | null
  currency: string
  order: string | null
  createdAt: string | null
}

type PaginatedTxSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: TxSummary[]
}

const listInputSchema = z.object({ page: z.number().default(1), limit: z.number().default(10) })
const idInputSchema = z.object({ id: z.string() })
const orderIdInputSchema = z.object({ orderId: z.string() })
const updateStatusInputSchema = z.object({
  id: z.string(),
  status: z.enum(['pending', 'succeeded', 'failed', 'cancelled', 'expired', 'refunded']),
})

const summarizeTx = (doc: Transaction): TxSummary | null => {
  if (!doc) return null
  const orderVal = doc.order
  const orderId = typeof orderVal === 'object' && orderVal !== null ? ((orderVal as { id: string }).id ?? null) : (orderVal as string | null) ?? null
  return {
    id: doc.id,
    status: doc.status ?? null,
    amount: doc.amount ?? null,
    currency: doc.currency ?? 'USD',
    order: orderId,
    createdAt: doc.createdAt ?? null,
  }
}

const summarizeTxs = (res: PaginatedDocs<Transaction>): PaginatedTxSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeTx(d) as TxSummary),
})

const toTextOutput = (data: TxSummary | PaginatedTxSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listTransactionsTool = createTool({
  id: 'list-transactions',
  description: 'List payment transactions',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Transaction>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'transactions', page: inputData.page, limit: inputData.limit, depth: 1 })
    return serializeDoc(res as PaginatedDocs<Transaction>)
  },
  toModelOutput: (output: PaginatedDocs<Transaction>) => toTextOutput(summarizeTxs(output)),
})

export const getTransactionTool = createTool({
  id: 'get-transaction',
  description: 'Get a transaction by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Transaction | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.findByID({ collection: 'transactions', id: inputData.id, depth: 1 })
    return serializeDoc(doc as Transaction)
  },
  toModelOutput: (output: Transaction | null) => toTextOutput(output ? summarizeTx(output) : null),
})

export const getTransactionsByOrderTool = createTool({
  id: 'get-transactions-by-order',
  description: 'List transactions for an order ID',
  inputSchema: orderIdInputSchema,
  outputSchema: z.custom<PaginatedDocs<Transaction>>(),
  execute: async (inputData: z.infer<typeof orderIdInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'transactions',
      where: { order: { equals: inputData.orderId } },
      depth: 1,
    })
    return serializeDoc(res as PaginatedDocs<Transaction>)
  },
  toModelOutput: (output: PaginatedDocs<Transaction>) => toTextOutput(summarizeTxs(output)),
})

export const updateTransactionStatusTool = createTool({
  id: 'update-transaction-status',
  description: 'Update transaction status only. No deletes, no direct Stripe refunds.',
  inputSchema: updateStatusInputSchema,
  outputSchema: z.custom<Transaction>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateStatusInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.update({
      collection: 'transactions',
      id: inputData.id,
      data: { status: inputData.status },
    })
    return serializeDoc(doc as Transaction)
  },
  toModelOutput: (output: Transaction) => toTextOutput(summarizeTx(output)),
})
