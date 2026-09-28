import { Memory } from '@mastra/memory'
import z from 'zod'

export const customerSupervisorRequestContextSchema = z.object({
  customerId: z.string().nullable().optional(),
  isAuthenticated: z.boolean().optional(),
  user: z
    .object({
      id: z.string(),
      email: z.string().nullable().optional(),
      name: z.string().nullable().optional(),
      role: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  crm: z
    .object({
      source: z.string().optional(),
      locale: z.string().optional(),
      timestamp: z.string().optional(),
    })
    .nullable()
    .optional(),
})

export const customerSupervisorWorkingMemoryTemplate = `# Customer Shopper Profile
- **customerId**:
- **email**:
- **preferences** (sizes, categories, price range):
- **cartId / wishlist**:
- **lastOrderNumber / orderStatus**:
- **activeCoupon / discount**:
- **openReturns / notifications**:
`

export const customerSupervisorMemory = new Memory({
  options: {
    lastMessages: 20,
    // workingMemory: {
    //   enabled: true,
    //   scope: 'resource',
    //   template: customerSupervisorWorkingMemoryTemplate,
    // },
    // observationalMemory: {
    //   enabled: true,
    //   scope: 'resource',
    //   observation: {
    //     model: 'nvidia/nemotron-3-nano-30b-a3b',
    //     messageTokens: 20000,
    //     manageWorkingMemory: true,
    //   },
    //   reflection: {
    //     model: 'nvidia/nemotron-3-nano-30b-a3b',
    //     observationTokens: 40000,
    //   },
    // },
  },
})
