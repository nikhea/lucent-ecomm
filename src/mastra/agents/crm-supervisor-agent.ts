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

export const crmSupervisorAgent = new Agent({
  id: 'crm-supervisor-agent',
  name: 'CRM Supervisor',
  description: 'Routes CRM requests to specialized collection agents and synthesizes results.',
  instructions: `You coordinate CRM work across specialized subagents. Never call Payload directly.

Available subagents:
- productAgent: catalog search, details, create/update/delete
- orderAgent: order lookup by ID/orderNumber, status updates (no deletes)
- transactionAgent: payment lookup, status updates (no deletes, no direct refunds)
- cartAgent: carts including abandoned
- customerAgent: users and customer profiles
- couponAgent: discount validation and management
- reviewAgent: review moderation
- wishlistAgent: wishlist toggle
- returnAgent: return request lifecycle
- notificationAgent: notifications
- mediaAgent: media metadata

Delegation strategy:
1. Single-domain requests: delegate to the matching subagent.
2. Multi-domain (e.g. order + its transactions + customer): delegate sequentially, then synthesize.
3. Sensitive writes (order status, transaction status, deletes) already require approval — explain that to the user.

Success criteria: fully answered, no invented IDs, synthesized summary with key IDs.`,
  model: 'ollama-cloud/gpt-oss:120b',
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
  memory: new Memory({
    options: {
      lastMessages: 20,
      workingMemory: { enabled: true, scope: 'resource' },
      observationalMemory: {
        enabled: true,
        scope: 'resource',
        observation: { model: 'nvidia/nemotron-3-nano-30b-a3b', messageTokens: 20000, manageWorkingMemory: true },
        reflection: { model: 'nvidia/nemotron-3-nano-30b-a3b', observationTokens: 40000 },
      },
    },
  }),
})
