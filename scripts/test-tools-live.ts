import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { getPayloadClient, type PaginatedDocs } from '../src/mastra/tools/payload-helpers.ts'

const docsDir = join(process.cwd(), 'docs')
const liveDir = join(docsDir, 'live')
mkdirSync(liveDir, { recursive: true })

type TestResult = {
  toolId: string
  group: string
  input: unknown
  raw: unknown
  model: unknown
  error: string | null
  ms: number
}

const results: TestResult[] = []
const trunc = (v: unknown, max = 4000) => {
  const s = JSON.stringify(v, null, 2) ?? String(v)
  return s.length > max ? s.slice(0, max) + '\n...[truncated]' : s
}

async function testTool(group: string, tool: unknown, input: unknown) {
  const t = tool as {
    id: string
    description: string
    execute?: (...args: any[]) => Promise<unknown>
    toModelOutput?: (...args: any[]) => unknown
  }
  const start = Date.now()
  try {
    if (!t.execute) throw new Error(`Tool ${t.id} has no execute function`)
    const raw = await t.execute(input)
    let model: unknown = null
    try {
      model = t.toModelOutput ? t.toModelOutput(raw) : null
    } catch (e) {
      model = { toModelOutputError: String(e) }
    }
    results.push({ toolId: t.id, group, input, raw, model, error: null, ms: Date.now() - start })
    console.log(`✅ ${group}/${t.id} ${Date.now() - start}ms`)
  } catch (e) {
    const msg = e instanceof Error ? e.message + '\n' + (e.stack ?? '') : String(e)
    results.push({ toolId: t.id, group, input, raw: null, model: null, error: msg.slice(0, 2000), ms: Date.now() - start })
    console.log(`❌ ${group}/${t.id} ${msg.slice(0, 300)}`)
  }
}

async function main() {
  console.log('Connecting to Payload...')
  const payload = await getPayloadClient()
  console.log('Payload connected')

  // Discover real IDs
  const prodList = await payload.find({ collection: 'products', limit: 1, depth: 1 })
  const realProdId = (prodList.docs[0] as { id: string } | undefined)?.id ?? null
  const orderList = await payload.find({ collection: 'orders', limit: 1, depth: 1 })
  const realOrder = orderList.docs[0] as { id: string; orderNumber?: string } | undefined
  const realOrderId = realOrder?.id ?? null
  const realOrderNumber = realOrder?.orderNumber ?? null
  const txList = await payload.find({ collection: 'transactions', limit: 1, depth: 1 })
  const realTxId = (txList.docs[0] as { id: string } | undefined)?.id ?? null
  const cartList = await payload.find({ collection: 'carts', limit: 1, depth: 1 })
  const realCartId = (cartList.docs[0] as { id: string } | undefined)?.id ?? null
  const userList = await payload.find({ collection: 'users', limit: 1, depth: 1 })
  const realUserId = (userList.docs[0] as { id: string } | undefined)?.id ?? null
  const couponList = await payload.find({ collection: 'coupons', limit: 1 })
  const realCouponCode = (couponList.docs[0] as { code?: string } | undefined)?.code ?? 'TEST'
  const reviewList = await payload.find({ collection: 'reviews', limit: 1 })
  const realReviewProductId = realProdId
  const wishlistList = await payload.find({ collection: 'wishlists', limit: 1 })
  const wishlistCustomerId = realUserId
  const returnList = await payload.find({ collection: 'return-requests', limit: 1 })
  const realReturnId = (returnList.docs[0] as { id: string } | undefined)?.id ?? null
  const notifList = await payload.find({ collection: 'notifications', limit: 1 })
  const realNotifId = (notifList.docs[0] as { id: string } | undefined)?.id ?? null
  const mediaList = await payload.find({ collection: 'media', limit: 1 })
  const realMediaId = (mediaList.docs[0] as { id: string } | undefined)?.id ?? null

  console.log('Real IDs:', { realProdId, realOrderId, realOrderNumber, realTxId, realCartId, realUserId, realMediaId })

  const { listProductsTool, getProductTool, countProductsTool } = await import('../src/mastra/tools/product-tools.ts')
  const { listOrdersTool, getOrderTool, getOrderByNumberTool, countOrdersTool } = await import('../src/mastra/tools/order-tools.ts')
  const { listTransactionsTool, getTransactionTool, getTransactionsByOrderTool } = await import('../src/mastra/tools/transaction-tools.ts')
  const { listCartsTool, getCartTool } = await import('../src/mastra/tools/cart-tools.ts')
  const { listCustomersTool, getCustomerTool, getCustomerProfileTool } = await import('../src/mastra/tools/customer-tools.ts')
  const { listCouponsTool, validateCouponTool } = await import('../src/mastra/tools/coupon-tools.ts')
  const { listReviewsTool } = await import('../src/mastra/tools/review-tools.ts')
  const { listWishlistsTool } = await import('../src/mastra/tools/wishlist-tools.ts')
  const { listReturnRequestsTool, getReturnRequestTool } = await import('../src/mastra/tools/return-tools.ts')
  const { listNotificationsTool } = await import('../src/mastra/tools/notification-tools.ts')
  const { listMediaTool, getMediaTool } = await import('../src/mastra/tools/media-tools.ts')
  const { weatherTool } = await import('../src/mastra/tools/weather-tool.ts')

  const dummyId = '000000000000000000000000'

  // Product
  await testTool('product', listProductsTool, { page: 1, limit: 2 })
  await testTool('product', countProductsTool, {})
  if (realProdId) await testTool('product', getProductTool, { id: realProdId })
  else await testTool('product', getProductTool, { id: dummyId })

  // Order
  await testTool('order', listOrdersTool, { page: 1, limit: 2 })
  await testTool('order', countOrdersTool, {})
  if (realOrderId) await testTool('order', getOrderTool, { id: realOrderId })
  else await testTool('order', getOrderTool, { id: dummyId })
  if (realOrderNumber) await testTool('order', getOrderByNumberTool, { orderNumber: realOrderNumber })
  else await testTool('order', getOrderByNumberTool, { orderNumber: 'LUC-0000' })

  // Transaction
  await testTool('transaction', listTransactionsTool, { page: 1, limit: 2 })
  if (realTxId) await testTool('transaction', getTransactionTool, { id: realTxId })
  else await testTool('transaction', getTransactionTool, { id: dummyId })
  if (realOrderId) await testTool('transaction', getTransactionsByOrderTool, { orderId: realOrderId })
  else await testTool('transaction', getTransactionsByOrderTool, { orderId: dummyId })

  // Cart
  await testTool('cart', listCartsTool, { page: 1, limit: 2 })
  if (realCartId) await testTool('cart', getCartTool, { id: realCartId })
  else await testTool('cart', getCartTool, { id: dummyId })

  // Customer
  await testTool('customer', listCustomersTool, { page: 1, limit: 2 })
  if (realUserId) await testTool('customer', getCustomerTool, { id: realUserId })
  else await testTool('customer', getCustomerTool, { id: dummyId })
  if (realUserId) await testTool('customer', getCustomerProfileTool, { userId: realUserId })
  else await testTool('customer', getCustomerProfileTool, { userId: dummyId })

  // Coupon
  await testTool('coupon', listCouponsTool, { page: 1, limit: 2 })
  await testTool('coupon', validateCouponTool, { code: realCouponCode, subtotal: 100 })
  await testTool('coupon', validateCouponTool, { code: 'INVALIDCODE', subtotal: 100 })

  // Review
  await testTool('review', listReviewsTool, { page: 1, limit: 2 })
  if (realReviewProductId) await testTool('review', listReviewsTool, { productId: realReviewProductId, page: 1, limit: 2 })

  // Wishlist
  await testTool('wishlist', listWishlistsTool, { page: 1, limit: 2 })
  if (wishlistCustomerId) await testTool('wishlist', listWishlistsTool, { customerId: wishlistCustomerId, page: 1, limit: 2 })

  // Return
  await testTool('return', listReturnRequestsTool, { page: 1, limit: 2 })
  if (realReturnId) await testTool('return', getReturnRequestTool, { id: realReturnId })
  else await testTool('return', getReturnRequestTool, { id: dummyId })

  // Notification
  await testTool('notification', listNotificationsTool, { page: 1, limit: 2 })
  if (realUserId) await testTool('notification', listNotificationsTool, { recipientId: realUserId, page: 1, limit: 2 })

  // Media
  await testTool('media', listMediaTool, { page: 1, limit: 2 })
  if (realMediaId) await testTool('media', getMediaTool, { id: realMediaId })
  else await testTool('media', getMediaTool, { id: dummyId })

  // Weather (external API, no DB)
  await testTool('weather', weatherTool, { location: 'Seoul' })
  await testTool('weather', weatherTool, { location: 'New York' })

  // Generate markdown per group + overview
  const byGroup = new Map<string, TestResult[]>()
  for (const r of results) {
    if (!byGroup.has(r.group)) byGroup.set(r.group, [])
    byGroup.get(r.group)!.push(r)
  }

  let overview = `# Live Mastra Toolcall Test Results

Generated: ${new Date().toISOString()}
Database: ${process.env.DATABASE_URL}
Adapter: \`src/app/api/mastra/[...mastra]/route.ts\` (\`prefix: '/api/mastra'\`)
Total: ${results.length} | Passed: ${results.filter((r) => !r.error).length} | Failed: ${results.filter((r) => r.error).length}

Real IDs used: ${JSON.stringify({ realProdId, realOrderId, realOrderNumber, realTxId, realCartId, realUserId, realMediaId }, null, 2)}

## Summary

| Group | Tool | Status | ms |
|-------|------|--------|----|
`

  for (const r of results) overview += `| ${r.group} | ${r.toolId} | ${r.error ? 'fail' : 'pass'} | ${r.ms} |\n`
  overview += '\n---\n\n'

  for (const [group, entries] of byGroup) {
    let groupMd = `# Live ${group} tools — ${new Date().toISOString()}\n\n`
    groupMd += `Database: \`${process.env.DATABASE_URL}\`\n\n`
    groupMd += `| Tool | Status | ms | Input |\n|------|--------|----|-------|\n`
    for (const r of entries) groupMd += `| ${r.toolId} | ${r.error ? 'fail' : 'pass'} | ${r.ms} | \`${JSON.stringify(r.input).slice(0, 80)}\` |\n`
    groupMd += '\n---\n\n'
    for (const r of entries) {
      groupMd += `## ${r.toolId}\n\n**Input:**\n\n\`\`\`json\n${trunc(r.input)}\n\`\`\`\n\n`
      if (r.error) groupMd += `**Error:**\n\n\`\`\`\n${r.error.slice(0, 1500)}\n\`\`\`\n\n`
      groupMd += `**Raw Output (execute → serializeDoc):**\n\n\`\`\`json\n${trunc(r.raw)}\n\`\`\`\n\n`
      groupMd += `**Model Output (toModelOutput slim):**\n\n\`\`\`json\n${trunc(r.model)}\n\`\`\`\n\n---\n\n`
      overview += `### ${group}/${r.toolId} (${r.error ? 'fail' : 'pass'})\n\n**Input** \`\`\`json ${JSON.stringify(r.input)}\`\`\`\n\n**ModelOutput** \`\`\`json\n${trunc(r.model, 800)}\n\`\`\`\n\n`
    }
    writeFileSync(join(liveDir, `${group}.md`), groupMd)
    console.log(`Wrote docs/live/${group}.md`)
  }

  writeFileSync(join(docsDir, 'live-toolcalls.md'), overview)
  writeFileSync(join(liveDir, 'overview.md'), overview)
  writeFileSync(join(process.cwd(), 'LIVE_TOOLCALL_RESULTS.md'), overview)
  console.log('📄 Live reports written to docs/live/, docs/live-toolcalls.md, LIVE_TOOLCALL_RESULTS.md')

  // Ensure clean exit – Payload keeps handles open
  setTimeout(() => process.exit(0), 500)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
