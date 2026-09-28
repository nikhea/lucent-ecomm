# Live Mastra Toolcall Test Results

Generated: 2026-09-14T12:07:37.611Z
Database: mongodb://127.0.0.1/lucent
Adapter: `src/app/api/mastra/[...mastra]/route.ts` (`prefix: '/api/mastra'`)
Total: 30 | Passed: 30 | Failed: 0

Real IDs used: {
  "realProdId": "6aa4ddebaeb67caba0c1c819",
  "realOrderId": "6aa6ca2fac4a857226c3ba50",
  "realOrderNumber": "ORD-01003",
  "realTxId": "6aa6c9f6ac4a857226c3ba0e",
  "realCartId": "6aa6c8b4ac4a857226c3b77e",
  "realUserId": "6aa6c87eac4a857226c3b700",
  "realMediaId": "6aa3fca42f66c16c3986ae28"
}

## Summary

| Group | Tool | Status | ms |
|-------|------|--------|----|
| product | list-products | pass | 48 |
| product | count-products | pass | 4 |
| product | get-product | pass | 6 |
| order | list-orders | pass | 51 |
| order | count-orders | pass | 2 |
| order | get-order | pass | 51 |
| order | get-order-by-number | pass | 52 |
| transaction | list-transactions | pass | 24 |
| transaction | get-transaction | pass | 18 |
| transaction | get-transactions-by-order | pass | 19 |
| cart | list-carts | pass | 9 |
| cart | get-cart | pass | 2 |
| customer | list-customers | pass | 12 |
| customer | get-customer | pass | 9 |
| customer | get-customer-profile | pass | 10 |
| coupon | list-coupons | pass | 4 |
| coupon | validate-coupon | pass | 5 |
| coupon | validate-coupon | pass | 3 |
| review | list-reviews | pass | 19 |
| review | list-reviews | pass | 5 |
| wishlist | list-wishlists | pass | 17 |
| wishlist | list-wishlists | pass | 18 |
| return | list-return-requests | pass | 18 |
| return | get-return-request | pass | 41 |
| notification | list-notifications | pass | 3 |
| notification | list-notifications | pass | 4 |
| media | list-media | pass | 4 |
| media | get-media | pass | 3 |
| weather | get-weather | pass | 2006 |
| weather | get-weather | pass | 400 |

---

### product/list-products (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":16,\"totalPages\":8,\"page\":1,\"limit\":2,\"hasNextPage\":true,\"hasPrevPage\":false,\"docs\":[{\"id\":\"6aa4ddebaeb67caba0c1c819\",\"priceInUSD\":null,\"sku\":null,\"stock\":0},{\"id\":\"6aa3b4def2a01e73a6afe84a\",\"title\":\"Florence Tailored Jumpsuit\",\"priceInUSD\":11999,\"sku\":\"LUC-FLO-E84A\",\"stock\":0}]}"
    }
  ]
}
```

### product/count-products (pass)

**Input** ```json {}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":16}"
    }
  ]
}
```

### product/get-product (pass)

**Input** ```json {"id":"6aa4ddebaeb67caba0c1c819"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa4ddebaeb67caba0c1c819\",\"priceInUSD\":null,\"sku\":null,\"stock\":0}"
    }
  ]
}
```

### order/list-orders (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":4,\"totalPages\":2,\"page\":1,\"limit\":2,\"docs\":[{\"id\":\"6aa6ca2fac4a857226c3ba50\",\"orderNumber\":\"ORD-01003\",\"status\":\"processing\",\"total\":13797,\"currency\":\"USD\",\"itemCount\":3,\"customer\":\"6aa6c87eac4a857226c3b700\",\"createdAt\":\"2026-09-13T16:07:11.231Z\"},{\"id\":\"6aa69ee53515dfa1406862dd\",\"orderNumber\":\"ORD-01002\",\"status\":\"processing\",\"total\":15498,\"currency\":\"USD\",\"itemCount\":2,\"customer\":\"6aa3678a427a0ca73645a96d\",\"createdAt\":\"2026-09-13T13:02:29.417Z\"}]}"
    }
  ]
}
```

### order/count-orders (pass)

**Input** ```json {}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":4}"
    }
  ]
}
```

### order/get-order (pass)

**Input** ```json {"id":"6aa6ca2fac4a857226c3ba50"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa6ca2fac4a857226c3ba50\",\"orderNumber\":\"ORD-01003\",\"status\":\"processing\",\"total\":13797,\"currency\":\"USD\",\"itemCount\":3,\"customer\":\"6aa6c87eac4a857226c3b700\",\"createdAt\":\"2026-09-13T16:07:11.231Z\"}"
    }
  ]
}
```

### order/get-order-by-number (pass)

**Input** ```json {"orderNumber":"ORD-01003"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa6ca2fac4a857226c3ba50\",\"orderNumber\":\"ORD-01003\",\"status\":\"processing\",\"total\":13797,\"currency\":\"USD\",\"itemCount\":3,\"customer\":\"6aa6c87eac4a857226c3b700\",\"createdAt\":\"2026-09-13T16:07:11.231Z\"}"
    }
  ]
}
```

### transaction/list-transactions (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":18,\"page\":1,\"limit\":2,\"totalPages\":9,\"docs\":[{\"id\":\"6aa6c9f6ac4a857226c3ba0e\",\"status\":\"succeeded\",\"amount\":13797,\"currency\":\"USD\",\"order\":\"6aa6ca2fac4a857226c3ba50\",\"createdAt\":\"2026-09-13T16:06:14.256Z\"},{\"id\":\"6aa6c9f3ac4a857226c3b9e3\",\"status\":\"pending\",\"amount\":13797,\"currency\":\"USD\",\"order\":null,\"createdAt\":\"2026-09-13T16:06:11.714Z\"}]}"
    }
  ]
}
```

### transaction/get-transaction (pass)

**Input** ```json {"id":"6aa6c9f6ac4a857226c3ba0e"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa6c9f6ac4a857226c3ba0e\",\"status\":\"succeeded\",\"amount\":13797,\"currency\":\"USD\",\"order\":\"6aa6ca2fac4a857226c3ba50\",\"createdAt\":\"2026-09-13T16:06:14.256Z\"}"
    }
  ]
}
```

### transaction/get-transactions-by-order (pass)

**Input** ```json {"orderId":"6aa6ca2fac4a857226c3ba50"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":1,\"page\":1,\"limit\":10,\"totalPages\":1,\"docs\":[{\"id\":\"6aa6c9f6ac4a857226c3ba0e\",\"status\":\"succeeded\",\"amount\":13797,\"currency\":\"USD\",\"order\":\"6aa6ca2fac4a857226c3ba50\",\"createdAt\":\"2026-09-13T16:06:14.256Z\"}]}"
    }
  ]
}
```

### cart/list-carts (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":5,\"page\":1,\"limit\":2,\"totalPages\":3,\"docs\":[{\"id\":\"6aa6c8b4ac4a857226c3b77e\",\"status\":\"purchased\",\"customer\":null,\"itemCount\":0,\"subtotal\":0,\"updatedAt\":\"2026-09-13T16:07:11.502Z\"},{\"id\":\"6aa69e2b3515dfa1406861a0\",\"status\":\"purchased\",\"customer\":\"6aa3678a427a0ca73645a96d\",\"itemCount\":0,\"subtotal\":0,\"updatedAt\":\"2026-09-13T13:02:29.635Z\"}]}"
    }
  ]
}
```

### cart/get-cart (pass)

**Input** ```json {"id":"6aa6c8b4ac4a857226c3b77e"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa6c8b4ac4a857226c3b77e\",\"status\":\"purchased\",\"customer\":null,\"itemCount\":0,\"subtotal\":0,\"updatedAt\":\"2026-09-13T16:07:11.502Z\"}"
    }
  ]
}
```

### customer/list-customers (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":3,\"page\":1,\"limit\":2,\"totalPages\":2,\"docs\":[{\"id\":\"6aa6c87eac4a857226c3b700\",\"email\":\"jaharri.khalfani@forliion.com\",\"name\":null,\"role\":\"customer\",\"createdAt\":\"2026-09-13T15:59:58.182Z\"},{\"id\":\"6aa42e44643b4b0cf75f34c3\",\"email\":\"jaymere.meshal@frontads.org\",\"name\":\"jaymere meshal\",\"role\":\"customer\",\"createdAt\":\"2026-09-11T16:37:24.395Z\"}]}"
    }
  ]
}
```

### customer/get-customer (pass)

**Input** ```json {"id":"6aa6c87eac4a857226c3b700"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa6c87eac4a857226c3b700\",\"email\":\"jaharri.khalfani@forliion.com\",\"name\":null,\"role\":\"customer\",\"createdAt\":\"2026-09-13T15:59:58.182Z\"}"
    }
  ]
}
```

### customer/get-customer-profile (pass)

**Input** ```json {"userId":"6aa6c87eac4a857226c3b700"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "null"
    }
  ]
}
```

### coupon/list-coupons (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":0,\"page\":1,\"limit\":2,\"totalPages\":1,\"docs\":[]}"
    }
  ]
}
```

### coupon/validate-coupon (pass)

**Input** ```json {"code":"TEST","subtotal":100}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"valid\":false,\"reason\":\"Coupon not found\",\"coupon\":null}"
    }
  ]
}
```

### coupon/validate-coupon (pass)

**Input** ```json {"code":"INVALIDCODE","subtotal":100}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"valid\":false,\"reason\":\"Coupon not found\",\"coupon\":null}"
    }
  ]
}
```

### review/list-reviews (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":3,\"page\":1,\"limit\":2,\"totalPages\":2,\"docs\":[{\"id\":\"6aa53a702fdefad01fdcd3bf\",\"product\":\"6aa3b4a3f2a01e73a6afdfe9\",\"rating\":5,\"status\":\"approved\",\"title\":\"nice\",\"createdAt\":\"2026-09-12T11:41:36.971Z\"},{\"id\":\"6aa538ba2fdefad01fdcc9ee\",\"product\":\"6aa3b48cf2a01e73a6afdda0\",\"rating\":5,\"status\":\"pending\",\"title\":\"nice\",\"createdAt\":\"2026-09-12T11:34:18.727Z\"}]}"
    }
  ]
}
```

### review/list-reviews (pass)

**Input** ```json {"productId":"6aa4ddebaeb67caba0c1c819","page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":0,\"page\":1,\"limit\":2,\"totalPages\":1,\"docs\":[]}"
    }
  ]
}
```

### wishlist/list-wishlists (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":3,\"page\":1,\"limit\":2,\"totalPages\":2,\"docs\":[{\"id\":\"6aa6c8adac4a857226c3b74f\",\"customer\":\"6aa6c87eac4a857226c3b700\",\"product\":\"6aa3b48cf2a01e73a6afdda0\",\"createdAt\":\"2026-09-13T16:00:45.040Z\"},{\"id\":\"6aa69e243515dfa140686171\",\"customer\":\"6aa3678a427a0ca73645a96d\",\"product\":\"6aa3b4b0f2a01e73a6afe16f\",\"createdAt\":\"2026-09-13T12:59:16.318Z\"}]}"
    }
  ]
}
```

### wishlist/list-wishlists (pass)

**Input** ```json {"customerId":"6aa6c87eac4a857226c3b700","page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":1,\"page\":1,\"limit\":2,\"totalPages\":1,\"docs\":[{\"id\":\"6aa6c8adac4a857226c3b74f\",\"customer\":\"6aa6c87eac4a857226c3b700\",\"product\":\"6aa3b48cf2a01e73a6afdda0\",\"createdAt\":\"2026-09-13T16:00:45.040Z\"}]}"
    }
  ]
}
```

### return/list-return-requests (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":1,\"page\":1,\"limit\":2,\"totalPages\":1,\"docs\":[{\"id\":\"6aa5767499b557c2324a8585\",\"status\":\"pending\",\"order\":\"6aa4bffeaeb67caba0c18c19\",\"reason\":\"wrong-item\",\"createdAt\":\"2026-09-12T15:57:40.414Z\"}]}"
    }
  ]
}
```

### return/get-return-request (pass)

**Input** ```json {"id":"6aa5767499b557c2324a8585"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa5767499b557c2324a8585\",\"status\":\"pending\",\"order\":\"6aa4bffeaeb67caba0c18c19\",\"reason\":\"wrong-item\",\"createdAt\":\"2026-09-12T15:57:40.414Z\"}"
    }
  ]
}
```

### notification/list-notifications (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":0,\"page\":1,\"limit\":2,\"totalPages\":1,\"docs\":[]}"
    }
  ]
}
```

### notification/list-notifications (pass)

**Input** ```json {"recipientId":"6aa6c87eac4a857226c3b700","page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":0,\"page\":1,\"limit\":2,\"totalPages\":1,\"docs\":[]}"
    }
  ]
}
```

### media/list-media (pass)

**Input** ```json {"page":1,"limit":2}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":62,\"page\":1,\"limit\":2,\"totalPages\":31,\"docs\":[{\"id\":\"6aa3fca42f66c16c3986ae28\",\"filename\":\"category-4.avif\",\"alt\":\"Category 4\",\"mimeType\":\"image/avif\",\"filesize\":12650,\"url\":\"https://res.cloudinary.com/dqkrpsv4e/image/upload/v1/lucent/category-4?_a=BAMAROAY0\"},{\"id\":\"6aa3fca12f66c16c3986ae25\",\"filename\":\"category-3.avif\",\"alt\":\"Category 3\",\"mimeType\":\"image/avif\",\"filesize\":5304,\"url\":\"https://res.cloudinary.com/dqkrpsv4e/image/upload/v1/lucent/category-3?_a=BAMAROAY0\"}]}"
    }
  ]
}
```

### media/get-media (pass)

**Input** ```json {"id":"6aa3fca42f66c16c3986ae28"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"id\":\"6aa3fca42f66c16c3986ae28\",\"filename\":\"category-4.avif\",\"alt\":\"Category 4\",\"mimeType\":\"image/avif\",\"filesize\":12650,\"url\":\"https://res.cloudinary.com/dqkrpsv4e/image/upload/v1/lucent/category-4?_a=BAMAROAY0\"}"
    }
  ]
}
```

### weather/get-weather (pass)

**Input** ```json {"location":"Seoul"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "Seoul: 19.9°C (feels 19.1°C), Clear sky, humidity 52%, wind 4.9 km/h"
    }
  ]
}
```

### weather/get-weather (pass)

**Input** ```json {"location":"New York"}```

**ModelOutput** ```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "New York: 19.9°C (feels 20.1°C), Overcast, humidity 79%, wind 13 km/h"
    }
  ]
}
```

