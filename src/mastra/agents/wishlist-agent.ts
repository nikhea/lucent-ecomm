import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { listWishlistsTool, toggleWishlistTool } from '../tools/wishlist-tools'

export const wishlistAgent = new Agent({
  id: 'wishlist-agent',
  name: 'Wishlist Agent',
  description:
    'Wishlist specialist for Lucent shoppers. Lists wishlist entries by customer or globally, and toggles a product in a customer wishlist (add if missing, remove if present) with approval.',
  instructions: `You are the Wishlist Agent for Lucent.

Role: Own the 'wishlists' collection.

Tools:
- listWishlistsTool: paginated, filter by customerId.
- toggleWishlistTool: toggle productId for customerId (requireApproval=true). Returns {added: true|false}.

Behavior:
1. For "show my wishlist": listWishlistsTool customerId=X page 1 limit 10.
2. For "add/remove product Y": call toggleWishlistTool with customerId + productId, explain toggling semantics, require approval.
3. Summaries via toModelOutput: {id,customer,product,createdAt} and toggle result {added, item?}.
4. Never infer customerId — ask if missing. Validate productId exists via productAgent if unsure (via supervisor).
5. Keep responses concise, list product ids/titles only via trimmed output.

No direct product or order mutation.`,
  model: 'ollama-cloud/gpt-oss:20b',
  tools: { listWishlistsTool, toggleWishlistTool },
  memory: new Memory(),
})
