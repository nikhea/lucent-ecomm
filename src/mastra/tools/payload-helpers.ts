import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const getPayloadClient = async () => getPayload({ config: configPromise })

export type PaginatedDocs<T> = {
  docs: T[]
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  hasNextPage: boolean
  hasPrevPage: boolean
  pagingCounter: number
}

export type CountResult = { totalDocs: number }

export const serializeDoc = <T>(doc: T): T => JSON.parse(JSON.stringify(doc))

export const toTextOutput = <T extends Record<string, string | number | boolean | null | object> | null>(data: T) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})
