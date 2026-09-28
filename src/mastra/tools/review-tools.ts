import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { Review } from '@/payload-types'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type ReviewSummary = {
  id: string
  product: string | null
  rating: number | null
  status: string | null
  title: string | null
  createdAt: string | null
}

type PaginatedReviewSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: ReviewSummary[]
}

const listInputSchema = z.object({
  productId: z.string().optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  page: z.number().default(1),
  limit: z.number().default(10),
})
const moderateInputSchema = z.object({ id: z.string(), status: z.enum(['approved', 'rejected']) })
const idInputSchema = z.object({ id: z.string() })

const summarizeReview = (doc: Review): ReviewSummary | null => {
  if (!doc) return null
  const productVal = doc.product
  const productId = typeof productVal === 'object' && productVal !== null ? ((productVal as { id: string }).id ?? null) : (productVal as string | null) ?? null
  return { id: doc.id, product: productId, rating: doc.rating ?? null, status: doc.status ?? null, title: doc.title ?? null, createdAt: doc.createdAt ?? null }
}
const summarizeReviews = (res: PaginatedDocs<Review>): PaginatedReviewSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeReview(d) as ReviewSummary),
})

const toReviewText = (data: ReviewSummary | PaginatedReviewSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listReviewsTool = createTool({
  id: 'list-reviews',
  description: 'List reviews',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Review>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const whereAnd: Array<Record<string, { equals: string }>> = []
    if (inputData.productId) whereAnd.push({ product: { equals: inputData.productId } })
    if (inputData.status) whereAnd.push({ status: { equals: inputData.status } })
    const res = await payload.find({
      collection: 'reviews',
      page: inputData.page,
      limit: inputData.limit,
      where: whereAnd.length ? { and: whereAnd } : undefined,
      depth: 1,
    })
    return serializeDoc(res as PaginatedDocs<Review>)
  },
  toModelOutput: (output: PaginatedDocs<Review>) => toReviewText(summarizeReviews(output)),
})

export const moderateReviewTool = createTool({
  id: 'moderate-review',
  description: 'Approve or reject a review',
  inputSchema: moderateInputSchema,
  outputSchema: z.custom<Review>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof moderateInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.update({ collection: 'reviews', id: inputData.id, data: { status: inputData.status } })) as Review)
  },
  toModelOutput: (output: Review) => toReviewText(summarizeReview(output)),
})

export const deleteReviewTool = createTool({
  id: 'delete-review',
  description: 'Delete a review',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Review>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.delete({ collection: 'reviews', id: inputData.id })) as Review)
  },
  toModelOutput: (output: Review) => ({
    type: 'content' as const,
    value: [{ type: 'text' as const, text: JSON.stringify({ deleted: true, id: output.id ?? null }) }],
  }),
})
