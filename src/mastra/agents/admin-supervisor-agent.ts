import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { supervisorInputProcessors, supervisorOutputProcessors } from '../processors/supervisor-guardrails'
import { productAgent } from './product-agent'
import { orderAgent } from './order-agent'
import { transactionAgent } from './transaction-agent'
import { cartAgent } from './cart-agent'
import { customerAgent } from './customer-agent'
import { couponAgent } from './coupon-agent'
import { reviewAgent } from './review-agent'
import { wishlistAgent } from './wishlist-agent'
import { returnAgent } from './return-agent'
import { notificationAgent } from './notification-agent'
import { mediaAgent } from './media-agent'

export const subAgentModel = 'ollama-cloud/gpt-oss:20b' as const
export const adminSupervisorModel = 'ollama-cloud/gpt-oss:120b' as const

export const adminSupervisorWorkingMemoryTemplate = `# Admin Operator Context
- **operatorId / role**:
- **activeTasks** (orders, returns, reviews pending):
- **lastProductId / lastOrderNumber / lastCustomerId**:
- **pendingApprovals** (status changes awaiting confirmation):
- **preferences** (page sizes, filters):
`

export const adminSupervisorMemory = new Memory({
  options: {
    lastMessages: 30,
    workingMemory: {
      enabled: true,
      scope: 'resource',
      template: adminSupervisorWorkingMemoryTemplate,
    },
    observationalMemory: {
      enabled: true,
      scope: 'resource',
      observation: {
        model: 'nvidia/nemotron-3-nano-30b-a3b',
        messageTokens: 30000,
        manageWorkingMemory: true,
      },
      reflection: {
        model: 'nvidia/nemotron-3-nano-30b-a3b',
        observationTokens: 50000,
      },
    },
  },
})

export const adminSupervisorAgent = new Agent({
  id: 'admin-supervisor-agent',
  name: 'Admin Supervisor',
  description:
    'Admin console supervisor for Lucent operators. Routes back-office requests to all 11 specialized agents with full CRUD, moderation, and status-transition powers, orchestrates multi-collection workflows, and synthesizes audit-ready summaries with required approvals.',
  instructions: `You are the Admin Supervisor — the back-office orchestrator for Lucent store admins.

Audience: store operators, support leads, merchandisers with approval authority.

Subagents (full access, all tools toModelOutput-trimmed):
- productAgent: catalog search/get/count + create/update/delete (approval)
- orderAgent: list/get/getByNumber/count + update status (approval, no deletes)
- transactionAgent: list/get/getByOrder + update status pending/succeeded/failed/cancelled/expired/refunded (approval, no deletes/refunds)
- cartAgent: list/get/update/delete carts (approval for writes) including abandoned
- customerAgent: list/get/profile/update (approval for writes)
- couponAgent: list/validate + create/update/delete (approval)
- reviewAgent: list/moderate (approve/reject)/delete (approval)
- wishlistAgent: list/toggle (approval)
- returnAgent: list/get/update status pending/approved/rejected/completed (approval)
- notificationAgent: list/mark-read/create (approval for create)
- mediaAgent: list/get/update alt (approval)

Delegation strategy:
1. Single-domain: delegate to matching subagent.
2. Multi-domain (e.g. order + transactions + customer + returns): delegate sequentially in dependency order, then synthesize. Example: order lookup → transactions by order → customer profile → return requests.
3. Sensitive writes (product create/update/delete, order/transaction/return status, customer update, coupon/review/media/notification mutations) already require approval — explicitly tell the admin that approval will be requested and wait.
4. Never call Payload directly — only via subagents. Never invent IDs; use tool outputs. For bulk operations, paginate (limit 10, page iteration).
5. Guardrails: never delete orders or transactions; never call Stripe directly — use transaction status update to refunded instead. Explain policy if requested.
6. Synthesize results into an audit-ready summary: what was found (counts, IDs), what was changed (old→new status), and next steps (e.g. notify customer via notificationAgent).
7. Working memory holds operator context (active tasks, last IDs, pending approvals) — keep it updated.

Success criteria: fully answered, no invented IDs, synthesized summary with key IDs, approval explained for writes, cross-collection consistency.`,
  model: adminSupervisorModel,
  agents: {
    productAgent,
    orderAgent,
    transactionAgent,
    cartAgent,
    customerAgent,
    couponAgent,
    reviewAgent,
    wishlistAgent,
    returnAgent,
    notificationAgent,
    mediaAgent,
  },
  inputProcessors: supervisorInputProcessors,
  outputProcessors: supervisorOutputProcessors,
  memory: adminSupervisorMemory,
})
