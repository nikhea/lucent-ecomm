import { createTool } from '@mastra/core/tools'
import type { Where } from 'payload'
import { z } from 'zod'
import type { Category, ShopCollection } from '@/payload-types'
import { getPayloadClient, serializeDoc, type CountResult, type PaginatedDocs } from './payload-helpers'

type CategorySummary = { id: string; title: string; slug: string | null; description: string | null }
type ShopCollectionSummary = {
  id: string
  title: string
  slug: string | null
  status: string | null
  excerpt: string | null
  productsCount: number | null
  featured: boolean | null
}

const listInputSchema = z.object({ page: z.number().default(1), limit: z.number().default(10), search: z.string().optional() })
const idInputSchema = z.object({ id: z.string() })
const slugInputSchema = z.object({ slug: z.string() })

const summarizeCategory = (doc: Category): CategorySummary => ({
  id: doc.id,
  title: doc.title,
  slug: (doc as unknown as { slug?: string }).slug ?? null,
  description: doc.description ?? null,
})
const summarizeShopCollection = (doc: ShopCollection): ShopCollectionSummary => ({
  id: doc.id,
  title: doc.title,
  slug: doc.slug ?? null,
  status: doc.status ?? null,
  excerpt: doc.excerpt ?? null,
  productsCount: doc.productsCount ?? null,
  featured: doc.featured ?? null,
})

const toText = (data: unknown) => ({ type: 'content' as const, value: [{ type: 'text' as const, text: JSON.stringify(data) }] })

export const listCategoriesTool = createTool({
  id: 'list-categories',
  description: 'List real CRM categories (slug: categories) — the permanent classification like Apparel, Footwear. Use this for "what categories/collections do you have?" Never invent.',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Category>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'categories',
      page: inputData.page,
      limit: inputData.limit,
      where: inputData.search ? { title: { contains: inputData.search } } : undefined,
      depth: 0,
    })
    return serializeDoc(res as PaginatedDocs<Category>)
  },
  toModelOutput: (output: PaginatedDocs<Category>) => toText({ totalDocs: output.totalDocs, docs: output.docs.map(summarizeCategory) }),
})

export const getCategoryTool = createTool({
  id: 'get-category',
  description: 'Get a category by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Category | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.findByID({ collection: 'categories', id: inputData.id, depth: 1 })
    return serializeDoc(doc as Category)
  },
  toModelOutput: (output: Category | null) => toText(output ? summarizeCategory(output) : null),
})

const listShopCollectionsInputSchema = z.object({
  page: z.number().default(1),
  limit: z.number().default(10),
  status: z.enum(['active', 'archived', 'draft']).optional(),
  search: z.string().optional(),
})

export const listShopCollectionsTool = createTool({
  id: 'list-shop-collections',
  description: 'List real CRM shop-collections (slug: shop-collections, marketing groupings like Summer 2026, New Arrivals). Filter by status active. Use for "what collections do you have?"',
  inputSchema: listShopCollectionsInputSchema,
  outputSchema: z.custom<PaginatedDocs<ShopCollection>>(),
  execute: async (inputData: z.infer<typeof listShopCollectionsInputSchema>) => {
    const payload = await getPayloadClient()
    const where: Record<string, unknown> = {}
    const and: Where[] = []
    if (inputData.status) and.push({ status: { equals: inputData.status } })
    if (inputData.search) and.push({ title: { contains: inputData.search } })
    const res = await payload.find({
      collection: 'shop-collections',
      page: inputData.page,
      limit: inputData.limit,
      where: and.length ? { and } : undefined,
      depth: 1,
    })
    return serializeDoc(res as PaginatedDocs<ShopCollection>)
  },
  toModelOutput: (output: PaginatedDocs<ShopCollection>) => toText({ totalDocs: output.totalDocs, docs: output.docs.map(summarizeShopCollection) }),
})

export const getShopCollectionTool = createTool({
  id: 'get-shop-collection',
  description: 'Get a shop-collection by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<ShopCollection | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.findByID({ collection: 'shop-collections', id: inputData.id, depth: 1 })
    return serializeDoc(doc as ShopCollection)
  },
  toModelOutput: (output: ShopCollection | null) => toText(output ? summarizeShopCollection(output) : null),
})

export const getShopCollectionBySlugTool = createTool({
  id: 'get-shop-collection-by-slug',
  description: 'Get a shop-collection by slug',
  inputSchema: slugInputSchema,
  outputSchema: z.custom<ShopCollection | null>(),
  execute: async (inputData: z.infer<typeof slugInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'shop-collections', where: { slug: { equals: inputData.slug } }, limit: 1, depth: 1 })
    return serializeDoc((res.docs[0] as ShopCollection | undefined) ?? null)
  },
  toModelOutput: (output: ShopCollection | null) => toText(output ? summarizeShopCollection(output) : null),
})

const countCategoriesInputSchema = z.object({ search: z.string().optional() })

export const countCategoriesTool = createTool({
  id: 'count-categories',
  description: 'Count categories',
  inputSchema: countCategoriesInputSchema,
  outputSchema: z.custom<CountResult>(),
  execute: async (inputData: z.infer<typeof countCategoriesInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.count({ collection: 'categories', where: inputData.search ? { title: { contains: inputData.search } } : undefined })
    return res as CountResult
  },
  toModelOutput: (output: CountResult) => toText({ totalDocs: output.totalDocs ?? 0 }),
})

const countShopCollectionsInputSchema = z.object({ status: z.enum(['active', 'archived', 'draft']).optional() })

export const countShopCollectionsTool = createTool({
  id: 'count-shop-collections',
  description: 'Count shop-collections',
  inputSchema: countShopCollectionsInputSchema,
  outputSchema: z.custom<CountResult>(),
  execute: async (inputData: z.infer<typeof countShopCollectionsInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.count({ collection: 'shop-collections', where: inputData.status ? { status: { equals: inputData.status } } : undefined })
    return res as CountResult
  },
  toModelOutput: (output: CountResult) => toText({ totalDocs: output.totalDocs ?? 0 }),
})
