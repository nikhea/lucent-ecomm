import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { listProductsTool, getProductTool, countProductsTool } from '../tools/product-tools'
import {
  listCategoriesTool,
  getCategoryTool,
  listShopCollectionsTool,
  getShopCollectionTool,
  getShopCollectionBySlugTool,
  countCategoriesTool,
  countShopCollectionsTool,
} from '../tools/catalog-tools'
import {
  listOrdersTool,
  getOrderTool,
  getOrderByNumberTool,
  countOrdersTool,
} from '../tools/order-tools'
import {
  listTransactionsTool,
  getTransactionTool,
  getTransactionsByOrderTool,
} from '../tools/transaction-tools'
import { listCartsTool, getCartTool, updateCartTool, deleteCartTool } from '../tools/cart-tools'
import { getCustomerTool, getCustomerProfileTool } from '../tools/customer-tools'
import { validateCouponTool } from '../tools/coupon-tools'
import { listReviewsTool } from '../tools/review-tools'
import { listWishlistsTool, toggleWishlistTool } from '../tools/wishlist-tools'
import { listReturnRequestsTool, getReturnRequestTool } from '../tools/return-tools'
import { listNotificationsTool, markNotificationReadTool } from '../tools/notification-tools'
import { listMediaTool, getMediaTool } from '../tools/media-tools'

export const subAgentModel = 'ollama-cloud/gpt-oss:20b' as const

export const productBrowserAgent: Agent = new Agent({
  id: 'customer-product-browser',
  name: 'Product Browser',
  description:
    'Customer-safe catalog browsing: products, categories, and shop-collections (marketing groupings). Search, paginate, fetch details, count. No create/update/delete.',
  instructions:
    'Browse the REAL CRM catalog only via tools. For "what categories/collections do you have?" you MUST call listCategoriesTool and listShopCollectionsTool (status=active) — never invent Electronics/Home etc. Use listShopCollectionsTool/getShopCollectionTool/getShopCollectionBySlugTool for marketing collections (Summer 2026, etc.), listCategoriesTool/getCategoryTool for permanent categories. Use listProductsTool/getProductTool/countProductsTool for products. Always ground answer in tool JSON; if no docs, say none found.',
  model: subAgentModel,
  tools: {
    listProductsTool,
    getProductTool,
    countProductsTool,
    listCategoriesTool,
    getCategoryTool,
    listShopCollectionsTool,
    getShopCollectionTool,
    getShopCollectionBySlugTool,
    countCategoriesTool,
    countShopCollectionsTool,
  },
  memory: new Memory(),
})

export const orderLookupAgent: Agent = new Agent({
  id: 'customer-order-lookup',
  name: 'Order Lookup',
  description:
    'Customer-safe order lookup: list own orders, fetch by ID/orderNumber, count. No status updates or deletes.',
  instructions:
    'Help shoppers track orders. Use listOrdersTool, getOrderTool, getOrderByNumberTool, countOrdersTool. Never update orders.',
  model: subAgentModel,
  tools: { listOrdersTool, getOrderTool, getOrderByNumberTool, countOrdersTool },
  memory: new Memory(),
})

export const transactionLookupAgent: Agent = new Agent({
  id: 'customer-transaction-lookup',
  name: 'Transaction Lookup',
  description: 'Customer-safe payment lookup: list, get by ID, get by order. No status changes.',
  instructions:
    'Show payment status for shoppers. Use listTransactionsTool, getTransactionTool, getTransactionsByOrderTool. Never update.',
  model: subAgentModel,
  tools: { listTransactionsTool, getTransactionTool, getTransactionsByOrderTool },
  memory: new Memory(),
})

export const cartHelperAgent: Agent = new Agent({
  id: 'customer-cart-helper',
  name: 'Cart Helper',
  description:
    'Shopping cart helper for shoppers: list, get, update items, delete own cart with approval. Auto-scoped to requestContext customerId.',
  instructions:
    'You are already authenticated via requestContext (customerId/isAuthenticated). NEVER refuse with "I don\'t have permission" or "you need to sign in" when isAuthenticated=true — you ARE signed in. For "whats in my cart" just call listCartsTool (no args needed, it auto-scopes to requestContext customerId) and then getCartTool if needed. For active vs purchased, filter by status in your summary; if no active cart, say so and list purchased carts with ids. Use updateCartTool/deleteCartTool only with explicit cart id and confirm.',
  model: subAgentModel,
  tools: { listCartsTool, getCartTool, updateCartTool, deleteCartTool },
  memory: new Memory(),
})

export const customerProfileAgent: Agent = new Agent({
  id: 'customer-profile-helper',
  name: 'Customer Profile Helper',
  description:
    'Customer-safe profile lookup: get user by ID and extended customer-profile. Auto-scoped to requestContext.',
  instructions:
    'You are already authenticated via requestContext. For "who am I?" just call getCustomerTool with the requestContext customerId and getCustomerProfileTool — do NOT refuse or mask email artificially; the supervisor will redact if needed. Never list all users.',
  model: subAgentModel,
  tools: { getCustomerTool, getCustomerProfileTool },
  memory: new Memory(),
})

export const couponValidatorAgent: Agent = new Agent({
  id: 'customer-coupon-validator',
  name: 'Coupon Validator',
  description: 'Validates coupon codes against a subtotal for shoppers. No coupon management.',
  instructions:
    'Validate promo codes. Use validateCouponTool with code and subtotal. Explain valid/reason and discount.',
  model: subAgentModel,
  tools: { validateCouponTool },
  memory: new Memory(),
})

export const reviewBrowserAgent: Agent = new Agent({
  id: 'customer-review-browser',
  name: 'Review Browser',
  description: 'Browse approved reviews by product or generally. No moderation.',
  instructions:
    'Show shoppers product reviews. Use listReviewsTool filtered to approved unless asked otherwise. Never moderate.',
  model: subAgentModel,
  tools: { listReviewsTool },
  memory: new Memory(),
})

export const wishlistHelperAgent: Agent = new Agent({
  id: 'customer-wishlist-helper',
  name: 'Wishlist Helper',
  description: 'Manages shopper wishlists: list and toggle products with approval.',
  instructions:
    'Manage wishlists. Use listWishlistsTool and toggleWishlistTool. Require customerId and productId for toggle.',
  model: subAgentModel,
  tools: { listWishlistsTool, toggleWishlistTool },
  memory: new Memory(),
})

export const returnLookupAgent: Agent = new Agent({
  id: 'customer-return-lookup',
  name: 'Return Lookup',
  description: 'Customer-safe return lookup: list and get return requests. No status updates.',
  instructions:
    'Help shoppers check return status. Use listReturnRequestsTool and getReturnRequestTool. Never update status.',
  model: subAgentModel,
  tools: { listReturnRequestsTool, getReturnRequestTool },
  memory: new Memory(),
})

export const notificationHelperAgent: Agent = new Agent({
  id: 'customer-notification-helper',
  name: 'Notification Helper',
  description: 'Shopper notifications: list by recipient and mark as read.',
  instructions:
    'Manage shopper notifications. Use listNotificationsTool and markNotificationReadTool. Never create notifications.',
  model: subAgentModel,
  tools: { listNotificationsTool, markNotificationReadTool },
  memory: new Memory(),
})

export const mediaBrowserAgent: Agent = new Agent({
  id: 'customer-media-browser',
  name: 'Media Browser',
  description: 'Browse store media metadata for shoppers: list and get. No alt updates.',
  instructions: 'Show media assets. Use listMediaTool and getMediaTool. Never update.',
  model: subAgentModel,
  tools: { listMediaTool, getMediaTool },
  memory: new Memory(),
})

export const customerSubAgents: Record<string, Agent> = {
  productBrowserAgent,
  orderLookupAgent,
  transactionLookupAgent,
  cartHelperAgent,
  customerProfileAgent,
  couponValidatorAgent,
  reviewBrowserAgent,
  wishlistHelperAgent,
  returnLookupAgent,
  notificationHelperAgent,
  mediaBrowserAgent,
}
