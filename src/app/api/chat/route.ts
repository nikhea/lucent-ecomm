import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { handleChatStream } from '@mastra/ai-sdk'
import { createUIMessageStreamResponse } from 'ai'
import { RequestContext, MASTRA_RESOURCE_ID_KEY, MASTRA_THREAD_ID_KEY } from '@mastra/core/request-context'
import { mastra } from '@/mastra'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const body = await req.json()

  const payload = await getPayload({ config: configPromise })
  let user: { id: string; email?: string | null; name?: string | null; roles?: string[] | string | null } | null = null
  try {
    const auth = await payload.auth({ headers: req.headers as unknown as Headers })
    if (auth?.user) {
      const u = auth.user as unknown as { id: string; email?: string; name?: string; roles?: unknown }
      user = {
        id: String(u.id),
        email: (u.email as string | undefined) ?? null,
        name: (u.name as string | undefined) ?? null,
        roles: Array.isArray(u.roles) ? (u.roles as string[]) : (u.roles as string | null) ?? null,
      }
    }
  } catch {}

  const isAuthenticated = !!user?.id
  const customerId = user?.id ?? null
  const role = Array.isArray(user?.roles) ? user.roles[0] ?? null : (user?.roles as string | null) ?? null

  const rawBody = body as Record<string, unknown>
  const maybeThreadId =
    (rawBody.threadId as string | undefined) ??
    ((rawBody.thread as Record<string, unknown> | undefined)?.id as string | undefined) ??
    ((rawBody.memory as Record<string, unknown> | undefined)?.thread as string | undefined) ??
    (rawBody.id as string | undefined)
  const threadId = typeof maybeThreadId === 'string' && maybeThreadId.length > 0 ? maybeThreadId : crypto.randomUUID()
  const resourceId = customerId ?? `guest-${threadId}`

  const requestContext = new RequestContext()
  requestContext.set(MASTRA_RESOURCE_ID_KEY as unknown as never, resourceId as never)
  requestContext.set(MASTRA_THREAD_ID_KEY as unknown as never, threadId as never)
  requestContext.set('customerId' as unknown as never, customerId as never)
  requestContext.set('isAuthenticated' as unknown as never, isAuthenticated as never)
  requestContext.set(
    'user' as unknown as never,
    (user ? { id: customerId!, email: user.email ?? null, name: user.name ?? null, role } : null) as never,
  )
  requestContext.set(
    'crm' as unknown as never,
    {
      source: 'storefront',
      locale: req.headers.get('accept-language')?.split(',')[0]?.trim() ?? 'en',
      timestamp: new Date().toISOString(),
    } as never,
  )

  const paramsWithMemory = {
    ...body,
    memory: { thread: threadId, resource: resourceId },
    requestContext,
  } as unknown as Parameters<typeof handleChatStream>[0]['params']

  const stream = await handleChatStream({
    mastra,
    agentId: 'customer-supervisor-agent',
    params: paramsWithMemory,
  })

  return createUIMessageStreamResponse({ stream })
}
