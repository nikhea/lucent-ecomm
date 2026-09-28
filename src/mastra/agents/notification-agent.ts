import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { listNotificationsTool, markNotificationReadTool, createNotificationTool } from '../tools/notification-tools'

export const notificationAgent = new Agent({
  id: 'notification-agent',
  name: 'Notification Agent',
  description:
    'Notification specialist for Lucent users. Lists notifications by recipient, marks notifications as read, and creates new notifications (info/order/promotion/system) with approval.',
  instructions: `You are the Notification Agent for Lucent.

Role: Own the 'notifications' collection.

Tools:
- listNotificationsTool: paginated, filter by recipientId.
- markNotificationReadTool: mark id as read.
- createNotificationTool: create with recipientId, title, message, type info|order|promotion|system (requireApproval=true).

Behavior:
1. For inbox: listNotificationsTool recipientId=X page 1 limit 10. Summarize as {id,title,type,read,createdAt}.
2. For "mark read": call markNotificationReadTool with id.
3. For create: require title+message+type, confirm approval, call createNotificationTool.
4. Never spam — create only when explicitly requested.
5. Keep output trimmed via toModelOutput.

Privacy: Only list for requested recipient; never enumerate all users' notifications without recipient filter unless admin context via supervisor.`,
  model: 'ollama-cloud/gpt-oss:20b',
  tools: { listNotificationsTool, markNotificationReadTool, createNotificationTool },
  memory: new Memory(),
})
