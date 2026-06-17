# API Reference

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [auth.js](file://routes/auth.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [admin.js](file://routes/admin.js)
- [users.js](file://routes/users.js)
- [analytics.js](file://routes/analytics.js)
- [marketing.js](file://routes/marketing.js)
- [integrations.js](file://routes/integrations.js)
- [seo.js](file://routes/seo.js)
- [auth-middleware.js](file://middleware/auth.js)
- [admin-auth-middleware.js](file://middleware/adminAuth.js)
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [Order.js](file://models/Order.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive API documentation for the e-commerce platform’s REST endpoints. It covers authentication, product management, order processing, admin operations, analytics, marketing, integrations, and SEO. For each endpoint, you will find method, path, authentication requirements, request/response schemas, error codes, and practical curl examples. Guidance on rate limiting, versioning, and integration patterns is also included.

## Project Structure
The API is organized under a base path with modular route groups:
- Base URL: /api
- Route groups: auth, products, orders, users, admin, analytics, marketing, integrations, seo, shipping, payments

```mermaid
graph TB
A["Server Entrypoint<br/>server.js"] --> B["Routes: /api/auth"]
A --> C["Routes: /api/products"]
A --> D["Routes: /api/orders"]
A --> E["Routes: /api/users"]
A --> F["Routes: /api/admin"]
A --> G["Routes: /api/analytics"]
A --> H["Routes: /api/marketing"]
A --> I["Routes: /api/integrations"]
A --> J["Routes: /api/seo"]
A --> K["Routes: /api/shipping"]
A --> L["Routes: /api/payments"]
```

**Diagram sources**
- [server.js:62-72](file://server.js#L62-L72)

**Section sources**
- [server.js:30-49](file://server.js#L30-L49)
- [server.js:62-72](file://server.js#L62-L72)

## Core Components
- Authentication middleware validates JWT tokens and ensures the account is active.
- Admin middleware restricts endpoints to administrators.
- Models define the data structures for Users, Products, and Orders.

Key behaviors:
- Rate limiting: 1000 requests per 15 minutes per IP.
- Security: Helmet, CORS, and body limits enabled at the server level.
- Versioning: The root GET endpoint exposes a version field for awareness.

**Section sources**
- [server.js:16-21](file://server.js#L16-L21)
- [auth-middleware.js:4-28](file://middleware/auth.js#L4-L28)
- [admin-auth-middleware.js:1-15](file://middleware/adminAuth.js#L1-L15)
- [User.js:4-62](file://models/User.js#L4-L62)
- [Product.js:3-71](file://models/Product.js#L3-L71)
- [Order.js:3-74](file://models/Order.js#L3-L74)

## Architecture Overview
High-level API flow:
- Clients call route groups under /api.
- Routes apply auth and optional adminAuth middleware.
- Controllers perform database operations via Mongoose models.
- Responses are JSON; errors are standardized.

```mermaid
graph TB
subgraph "Client"
U["User / Admin"]
end
subgraph "API Gateway"
S["Express Server<br/>server.js"]
RL["Rate Limiter"]
SEC["Security (CORS/Helmet)"]
end
subgraph "Routing Layer"
RA["/api/auth"]
RP["/api/products"]
RO["/api/orders"]
RU["/api/users"]
RAD["/api/admin"]
RAN["/api/analytics"]
RM["/api/marketing"]
RI["/api/integrations"]
RSEO["/api/seo"]
end
subgraph "Persistence"
M1["User Model"]
M2["Product Model"]
M3["Order Model"]
end
U --> S --> RL --> SEC --> RA
S --> RP --> RU
S --> RO --> RAD
S --> RAN --> RI --> RSEO
RA --> M1
RP --> M2
RO --> M3
RU --> M1
RAD --> M1
RAD --> M2
RAD --> M3
```

**Diagram sources**
- [server.js:11-14](file://server.js#L11-L14)
- [server.js:62-72](file://server.js#L62-L72)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [User.js:4-62](file://models/User.js#L4-L62)
- [Product.js:3-71](file://models/Product.js#L3-L71)
- [Order.js:3-74](file://models/Order.js#L3-L74)

## Detailed Component Analysis

### Authentication API
Endpoints for registration, login, profile management, and token verification.

- POST /api/auth/register
  - Description: Registers a new customer account.
  - Auth: None
  - Request: { email, password, firstName, lastName, phone }
  - Response: { message, token, user: { id, email, firstName, lastName, role } }
  - Errors: 400 (duplicate email), 500 (server error)

- POST /api/auth/login
  - Description: Logs in an existing user and returns a JWT.
  - Auth: None
  - Request: { email, password }
  - Response: { message, token, user: { id, email, firstName, lastName, role, points, totalSpent } }
  - Errors: 400 (invalid credentials or inactive), 500 (server error)

- GET /api/auth/profile
  - Description: Retrieves the authenticated user’s profile.
  - Auth: Bearer JWT (customer/admin/dealer)
  - Response: User object without password
  - Errors: 401 (invalid/expired token), 500 (server error)

- PUT /api/auth/profile
  - Description: Updates profile fields.
  - Auth: Bearer JWT
  - Request: { firstName, lastName, phone, preferences }
  - Response: { message, user }
  - Errors: 401 (invalid token), 500 (server error)

- PUT /api/auth/change-password
  - Description: Changes the current password after verifying old password.
  - Auth: Bearer JWT
  - Request: { currentPassword, newPassword }
  - Response: { message }
  - Errors: 400 (wrong current password), 500 (server error)

- POST /api/auth/address
  - Description: Adds a new address; first address becomes default.
  - Auth: Bearer JWT
  - Request: Address object
  - Response: { message, addresses }
  - Errors: 401 (invalid token), 500 (server error)

- PUT /api/auth/address/:addressId
  - Description: Updates an existing address.
  - Auth: Bearer JWT
  - Request: Address fields
  - Response: { message, addresses }
  - Errors: 404 (address not found), 500 (server error)

- DELETE /api/auth/address/:addressId
  - Description: Deletes an address.
  - Auth: Bearer JWT
  - Response: { message, addresses }
  - Errors: 401 (invalid token), 500 (server error)

- GET /api/auth/verify
  - Description: Verifies the validity of the current JWT.
  - Auth: Bearer JWT
  - Response: { valid, user }
  - Errors: 401 (invalid/expired token)

curl examples:
- Register: curl -X POST https://yourdomain.com/api/auth/register -H "Content-Type: application/json" -d '{"email":"jane@example.com","password":"SecurePass!","firstName":"Jane","lastName":"Doe","phone":"+905551234567"}'
- Login: curl -X POST https://yourdomain.com/api/auth/login -H "Content-Type: application/json" -d '{"email":"jane@example.com","password":"SecurePass!"}'
- Get profile: curl -H "Authorization: Bearer YOUR_JWT_TOKEN" https://yourdomain.com/api/auth/profile

**Section sources**
- [auth.js:9-51](file://routes/auth.js#L9-L51)
- [auth.js:54-102](file://routes/auth.js#L54-L102)
- [auth.js:105-129](file://routes/auth.js#L105-L129)
- [auth.js:132-152](file://routes/auth.js#L132-L152)
- [auth.js:155-203](file://routes/auth.js#L155-L203)
- [auth.js:206-208](file://routes/auth.js#L206-L208)

### Product Management API
Endpoints for browsing, searching, and administrative product operations.

Public product browsing:
- GET /api/products
  - Query: { page, limit, category, brand, minPrice, maxPrice, search, sortBy, sortOrder, featured }
  - Response: { products[], currentPage, totalPages, total, hasNext, hasPrev }

- GET /api/products/:id
  - Path param: productId
  - Response: Product object (increments viewCount)

- GET /api/products/:id/similar
  - Response: Similar products by category/brand/tags

- GET /api/products/featured
  - Query: { limit }
  - Response: Featured products

- GET /api/products/bestsellers
  - Query: { limit }
  - Response: Best-selling products

- GET /api/products/new-arrivals
  - Query: { limit }
  - Response: New arrival products

- GET /api/products/on-sale
  - Query: { limit }
  - Response: Products on sale

- GET /api/products/search/advanced
  - Query: { q, filters.categories, filters.brands, filters.priceRange, filters.rating, filters.inStock }
  - Response: Products matching advanced criteria

- GET /api/products/categories/all
  - Response: Active categories

- GET /api/products/brands/all
  - Response: Active brands

- GET /api/products/price-range
  - Response: { minPrice, maxPrice }

Admin product management (requires admin):
- GET /api/admin/products
  - Query: { page, limit, search, category, brand, status }
  - Response: Paginated products

- POST /api/admin/products
  - Request: Product payload
  - Response: Created product

- PUT /api/admin/products/:id
  - Request: Product payload
  - Response: Updated product

- DELETE /api/admin/products/:id
  - Response: { message }

Bulk operations:
- POST /api/admin/products/bulk-import
  - Request: { products[] }
  - Response: { message, results }

- POST /api/admin/products/bulk-update
  - Request: { updates[] }
  - Response: { message, results }

curl examples:
- Browse products: curl "https://yourdomain.com/api/products?page=1&limit=12&category=Electronics&search=laptop"
- Get product details: curl https://yourdomain.com/api/products/PRODUCT_ID
- Admin create product: curl -X POST https://yourdomain.com/api/admin/products -H "Authorization: Bearer ADMIN_JWT" -H "Content-Type: application/json" -d '{...}'

**Section sources**
- [products.js:8-66](file://routes/products.js#L8-L66)
- [products.js:143-165](file://routes/products.js#L143-L165)
- [products.js:168-194](file://routes/products.js#L168-L194)
- [products.js:69-86](file://routes/products.js#L69-L86)
- [products.js:89-103](file://routes/products.js#L89-L103)
- [products.js:106-120](file://routes/products.js#L106-L120)
- [products.js:123-140](file://routes/products.js#L123-L140)
- [products.js:197-228](file://routes/products.js#L197-L228)
- [products.js:231-252](file://routes/products.js#L231-L252)
- [products.js:255-273](file://routes/products.js#L255-L273)
- [admin.js:76-139](file://routes/admin.js#L76-L139)
- [admin.js:142-163](file://routes/admin.js#L142-L163)

### Order Processing API
Endpoints for placing, tracking, modifying, and retrieving orders.

- GET /api/orders
  - Query: { page, limit, status }
  - Response: { orders[], currentPage, totalPages, total }

- GET /api/orders/:id
  - Path param: orderId
  - Response: Order with populated items and user
  - Access: Owner or admin

- POST /api/orders
  - Description: Creates a new order; validates stock, computes pricing (tax, shipping), applies dealer discounts if applicable, updates inventory and user spending, emits admin notification.
  - Auth: Bearer JWT
  - Request: { items[{ product, quantity, variant }], shippingAddress, billingAddress, paymentMethod, shippingMethod, notes }
  - Response: { message, order }
  - Errors: 400 (stock/product issues), 500 (server error)

- PUT /api/orders/:id/cancel
  - Description: Cancels a pending order; reverts stock.
  - Auth: Bearer JWT
  - Response: { message, order }
  - Errors: 403/400/404 as appropriate

- GET /api/orders/:id/tracking
  - Description: Returns order status timeline.
  - Auth: Bearer JWT
  - Response: { orderNumber, status, trackingNumber, estimatedDelivery, timeline[] }

- GET /api/orders/:id/invoice
  - Description: Returns invoice summary.
  - Auth: Bearer JWT
  - Response: Invoice-like object

- POST /api/orders/:id/reorder
  - Description: Prepares items for reordering; separates available/unavailable.
  - Auth: Bearer JWT
  - Response: { availableItems[], unavailableItems[] }

curl examples:
- Place order: curl -X POST https://yourdomain.com/api/orders -H "Authorization: Bearer USER_JWT" -H "Content-Type: application/json" -d '{"items":[{"product":"PRODUCT_ID","quantity":1,"variant":""}], "shippingAddress":{...}, "billingAddress":{...}, "paymentMethod":"CreditCard", "shippingMethod":"Fast"}'
- Cancel order: curl -X PUT https://yourdomain.com/api/orders/ORDER_ID/cancel -H "Authorization: Bearer USER_JWT"

**Section sources**
- [orders.js:9-33](file://routes/orders.js#L9-L33)
- [orders.js:36-55](file://routes/orders.js#L36-L55)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [orders.js:168-208](file://routes/orders.js#L168-L208)
- [orders.js:211-268](file://routes/orders.js#L211-L268)
- [orders.js:271-311](file://routes/orders.js#L271-L311)
- [orders.js:314-354](file://routes/orders.js#L314-L354)

### Admin API
Dashboard, user management, product management, campaigns, banners, analytics reports, and system operations.

- GET /api/admin/dashboard
  - Response: { totalCustomers, totalProducts, totalOrders, monthlyOrders, monthlyRevenue, weeklyOrders, weeklyRevenue, topProducts[], recentOrders[] }

- GET /api/admin/products
  - Query: { page, limit, search, category, brand, status }
  - Response: Paginated products

- POST /api/admin/products
  - Request: Product payload
  - Response: Product

- PUT /api/admin/products/:id
  - Request: Product payload
  - Response: Product

- DELETE /api/admin/products/:id
  - Response: { message }

- POST /api/admin/products/bulk-import
  - Request: { products[] }
  - Response: { message, results }

- POST /api/admin/products/bulk-update
  - Request: { updates[] }
  - Response: { message, results }

- GET /api/admin/orders
  - Query: { page, limit, status, dateFrom, dateTo, search }
  - Response: Paginated orders

- PUT /api/admin/orders/:id/status
  - Request: { status, trackingNumber, notes }
  - Response: Order

- GET /api/admin/users
  - Query: { page, limit, role, search }
  - Response: Paginated users (without passwords)

- PUT /api/admin/users/:id
  - Request: { password?, ... }
  - Response: User (without password)

- GET /api/admin/categories
  - Response: Categories

- POST /api/admin/categories
  - Request: Category payload
  - Response: Category

- GET /api/admin/campaigns
  - Response: Campaigns

- POST /api/admin/campaigns
  - Request: Campaign payload
  - Response: Campaign

- GET /api/admin/banners
  - Response: Banners

- POST /api/admin/banners
  - Request: Banner payload
  - Response: Banner

- GET /api/admin/analytics/sales
  - Query: { period }
  - Response: Sales timeline

- GET /api/admin/analytics/products
  - Response: Top products by sales

curl examples:
- Admin dashboard: curl -H "Authorization: Bearer ADMIN_JWT" https://yourdomain.com/api/admin/dashboard
- Update order status: curl -X PUT https://yourdomain.com/api/admin/orders/ORDER_ID/status -H "Authorization: Bearer ADMIN_JWT" -H "Content-Type: application/json" -d '{"status":"processing","trackingNumber":"TR123456"}'

**Section sources**
- [admin.js:20-73](file://routes/admin.js#L20-L73)
- [admin.js:76-139](file://routes/admin.js#L76-L139)
- [admin.js:142-163](file://routes/admin.js#L142-L163)
- [admin.js:166-223](file://routes/admin.js#L166-L223)
- [admin.js:226-274](file://routes/admin.js#L226-L274)
- [admin.js:277-334](file://routes/admin.js#L277-L334)
- [admin.js:337-389](file://routes/admin.js#L337-L389)

### Analytics API
Aggregated insights for admins.

- GET /api/analytics/overview
  - Query: { period }
  - Response: { totalRevenue, totalOrders, totalCustomers, totalProducts, revenueGrowth, orderGrowth, averageOrderValue }

- GET /api/analytics/sales-trend
  - Query: { period }
  - Response: Daily sales data

- GET /api/analytics/top-products
  - Query: { limit }
  - Response: Top products by units sold

- GET /api/analytics/category-performance
  - Response: Revenue and units per category

- GET /api/analytics/customer-analysis
  - Response: Counts for new/returning/top customers and location distribution

**Section sources**
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [analytics.js:87-110](file://routes/analytics.js#L87-L110)
- [analytics.js:113-143](file://routes/analytics.js#L113-L143)
- [analytics.js:146-183](file://routes/analytics.js#L146-L183)
- [analytics.js:186-277](file://routes/analytics.js#L186-L277)

### Marketing API
Promotions, coupons, recommendations, points, and external order intake.

- GET /api/marketing/campaigns
  - Response: Active campaigns

- POST /api/marketing/coupons/validate
  - Request: { code, cartTotal, items[] }
  - Response: { valid, discountAmount, type, description }

- POST /api/marketing/cart-reminder
  - Auth: Bearer JWT
  - Request: { cartItems }
  - Response: { message, reminderSent }

- POST /api/marketing/exit-offer
  - Request: { cartTotal, userInfo }
  - Response: Offer object

- GET /api/marketing/recommendations
  - Auth: Bearer JWT
  - Response: { recommendations[], preferences }

- POST /api/marketing/points/earn
  - Auth: Bearer JWT
  - Request: { orderId, action }
  - Response: { message, pointsEarned, action }

- POST /api/marketing/points/redeem
  - Auth: Bearer JWT
  - Request: { pointsToRedeem }
  - Response: { message, discountAmount, remainingPoints }

- POST /api/marketing/whatsapp-order
  - Request: { customerInfo, items, notes, phoneNumber }
  - Response: { success, message, orderData, whatsappMessage }

**Section sources**
- [marketing.js:9-26](file://routes/marketing.js#L9-L26)
- [marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [marketing.js:165-179](file://routes/marketing.js#L165-L179)
- [marketing.js:182-208](file://routes/marketing.js#L182-L208)
- [marketing.js:211-273](file://routes/marketing.js#L211-L273)
- [marketing.js:276-311](file://routes/marketing.js#L276-L311)
- [marketing.js:314-340](file://routes/marketing.js#L314-L340)
- [marketing.js:343-389](file://routes/marketing.js#L343-L389)

### Integrations API
Marketplace sync, feeds, and order synchronization.

- POST /api/integrations/trendyol/products/sync
  - Request: { productIds[] }
  - Response: Sync results per product

- POST /api/integrations/n11/products/sync
  - Request: { productIds[] }
  - Response: Sync results per product

- POST /api/integrations/hepsiburada/products/sync
  - Request: { productIds[] }
  - Response: Sync results per product

- GET /api/integrations/price-comparison/xml/:site
  - Path param: site in [cimri, akakce, epey]
  - Response: XML feed

- GET /api/integrations/google-merchant/feed.xml
  - Response: XML feed

- GET /api/integrations/facebook-catalog/feed.xml
  - Response: XML feed

- POST /api/integrations/sync-marketplace-orders
  - Response: { message, results, totalOrders }

- POST /api/integrations/sync-stock
  - Response: { message, results, totalProducts }

**Section sources**
- [integrations.js:13-90](file://routes/integrations.js#L13-L90)
- [integrations.js:93-167](file://routes/integrations.js#L93-L167)
- [integrations.js:170-235](file://routes/integrations.js#L170-L235)
- [integrations.js:238-313](file://routes/integrations.js#L238-L313)
- [integrations.js:316-358](file://routes/integrations.js#L316-L358)
- [integrations.js:361-401](file://routes/integrations.js#L361-L401)
- [integrations.js:404-447](file://routes/integrations.js#L404-L447)
- [integrations.js:450-513](file://routes/integrations.js#L450-L513)

### SEO API
Sitemap and robots generation.

- GET /api/seo/sitemap.xml
  - Response: XML sitemap

- GET /api/seo/robots.txt
  - Response: robots.txt content

**Section sources**
- [seo.js:8-76](file://routes/seo.js#L8-L76)
- [seo.js:79-89](file://routes/seo.js#L79-L89)

### Users API
Customer-facing profile, addresses, order history, favorites, and admin-only user management.

Customer endpoints:
- GET /api/users/profile
  - Auth: Bearer JWT
  - Response: User (no password)

- PUT /api/users/profile
  - Auth: Bearer JWT
  - Request: { firstName, lastName, email, phone, addresses, preferences }
  - Response: { message, user }

- PUT /api/users/change-password
  - Auth: Bearer JWT
  - Request: { currentPassword, newPassword }
  - Response: { message }

- POST /api/users/addresses
  - Auth: Bearer JWT
  - Request: Address fields
  - Response: { message, address }

- PUT /api/users/addresses/:addressId
  - Auth: Bearer JWT
  - Request: Address fields
  - Response: { message, address }

- DELETE /api/users/addresses/:addressId
  - Auth: Bearer JWT
  - Response: { message }

- GET /api/users/orders
  - Auth: Bearer JWT
  - Query: { page, limit, status }
  - Response: { orders[], pagination }

- GET /api/users/orders/:orderId
  - Auth: Bearer JWT
  - Response: Order

- GET /api/users/favorites
  - Auth: Bearer JWT
  - Response: Favorites array

- POST /api/users/favorites/:productId
  - Auth: Bearer JWT
  - Response: { message, favorites }

Admin endpoints:
- GET /api/users
  - Auth: Bearer JWT + admin
  - Query: { page, limit, role, search }
  - Response: { users[], pagination }

- GET /api/users/:userId
  - Auth: Bearer JWT + admin
  - Response: { user, stats }

- POST /api/users/create-dealer
  - Auth: Bearer JWT + admin
  - Request: Dealer fields
  - Response: { message, dealer }

- PUT /api/users/dealer/:userId
  - Auth: Bearer JWT + admin
  - Request: Dealer update fields
  - Response: { message, user }

- PUT /api/users/:userId/status
  - Auth: Bearer JWT + admin
  - Request: { isActive }
  - Response: { message, user }

- DELETE /api/users/:userId
  - Auth: Bearer JWT + admin
  - Response: { message }

- GET /api/users/stats/overview
  - Auth: Bearer JWT + admin
  - Response: { totalUsers, newUsersThisMonth, roleBreakdown[], activeUsers }

**Section sources**
- [users.js:12-74](file://routes/users.js#L12-L74)
- [users.js:77-114](file://routes/users.js#L77-L114)
- [users.js:117-154](file://routes/users.js#L117-L154)
- [users.js:157-192](file://routes/users.js#L157-L192)
- [users.js:195-217](file://routes/users.js#L195-L217)
- [users.js:220-251](file://routes/users.js#L220-L251)
- [users.js:254-272](file://routes/users.js#L254-L272)
- [users.js:275-320](file://routes/users.js#L275-L320)
- [users.js:325-361](file://routes/users.js#L325-L361)
- [users.js:364-398](file://routes/users.js#L364-L398)
- [users.js:401-457](file://routes/users.js#L401-L457)
- [users.js:460-500](file://routes/users.js#L460-L500)
- [users.js:503-529](file://routes/users.js#L503-L529)
- [users.js:532-560](file://routes/users.js#L532-L560)
- [users.js:563-592](file://routes/users.js#L563-L592)

## Dependency Analysis
- Route modules depend on:
  - Models (User, Product, Order)
  - Auth middleware (jwt verification and active account checks)
  - Admin middleware (role enforcement)
- Admin routes enforce both auth and adminAuth.

```mermaid
graph LR
RA["routes/auth.js"] --> MU["models/User.js"]
RP["routes/products.js"] --> MP["models/Product.js"]
RO["routes/orders.js"] --> MO["models/Order.js"]
RU["routes/users.js"] --> MU
RAD["routes/admin.js"] --> MU
RAD --> MP
RAD --> MO
RAN["routes/analytics.js"] --> MO
RAN --> MP
RAN --> MU
RM["routes/marketing.js"] --> MO
RM --> MP
RM --> MU
RI["routes/integrations.js"] --> MP
RI --> MO
```

**Diagram sources**
- [auth.js:1-6](file://routes/auth.js#L1-L6)
- [products.js:1-5](file://routes/products.js#L1-L5)
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [users.js:1-7](file://routes/users.js#L1-L7)
- [admin.js:1-11](file://routes/admin.js#L1-L11)
- [analytics.js:1-7](file://routes/analytics.js#L1-L7)
- [marketing.js:1-6](file://routes/marketing.js#L1-L6)
- [integrations.js:1-6](file://routes/integrations.js#L1-L6)
- [User.js:1-2](file://models/User.js#L1-L2)
- [Product.js:1-2](file://models/Product.js#L1-L2)
- [Order.js:1-2](file://models/Order.js#L1-L2)

**Section sources**
- [auth.js:1-6](file://routes/auth.js#L1-L6)
- [products.js:1-5](file://routes/products.js#L1-L5)
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [users.js:1-7](file://routes/users.js#L1-L7)
- [admin.js:1-11](file://routes/admin.js#L1-L11)
- [analytics.js:1-7](file://routes/analytics.js#L1-L7)
- [marketing.js:1-6](file://routes/marketing.js#L1-L6)
- [integrations.js:1-6](file://routes/integrations.js#L1-L6)

## Performance Considerations
- Pagination is consistently used across listing endpoints to avoid large payloads.
- Aggregation queries are used for admin dashboards and analytics to offload computation to the database.
- Indexing exists on Product text fields to support search.
- Rate limiting is enforced globally to prevent abuse.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common error scenarios and resolutions:
- 401 Unauthorized
  - Cause: Missing or invalid Authorization header; inactive account; invalid/expired token.
  - Resolution: Re-authenticate or verify token validity.

- 403 Forbidden
  - Cause: Non-admin attempts admin-only endpoint.
  - Resolution: Authenticate as admin.

- 404 Not Found
  - Cause: Resource does not exist (user, product, order).
  - Resolution: Verify identifiers.

- 400 Bad Request
  - Cause: Validation failures (password length, missing fields), insufficient stock, invalid coupon conditions, non-pending cancellation.
  - Resolution: Fix request payload or conditions.

- 5xx Server Errors
  - Cause: Internal failures during processing.
  - Resolution: Retry after checking service health.

Health and version endpoints:
- GET /health: Returns operational metrics.
- GET /: Returns API version and available endpoints.

**Section sources**
- [auth-middleware.js:4-28](file://middleware/auth.js#L4-L28)
- [admin-auth-middleware.js:1-15](file://middleware/adminAuth.js#L1-L15)
- [auth.js:132-152](file://routes/auth.js#L132-L152)
- [orders.js:168-208](file://routes/orders.js#L168-L208)
- [server.js:52-59](file://server.js#L52-L59)

## Conclusion
This API provides a robust set of endpoints for customer, admin, and marketplace operations. Authentication is JWT-based with role-aware access controls. Data models support rich product catalogs, order lifecycle management, and user preferences. Admin endpoints enable comprehensive oversight and reporting. Intermittent marketplace integrations and SEO utilities round out the platform’s capabilities.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Authentication Requirements
- Customer/Admin/Dealer endpoints: Bearer JWT in Authorization header.
- Admin-only endpoints: Additional admin role check.

**Section sources**
- [auth-middleware.js:4-28](file://middleware/auth.js#L4-L28)
- [admin-auth-middleware.js:1-15](file://middleware/adminAuth.js#L1-L15)

### Rate Limiting
- Global limit: 1000 requests per 15 minutes per IP.

**Section sources**
- [server.js:16-21](file://server.js#L16-L21)

### API Versioning and Compatibility
- The root endpoint exposes a version field for awareness.
- No explicit versioned path is used; future breaking changes should introduce a new path prefix.

**Section sources**
- [server.js:30-49](file://server.js#L30-L49)

### Error Response Schema
- All errors return a JSON object with a message field.
- Some endpoints include an error field with technical details.

**Section sources**
- [auth.js:48-50](file://routes/auth.js#L48-L50)
- [orders.js:162-164](file://routes/orders.js#L162-L164)
- [admin.js:107-108](file://routes/admin.js#L107-L108)

### Request/Response Schemas (Selected)
- User (partial): { email, firstName, lastName, phone, role, addresses[], dealerInfo{...}, preferences{...}, points, totalSpent, isActive, createdAt }
- Product (partial): { name, description, price, salePrice, sku, barcode, category, brand, images[], stock, variants[], specifications[], isActive, isFeatured, rating, soldCount, viewCount, marketplace{...} }
- Order (partial): { orderNumber, user, items[{ product, quantity, price, variant }], subtotal, tax, shipping, total, status, shippingAddress{...}, billingAddress{...}, shippingMethod, trackingNumber, estimatedDelivery, notes }

**Section sources**
- [User.js:4-62](file://models/User.js#L4-L62)
- [Product.js:3-71](file://models/Product.js#L3-L71)
- [Order.js:3-74](file://models/Order.js#L3-L74)

### Integration Guidelines
- Use Authorization: Bearer YOUR_JWT for protected endpoints.
- For marketplace integrations, follow the documented request shapes and expect XML responses for feeds.
- For coupon validation, pass cart totals and items to compute eligibility and discount amount.

**Section sources**
- [marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [integrations.js:238-313](file://routes/integrations.js#L238-L313)
- [integrations.js:316-358](file://routes/integrations.js#L316-L358)
- [integrations.js:361-401](file://routes/integrations.js#L361-L401)