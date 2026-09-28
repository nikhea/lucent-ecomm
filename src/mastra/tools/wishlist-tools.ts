import type { Wishlist } from '@/payload-types'
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type WishlistSummary = {
  id: string
  customer: string | null
  product: string | null
  createdAt: string | null
}

type PaginatedWishlistSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: WishlistSummary[]
}

type ToggleResult = { added: boolean; item?: Wishlist | null }

const listInputSchema = z.object({
  customerId: z.string().optional(),
  page: z.number().default(1),
  limit: z.number().default(10),
})
const toggleInputSchema = z.object({ customerId: z.string(), productId: z.string() })

const summarizeWishlist = (doc: Wishlist): WishlistSummary | null => {
  if (!doc) return null
  const customerVal = doc.customer
  const productVal = doc.product
  const customerId =
    typeof customerVal === 'object' && customerVal !== null
      ? ((customerVal as { id: string }).id ?? null)
      : ((customerVal as string | null) ?? null)
  const productId =
    typeof productVal === 'object' && productVal !== null
      ? ((productVal as { id: string }).id ?? (productVal as { title: string }).title ?? null)
      : ((productVal as string | null) ?? null)
  return { id: doc.id, customer: customerId, product: productId, createdAt: doc.createdAt ?? null }
}

const summarizeWishlists = (res: PaginatedDocs<Wishlist>): PaginatedWishlistSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeWishlist(d) as WishlistSummary),
})

export const listWishlistsTool = createTool({
  id: 'list-wishlists',
  description: 'List wishlist entries',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Wishlist>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'wishlists',
      page: inputData.page,
      limit: inputData.limit,
      where: inputData.customerId ? { customer: { equals: inputData.customerId } } : undefined,
      depth: 1,
    })
    const wishlist = serializeDoc(res as PaginatedDocs<Wishlist>)

    return wishlist
  },
  toModelOutput: (output: PaginatedDocs<Wishlist>) => ({
    type: 'content' as const,
    value: [{ type: 'text' as const, text: JSON.stringify(summarizeWishlists(output)) }],
  }),
})

export const toggleWishlistTool = createTool({
  id: 'toggle-wishlist',
  description: 'Toggle a product in a customer wishlist (create if missing, delete if present)',
  inputSchema: toggleInputSchema,
  outputSchema: z.custom<ToggleResult>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof toggleInputSchema>) => {
    const payload = await getPayloadClient()
    const existing = await payload.find({
      collection: 'wishlists',
      where: {
        and: [
          { customer: { equals: inputData.customerId } },
          { product: { equals: inputData.productId } },
        ],
      },
      limit: 1,
    })
    const found = existing.docs[0] as Wishlist | undefined
    if (found) {
      await payload.delete({ collection: 'wishlists', id: found.id })
      return { added: false } satisfies ToggleResult
    }
    const doc = await payload.create({
      collection: 'wishlists',
      data: { customer: inputData.customerId, product: inputData.productId },
    })
    return { added: true, item: serializeDoc(doc as Wishlist) } satisfies ToggleResult
  },
  toModelOutput: (output: ToggleResult) => ({
    type: 'content' as const,
    value: [
      {
        type: 'text' as const,
        text: JSON.stringify(
          output.added
            ? { added: true, item: output.item ? summarizeWishlist(output.item) : null }
            : { added: false, removed: true },
        ),
      },
    ],
  }),
})
