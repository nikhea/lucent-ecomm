import { Agent } from '@mastra/core/agent'
import { subAgentModel } from './agents'

import { countProductsTool, getProductTool, listProductsTool } from '../tools/product-tools'

import { ToolSearchProcessor } from '@mastra/core/processors'
import { customerSupervisorMemory } from '../memory/customer.memory'
import { getCartTool, listCartsTool } from '../tools/cart-tools'

const toolSearch = new ToolSearchProcessor({
  tools: {
    listProductsTool,
    getProductTool,
    countProductsTool,
  },
  search: {
    topK: 5,
    // minScore: 0.1,
  },
})
export { subAgentModel }

export const customerSupervisorModel = 'ollama-cloud/gpt-oss:120b' as const

export const customerSupervisorAgent: Agent = new Agent({
  id: 'customer-supervisor-agent',
  name: 'Customer Supervisor',
  instructions: ``,
  model: customerSupervisorModel,
  tools: {
    listProductsTool,
    getProductTool,
    countProductsTool,
    listCartsTool,
    getCartTool,
  },
  memory: customerSupervisorMemory,
  // inputProcessors: [toolSearch],
})

// export const customerSupervisorAgent: Agent = new Agent({
//   id: 'customer-supervisor-agent',
//   name: 'Customer Supervisor',
//   // description:
//   //   'Shopper-facing supervisor for Lucent storefront. Routes customer/user requests to safe, read-mostly subagents (product browsing, order tracking, cart, wishlist, reviews, coupon validation, returns lookup, notifications, media) and synthesizes answers. Never performs admin mutations.',
//   requestContextSchema: customerSupervisorRequestContextSchema,
//   instructions: ``,
//   //   instructions: async ({ requestContext }) => {
//   //     const isAuthenticated = requestContext?.get('isAuthenticated') as boolean | undefined
//   //     const customerId = requestContext?.get('customerId') as string | null | undefined
//   //     const user = requestContext?.get('user') as
//   //       { id: string; email?: string | null; name?: string | null } | null | undefined
//   //     const crm = requestContext?.get('crm') as
//   //       { source?: string; locale?: string } | null | undefined
//   //     const authLine =
//   //       isAuthenticated && customerId
//   //         ? `Authenticated shopper: id=${customerId}${user?.email ? ` email=${user.email}` : ''}${user?.name ? ` name=${user.name}` : ''}. CRM context: ${crm ? JSON.stringify(crm) : 'storefront'}.`
//   //         : `Guest shopper (not authenticated). CRM context: ${crm ? JSON.stringify(crm) : 'storefront'}.`
//   //     return `You are the Customer Supervisor — the storefront concierge for Lucent shoppers.

//   // ${authLine}`
//   // },

//   model: customerSupervisorModel,
//   // agents: customerSubAgents,
//   memory: customerSupervisorMemory,
//   inputProcessors: [toolSearch],
// })
