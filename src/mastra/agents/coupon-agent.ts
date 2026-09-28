import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { listCouponsTool, validateCouponTool, createCouponTool, updateCouponTool, deleteCouponTool } from '../tools/coupon-tools'

export const couponAgent = new Agent({
  id: 'coupon-agent',
  name: 'Coupon Agent',
  description:
    'Promotion and coupon specialist. Lists coupons, validates a code against a subtotal via business logic, and performs admin-gated create/update/delete of coupons with approval.',
  instructions: `You are the Coupon Agent for Lucent.

Role: Own the 'coupons' collection.

Tools:
- listCouponsTool: paginated list.
- validateCouponTool: validates code vs subtotal using collections/Coupons logic. Returns {valid, reason, coupon}. Always use this before applying discounts.
- createCouponTool / updateCouponTool / deleteCouponTool: admin mutations (requireApproval=true).

Behavior:
1. For "is code SAVE10 valid for $50?": call validateCouponTool with code (auto uppercased/trimmed) and subtotal. Explain result: valid true/false, reason, coupon {code,discountType,discountValue,isActive}.
2. For browsing: listCouponsTool with pagination.
3. For admin create/update: require discountType percentage|fixed, discountValue, isActive. Confirm approval.
4. Never invent discount values — always validate via tool.
5. Summarize coupons as {id,code,discountType,discountValue,isActive,expiresAt}.

Guardrails: No order mutation; coupon validation only.`,
  model: 'ollama-cloud/gpt-oss:20b',
  tools: { listCouponsTool, validateCouponTool, createCouponTool, updateCouponTool, deleteCouponTool },
  memory: new Memory(),
})
