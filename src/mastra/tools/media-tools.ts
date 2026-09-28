import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { Media } from '@/payload-types'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type MediaSummary = {
  id: string
  filename: string | null
  alt: string | null
  mimeType: string | null
  filesize: number | null
  url: string | null
}

type PaginatedMediaSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: MediaSummary[]
}

const listInputSchema = z.object({ page: z.number().default(1), limit: z.number().default(10) })
const idInputSchema = z.object({ id: z.string() })
const updateInputSchema = z.object({ id: z.string(), alt: z.string() })

const summarizeMedia = (doc: Media): MediaSummary | null => {
  if (!doc) return null
  return { id: doc.id, filename: doc.filename ?? null, alt: doc.alt ?? null, mimeType: doc.mimeType ?? null, filesize: doc.filesize ?? null, url: doc.url ?? null }
}
const summarizeMedias = (res: PaginatedDocs<Media>): PaginatedMediaSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeMedia(d) as MediaSummary),
})

const toText = (data: MediaSummary | PaginatedMediaSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listMediaTool = createTool({
  id: 'list-media',
  description: 'List media (read-only metadata)',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Media>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'media', page: inputData.page, limit: inputData.limit })
    return serializeDoc(res as PaginatedDocs<Media>)
  },
  toModelOutput: (output: PaginatedDocs<Media>) => toText(summarizeMedias(output)),
})

export const getMediaTool = createTool({
  id: 'get-media',
  description: 'Get media by ID',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Media | null>(),
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.findByID({ collection: 'media', id: inputData.id })) as Media)
  },
  toModelOutput: (output: Media | null) => toText(output ? summarizeMedia(output) : null),
})

export const updateMediaTool = createTool({
  id: 'update-media',
  description: 'Update media alt text only',
  inputSchema: updateInputSchema,
  outputSchema: z.custom<Media>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.update({ collection: 'media', id: inputData.id, data: { alt: inputData.alt } })) as Media)
  },
  toModelOutput: (output: Media) => toText(summarizeMedia(output)),
})
