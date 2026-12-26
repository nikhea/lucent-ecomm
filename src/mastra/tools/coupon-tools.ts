import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import type { Coupon } from '@/payload-types'
import { getPayloadClient, serializeDoc, type PaginatedDocs } from './payload-helpers'

type CouponSummary = {
  id: string
  code: string | null
  discountType: string | null
  discountValue: number | null
  isActive: boolean | null
  expiresAt: string | null
}

type PaginatedCouponSummary = {
  totalDocs: number
  page: number
  limit: number
  totalPages: number
  docs: CouponSummary[]
}

type ValidateResult = { valid: boolean; reason: string | null; coupon: Coupon | null }

const listInputSchema = z.object({ page: z.number().default(1), limit: z.number().default(10) })
const validateInputSchema = z.object({ code: z.string(), subtotal: z.number() })
const createInputSchema = z.object({
  code: z.string(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number(),
  isActive: z.boolean().default(true),
})
const updateInputSchema = z.object({
  id: z.string(),
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
})
const idInputSchema = z.object({ id: z.string() })

const summarizeCoupon = (doc: Coupon): CouponSummary | null => {
  if (!doc) return null
  return { id: doc.id, code: doc.code ?? null, discountType: doc.discountType ?? null, discountValue: doc.discountValue ?? null, isActive: doc.isActive ?? null, expiresAt: doc.expiresAt ?? null }
}
const summarizeCoupons = (res: PaginatedDocs<Coupon>): PaginatedCouponSummary => ({
  totalDocs: res.totalDocs,
  page: res.page,
  limit: res.limit,
  totalPages: res.totalPages,
  docs: res.docs.map((d) => summarizeCoupon(d) as CouponSummary),
})

const toCouponText = (data: CouponSummary | PaginatedCouponSummary | null) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})
const toValidateText = (data: { valid: boolean; reason: string | null; coupon: CouponSummary | null }) => ({
  type: 'content' as const,
  value: [{ type: 'text' as const, text: JSON.stringify(data) }],
})

export const listCouponsTool = createTool({
  id: 'list-coupons',
  description: 'List coupons',
  inputSchema: listInputSchema,
  outputSchema: z.custom<PaginatedDocs<Coupon>>(),
  execute: async (inputData: z.infer<typeof listInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'coupons', page: inputData.page, limit: inputData.limit })
    return serializeDoc(res as PaginatedDocs<Coupon>)
  },
  toModelOutput: (output: PaginatedDocs<Coupon>) => toCouponText(summarizeCoupons(output)),
})

export const validateCouponTool = createTool({
  id: 'validate-coupon',
  description: 'Validate a coupon code against a subtotal',
  inputSchema: validateInputSchema,
  outputSchema: z.custom<ValidateResult>(),
  execute: async (inputData: z.infer<typeof validateInputSchema>) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'coupons',
      where: { code: { equals: inputData.code.toUpperCase().replace(/\s/g, '') } },
      limit: 1,
    })
    const coupon = res.docs[0] as Coupon | undefined
    if (!coupon) return { valid: false, reason: 'Coupon not found', coupon: null } satisfies ValidateResult
    const { validateCoupon } = await import('@/collections/Coupons')
    const result = await validateCoupon(
      {
        ...coupon,
        isActive: coupon.isActive ?? false,
        usedCount: coupon.usedCount ?? 0,
        applicableProducts: coupon.applicableProducts ?? undefined,
        applicableCategories: coupon.applicableCategories ?? undefined,
      },
      inputData.subtotal,
    )
    return { valid: result === true, reason: result === true ? null : (result as string), coupon: serializeDoc(coupon) } satisfies ValidateResult
  },
  toModelOutput: (output: ValidateResult) =>
    toValidateText({
      valid: output.valid ?? false,
      reason: output.reason ?? null,
      coupon: output.coupon ? (summarizeCoupon(output.coupon) as CouponSummary) : null,
    }),
})

export const createCouponTool = createTool({
  id: 'create-coupon',
  description: 'Create a coupon',
  inputSchema: createInputSchema,
  outputSchema: z.custom<Coupon>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof createInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.create({ collection: 'coupons', data: inputData })) as Coupon)
  },
  toModelOutput: (output: Coupon) => toCouponText(summarizeCoupon(output)),
})

export const updateCouponTool = createTool({
  id: 'update-coupon',
  description: 'Update a coupon',
  inputSchema: updateInputSchema,
  outputSchema: z.custom<Coupon>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof updateInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.update({ collection: 'coupons', id: inputData.id, data: inputData.data })) as Coupon)
  },
  toModelOutput: (output: Coupon) => toCouponText(summarizeCoupon(output)),
})

export const deleteCouponTool = createTool({
  id: 'delete-coupon',
  description: 'Delete a coupon',
  inputSchema: idInputSchema,
  outputSchema: z.custom<Coupon>(),
  requireApproval: true,
  execute: async (inputData: z.infer<typeof idInputSchema>) => {
    const payload = await getPayloadClient()
    return serializeDoc((await payload.delete({ collection: 'coupons', id: inputData.id })) as Coupon)
  },
  toModelOutput: (output: Coupon) => ({
    type: 'content' as const,
    value: [{ type: 'text' as const, text: JSON.stringify({ deleted: true, id: output.id ?? null }) }],
  }),
})
