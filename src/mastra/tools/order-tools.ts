import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { Order } from '@/payload-types'
import { getPayloadClient, serializeDoc, type CountResult, type PaginatedDocs } from './payload-helpers'

type OrderSummary = {
  id: string
  orderNumber: string | null
  status: string | null
  total: number | null
  currency: string
  itemCount: number | null
  customer: string | null
  createdAt: string | null
}

type PaginatedOrderSummary = {
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  docs: OrderSummary[]
}

const listInputSchema = z.object({ page: z.number().default(1), limit: z.number().default(10) })
const idInputSchema = z.object({ id: z.string() })
const orderNumberInputSchema = z.object({ orderNumber: z.string() })
const updateOrderInputSchema = z.object({
  id: z.string(),
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
})
const emptyInputSchema = z.object({})

const summarizeOrder = (doc: Order): OrderSummary | null => {
  if (!doc) return null
  const customerVal = doc.customer
  const customerId =
    typeof customerVal === 'object' && customerVal !== null
      ? ((customerVal as { id?: string; email?: string }).id ?? (customerVal as { email?: string }).email ?? null)
      : (customerVal as string | null) ?? null
  return {
    id: doc.id,
    orderNumber: doc.orderNumber ?? null,
    status: doc.status ?? null,
    total: doc.amount ?? null,
    currency: doc.currency ?? 'USD',
    itemCount: Array.isArray(doc.items) ? doc.items.length : null,
    customer: customerId,
    createdAt: doc.createdAt ?? null,
  }
}

const summarizeOrders = (res: PaginatedDocs<Order>): PaginatedOrderSummary => ({
  totalDocs: res.totalDocs,
  totalPages: res.totalPages,
  page: res.page,
  limit: res.limit,
  docs: res.docs.map((d) => summarizeOrder(d) as OrderSummary),
})

const toTextOutput = (data: OrderSummary | PaginatedOrderSummary | CountResult | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listOrdersTool = createTool({
  id: 'list-orders',
  description: 'List orders with pagination',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Order>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'orders', page: inputData.page, limit: inputData.limit, depth: 2 })
    return serializeDoc(res as PaginatedDocs<Order>)
  },
  toModelOutput: (output: PaginatedDocs<Order>) => toTextOutput(summarizeOrders(output)),
})

export const getOrderTool = createTool({
  id: 'get-order',
  description: 'Get an order by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Order | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.findByID({ collection: 'orders', id: inputData.id, depth: 2 })
    return serializeDoc(doc as Order)
  },
  toModelOutput: (output: Order | null) => toTextOutput(output ? summarizeOrder(output) : null),
})

export const getOrderByNumberTool = createTool({
  id: 'get-order-by-number',
  description: 'Get an order by orderNumber',
  inputSchema: orderNumberInputSchema,
  outputSchema: z.custom<Order | null>(),
  execute: async (inputData: z.infer<typeof orderNumberInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'orders',
      where: { orderNumber: { equals: inputData.orderNumber } },
      limit: 1,
      depth: 2,
    })
    return serializeDoc((res.docs[0] as Order | undefined) ?? null)
  },
  toModelOutput: (output: Order | null) => toTextOutput(output ? summarizeOrder(output) : null),
})

export const updateOrderTool = createTool({
  id: 'update-order',
  description: 'Update order status/details. No deletes allowed.',
  inputSchema: updateOrderInputSchema,
  outputSchema: z.custom<Order>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateOrderInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.update({ collection: 'orders', id: inputData.id, data: inputData.data })
    return serializeDoc(doc as Order)
  },
  toModelOutput: (output: Order) => toTextOutput(summarizeOrder(output)),
})

export const countOrdersTool = createTool({
  id: 'count-orders',
  description: 'Count orders',
  inputSchema: emptyInputSchema,
  outputSchema: z.custom<CountResult>(),
  execute: async (_inputData: z.infer<typeof emptyInputSchema>) => {
    const payload = await getPayloadClient()
    return (await payload.count({ collection: 'orders' })) as CountResult
  },
  toModelOutput: (output: CountResult) => toTextOutput({ totalDocs: output.totalDocs ?? 0 } as CountResult),
})
