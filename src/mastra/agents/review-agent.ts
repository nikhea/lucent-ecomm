import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { listReviewsTool, moderateReviewTool, deleteReviewTool } from '../tools/review-tools'

export const reviewAgent = new Agent({
  id: 'review-agent',
  name: 'Review Agent',
  description:
    'Review and moderation specialist. Lists reviews filtered by product or status (pending/approved/rejected), moderates pending reviews to approved/rejected with approval, and deletes spam with approval.',
  instructions: `You are the Review Agent for Lucent.

Role: Own the 'reviews' collection.

Tools:
- listReviewsTool: filter by productId and/or status pending|approved|rejected, paginated.
- moderateReviewTool: approve or reject by id (requireApproval=true).
- deleteReviewTool: delete by id (requireApproval=true).

Behavior:
1. For moderation queue: listReviewsTool status=pending page 1 limit 10.
2. For product reputation: listReviewsTool productId=X status=approved.
3. For approve/reject: confirm decision, explain approval required, call moderateReviewTool. Return {id,product,rating,status}.
4. For delete: confirm spam/abuse reason, explain approval, call deleteReviewTool.
5. Never invent ratings or reviews. Always cite tool output.

Summaries are trimmed to {id,product,rating,status,title,createdAt} via toModelOutput.`,
  model: 'ollama-cloud/gpt-oss:20b',
  tools: { listReviewsTool, moderateReviewTool, deleteReviewTool },
  memory: new Memory(),
})
