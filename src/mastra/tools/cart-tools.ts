import type { Cart } from '@/payload-types'
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type CartSummary = {
  id: string
  status: string | null
  customer: string | null
  itemCount: number | null
  subtotal: number | null
  updatedAt: string | null
}

type PaginatedCartSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: CartSummary[]
}

const listInputSchema = z.object({
  status: z.enum(['active', 'purchased', 'abandoned']).optional(),
  page: z.number().default(1),
  limit: z.number().default(10),
})
const idInputSchema = z.object({ id: z.string() })
const updateInputSchema = z.object({
  id: z.string(),
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
})

const summarizeCart = (doc: Cart): CartSummary | null => {
  if (!doc) return null
  const customerVal = doc.customer
  const customerId =
    typeof customerVal === 'object' && customerVal !== null
      ? ((customerVal as { id: string }).id ?? null)
      : ((customerVal as string | null) ?? null)
  return {
    id: doc.id,
    status: doc.status ?? null,
    customer: customerId,
    itemCount: Array.isArray(doc.items) ? doc.items.length : null,
    subtotal: doc.subtotal ?? null,
    updatedAt: doc.updatedAt ?? null,
  }
}

const summarizeCarts = (res: PaginatedDocs<Cart>): PaginatedCartSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeCart(d) as CartSummary),
})

const toTextOutput = (
  data: CartSummary | PaginatedCartSummary | { deleted: boolean; id: string | null } | null,
) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listCartsTool = createTool({
  id: 'list-carts',
  description:
    'List carts — when isAuthenticated, automatically scoped to your customerId via requestContext; guest sees no owned carts. Do not invent customer filter.',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Cart>>(),
  execute: async (
    inputData: z.infer<typeof listInputSchema>,
    context?: { requestContext?: { get: (k: string) => unknown } },
  ) => {
    const payload = await getPayloadClient()
    const customerId =
      (context?.requestContext?.get('customerId') as string | null | undefined) ?? null
    const isAuthenticated =
      (context?.requestContext?.get('isAuthenticated') as boolean | undefined) ?? false

    const raw = await payload.find({
      collection: 'carts',
      page: inputData.page,
      limit: inputData.limit,
      depth: 2,
    })

    console.log({
      payload,
      customerId,
      isAuthenticated,
      raw,
    })
    let docs = (raw.docs as Cart[]) ?? []
    if (isAuthenticated && customerId) {
      docs = docs.filter((d) => {
        const cid =
          typeof d.customer === 'object' && d.customer !== null
            ? ((d.customer as { id?: string }).id ?? null)
            : (d.customer as string | null)
        return cid === customerId
      })
      if (inputData.status) docs = docs.filter((d) => (d.status as string) === inputData.status)
    } else if (!isAuthenticated) {
      docs = []
      if (inputData.status === 'active') {
        docs = (raw.docs as Cart[]).filter((d) => (d.status as string) === 'active' && !d.customer)
      }
    } else if (inputData.status) {
      docs = docs.filter((d) => (d.status as string) === inputData.status)
    }

    const paginated = {
      docs: docs.slice(0, inputData.limit),
      totalDocs: docs.length,
      totalPages: Math.ceil(docs.length / inputData.limit) || 1,
      page: inputData.page,
      limit: inputData.limit,
      hasNextPage: docs.length > inputData.limit,
      hasPrevPage: inputData.page > 1,
      pagingCounter: 1,
    } as unknown as PaginatedDocs<Cart>

    return serializeDoc(paginated)
  },
  toModelOutput: (output: PaginatedDocs<Cart>) => toTextOutput(summarizeCarts(output)),
})

export const getCartTool = createTool({
  id: 'get-cart',
  description: 'Get a cart by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Cart | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc(
      (await payload.findByID({ collection: 'carts', id: inputData.id, depth: 2 })) as Cart,
    )
  },
  toModelOutput: (output: Cart | null) => toTextOutput(output ? summarizeCart(output) : null),
})

export const updateCartTool = createTool({
  id: 'update-cart',
  description: 'Update a cart',
  inputSchema: updateInputSchema,
  outputSchema: z.custom<Cart>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc(
      (await payload.update({
        collection: 'carts',
        id: inputData.id,
        data: inputData.data,
      })) as Cart,
    )
  },
  toModelOutput: (output: Cart) => toTextOutput(summarizeCart(output)),
})

export const deleteCartTool = createTool({
  id: 'delete-cart',
  description: 'Delete a cart',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Cart>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.delete({ collection: 'carts', id: inputData.id })) as Cart)
  },
  toModelOutput: (output: Cart) => toTextOutput({ deleted: true, id: output.id ?? null }),
})
