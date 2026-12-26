import type { Product } from '@/payload-types'
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import {
  getPayloadClient,
  serializeDoc,
  type CountResult,
  type PaginatedDocs,
} from './payload-helpers'

type ProductSummary = {
  id: string
  title: string
  priceInUSD: number | null
  sku: string | null
  stock: number | null
}

type PaginatedProductSummary = {
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  hasNextPage: boolean
  hasPrevPage: boolean
  docs: ProductSummary[]
}

const listInputSchema = z.object({
  search: z.string().optional(),
  page: z.number().default(1),
  limit: z.number().default(10),
})

const idInputSchema = z.object({ id: z.string() })

const createInputSchema = z.object({
  title: z.string(),
  priceInUSD: z.number(),
  sku: z.string().optional(),
})

const updateInputSchema = z.object({
  id: z.string(),
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
})

const countInputSchema = z.object({ search: z.string().optional() })

const summarizeProduct = (doc: Product): ProductSummary => ({
  id: doc.id,
  title: doc.title,
  priceInUSD: doc.priceInUSD ?? null,
  sku: doc.sku ?? null,
  stock: doc.inventory ?? null,
})

const summarizePaginated = (res: PaginatedDocs<Product>): PaginatedProductSummary => ({
  totalDocs: res.totalDocs,
  totalPages: res.totalPages,
  page: res.page,
  limit: res.limit,
  hasNextPage: res.hasNextPage,
  hasPrevPage: res.hasPrevPage,
  docs: res.docs.map(summarizeProduct),
})

const toTextOutput = (
  data:
    | ProductSummary
    | PaginatedProductSummary
    | CountResult
    | { deleted: boolean; id: string; title: string | null }
    | null,
) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listProductsTool = createTool({
  id: 'list-products',
  description: 'List/search products with pagination',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Product>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'products',
      page: inputData.page,
      limit: inputData.limit,
      where: inputData.search ? { title: { contains: inputData.search } } : undefined,
      depth: 1,
    })
    const product = serializeDoc(res as PaginatedDocs<Product>)
    console.log('listProductsTool.execute: product', product)
    return product
  },
  toModelOutput: (output: PaginatedDocs<Product>) => toTextOutput(summarizePaginated(output)),
})

export const getProductTool = createTool({
  id: 'get-product',
  description: 'Get a product by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Product | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.findByID({ collection: 'products', id: inputData.id, depth: 2 })
    const product = serializeDoc(doc as Product)
    console.log('getProductTool.execute: product', product)
    return product
  },
  toModelOutput: (output: Product | null) => toTextOutput(output ? summarizeProduct(output) : null),
})

export const createProductTool = createTool({
  id: 'create-product',
  description: 'Create a product',
  inputSchema: createInputSchema,
  outputSchema: z.custom<Product>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof createInputSchema>) => {
    const payload = await getPayloadClient()
    const slug = inputData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const doc = await payload.create({ collection: 'products', data: { ...inputData, slug }, draft: false })
    const product = serializeDoc(doc as Product)
    console.log('createProductTool.execute: product', product)
    return product
  },
  toModelOutput: (output: Product) => toTextOutput(summarizeProduct(output)),
})

export const updateProductTool = createTool({
  id: 'update-product',
  description: 'Update a product by ID',
  inputSchema: updateInputSchema,
  outputSchema: z.custom<Product>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.update({
      collection: 'products',
      id: inputData.id,
      data: inputData.data,
    })
    return serializeDoc(doc as Product)
  },
  toModelOutput: (output: Product) => toTextOutput(summarizeProduct(output)),
})

export const deleteProductTool = createTool({
  id: 'delete-product',
  description: 'Delete a product by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Product>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    const doc = await payload.delete({ collection: 'products', id: inputData.id })
    return serializeDoc(doc as Product)
  },
  toModelOutput: (output: Product) =>
    toTextOutput({ deleted: true, id: output.id, title: output.title ?? null }),
})

export const countProductsTool = createTool({
  id: 'count-products',
  description: 'Count products',
  inputSchema: countInputSchema,
  outputSchema: z.custom<CountResult>(),
  execute: async (inputData: z.infer<typeof countInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.count({
      collection: 'products',
      where: inputData.search ? { title: { contains: inputData.search } } : undefined,
    })
    return res as CountResult
  },
  toModelOutput: (output: CountResult) => toTextOutput({ totalDocs: output.totalDocs ?? 0 }),
})
