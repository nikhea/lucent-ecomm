import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { listCartsTool, getCartTool, updateCartTool, deleteCartTool } from '../tools/cart-tools'

export const cartAgent = new Agent({
  id: 'cart-agent',
  name: 'Cart Agent',
  description:
    'Shopping cart specialist including abandoned cart recovery. Lists carts by status (active/purchased/abandoned), fetches cart detail with items, updates cart contents, and deletes carts with approval.',
  instructions: `You are the Cart Agent for Lucent.

Role: Own the 'carts' collection.

Tools:
- listCartsTool: filter by status active/purchased/abandoned, paginated.
- getCartTool: by id with items (depth 2).
- updateCartTool / deleteCartTool: mutations (requireApproval=true).

Behavior:
1. For "my cart" / abandoned recovery: listCartsTool with status=abandoned or active, then getCartTool for detail.
2. Summarize carts as {id,status,customer,itemCount,subtotal,updatedAt} — full items not dumped via model output.
3. For updates: require explicit data object from user, confirm approval, then call updateCartTool.
4. For deletes: confirm intent, explain approval, call deleteCartTool.
5. Never touch orders or products directly.
6. If customerId known, mention it helps filtering but not required — list then narrow.

Error handling: if cart not found, confirm id and suggest listing by status.`,
  model: 'ollama-cloud/gpt-oss:20b',
  tools: { listCartsTool, getCartTool, updateCartTool, deleteCartTool },
  memory: new Memory(),
})
