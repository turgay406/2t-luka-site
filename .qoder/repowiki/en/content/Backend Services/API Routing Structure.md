# API Routing Structure

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [auth.js](file://middleware/auth.js)
- [adminAuth.js](file://middleware/adminAuth.js)
- [auth.js](file://routes/auth.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [users.js](file://routes/users.js)
- [admin.js](file://routes/admin.js)
- [marketing.js](file://routes/marketing.js)
- [integrations.js](file://routes/integrations.js)
- [analytics.js](file://routes/analytics.js)
- [payments.js](file://routes/payments.js)
- [shipping.js](file://routes/shipping.js)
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

## Introduction
This document explains the API routing structure of an e-commerce platform, focusing on modular route organization, RESTful design patterns, endpoint implementation, and cross-cutting concerns such as authentication, authorization, parameter validation, and error handling. It covers functional areas including authentication, product management, order processing, user management, marketing automation, and integrations. The document also outlines route protection strategies, request/response handling patterns, and the relationships between routes and controllers.

## Project Structure
The backend is organized around Express.js with modular route files grouped by domain area. Central middleware enforces authentication and admin authorization. Routes are mounted under `/api/{area}` paths and interact with Mongoose models for persistence.

```mermaid
graph TB
subgraph "Server"
S["Express App<br/>server.js"]
CORS["CORS"]
HL["Helmet"]
RL["Rate Limiter"]
end
subgraph "Middleware"
AUTH["auth.js"]
ADMIN["adminAuth.js"]
end
subgraph "Routes"
RA["/api/auth"]
RP["/api/products"]
RO["/api/orders"]
RU["/api/users"]
RAD["/api/admin"]
RM["/api/marketing"]
RI["/api/integrations"]
RAN["/api/analytics"]
RPY["/api/payments"]
RSH["/api/shipping"]
end
subgraph "Models"
MU["User.js"]
MP["Product.js"]
MO["Order.js"]
end
S --> CORS --> HL --> RL --> RA
S --> RP --> RO --> RU --> RAD
S --> RM --> RI --> RAN --> RPY --> RSH
RA --> AUTH
RAD --> AUTH --> ADMIN
RU --> AUTH
RO --> AUTH
RPY --> AUTH
RSH --> AUTH --> ADMIN
RAD --> ADMIN
RA --> MU
RP --> MP
RO --> MO
RU --> MU
RAD --> MU
RAD --> MP
RAD --> MO
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [server.js:10-21](file://server.js#L10-L21)
- [server.js:61-72](file://server.js#L61-L72)

## Core Components
- Authentication middleware validates JWT tokens and ensures user accounts are active.
- Admin middleware restricts routes to administrators.
- Route modules encapsulate domain-specific endpoints and apply middleware where needed.
- Models define data structures and pre-save hooks for hashing passwords and generating order numbers.

Key patterns:
- Route protection via middleware chaining: [auth.js:5-6](file://routes/auth.js#L5-L6), [users.js:5-6](file://routes/users.js#L5-L6), [orders.js:5-6](file://routes/orders.js#L5-L6).
- Admin-only routes enforced by [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17) in [admin.js:10-17](file://routes/admin.js#L10-L17), [analytics.js:9-11](file://routes/analytics.js#L9-L11), and [shipping.js:124-126](file://routes/shipping.js#L124-L126).
- Consistent error handling with structured JSON responses across all routes.

**Section sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)

## Architecture Overview
The API follows a layered architecture:
- Transport: Express routes under `/api/{area}`.
- Authorization: JWT-based authentication and admin-only enforcement.
- Domain logic: Route handlers orchestrate model operations and external integrations.
- Persistence: Mongoose models with indexes and virtuals.
- Cross-cutting: Security headers, CORS, rate limiting, and health checks.

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "Express App"
participant MW as "auth.js"
participant ADM as "adminAuth.js"
participant R as "Route Handler"
participant M as "Model"
C->>S : HTTP Request to /api/{area}
S->>MW : Apply auth middleware
alt Unauthorized
MW-->>C : 401 JSON error
else Authorized
MW->>ADM : Apply admin middleware (if required)
alt Not Admin
ADM-->>C : 403 JSON error
else Admin
ADM->>R : Call route handler
R->>M : Read/Write data
M-->>R : Result
R-->>C : 2xx/4xx/5xx JSON response
end
end
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)

## Detailed Component Analysis

### Authentication API (/api/auth)
RESTful endpoints for user registration, login, profile management, password changes, and address operations. Uses JWT for sessionless authentication and applies the auth middleware for protected routes.

```mermaid
sequenceDiagram
participant C as "Client"
participant A as "/api/auth"
participant U as "User Model"
participant T as "JWT"
C->>A : POST /api/auth/register
A->>U : Check unique email
A->>U : Create user
A->>T : Sign token
A-->>C : 201 JSON {token,user}
C->>A : POST /api/auth/login
A->>U : Find user by email
A->>U : Compare password
A->>U : Update lastLogin
A->>T : Sign token
A-->>C : 200 JSON {token,user}
C->>A : GET /api/auth/profile (with Bearer)
A->>U : Find by ID (protected)
A-->>C : 200 JSON user
```

Protection and validation patterns:
- Protected routes use [auth.js:105-108](file://routes/auth.js#L105-L108) and [auth.js:115-129](file://routes/auth.js#L115-L129).
- Validation occurs at the route level (e.g., email uniqueness, password match, active account checks).
- Error responses consistently return JSON with a message field.

**Diagram sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [auth.js:8-51](file://routes/auth.js#L8-L51)
- [auth.js:54-102](file://routes/auth.js#L54-L102)
- [auth.js:104-129](file://routes/auth.js#L104-L129)
- [auth.js:131-152](file://routes/auth.js#L131-L152)
- [auth.js:154-203](file://routes/auth.js#L154-L203)

### Product Management API (/api/products)
Provides product listings, filtering, sorting, and detailed views. Includes specialized endpoints for featured, bestsellers, new arrivals, on-sale items, similarity suggestions, advanced search, and category/brand metadata.

```mermaid
flowchart TD
Start(["GET /api/products"]) --> Parse["Parse query params<br/>page,limit,category,brand,minPrice,maxPrice,search,sortBy,sortOrder,featured"]
Parse --> Build["Build MongoDB query<br/>apply filters and text search"]
Build --> Sort["Sort by options"]
Sort --> Paginate["Limit/Skip for pagination"]
Paginate --> Populate["Populate category/brand"]
Populate --> Count["Count total documents"]
Count --> Respond["Return {products,pagination}"]
subgraph "Endpoints"
L["GET /"]
F["GET /featured"]
BS["GET /bestsellers"]
NA["GET /new-arrivals"]
OS["GET /on-sale"]
D["GET /:id"]
S["GET /:id/similar"]
AS["GET /search/advanced"]
CA["GET /categories/all"]
BR["GET /brands/all"]
PR["GET /price-range"]
end
```

Validation and error handling:
- Query parameters validated and sanitized before constructing queries.
- Text search uses regex with case-insensitive options.
- Population of related entities reduces round-trips.

**Diagram sources**
- [products.js:7-66](file://routes/products.js#L7-L66)
- [products.js:68-103](file://routes/products.js#L68-L103)
- [products.js:105-120](file://routes/products.js#L105-L120)
- [products.js:122-140](file://routes/products.js#L122-L140)
- [products.js:142-165](file://routes/products.js#L142-L165)
- [products.js:167-194](file://routes/products.js#L167-L194)
- [products.js:196-228](file://routes/products.js#L196-L228)
- [products.js:230-252](file://routes/products.js#L230-L252)
- [products.js:254-273](file://routes/products.js#L254-L273)

**Section sources**
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Product.js:1-71](file://models/Product.js#L1-L71)

### Order Processing API (/api/orders)
Handles customer order retrieval, creation, cancellation, tracking, invoicing, and reordering. Implements stock checks, pricing calculations, tax computation, and admin visibility controls.

```mermaid
sequenceDiagram
participant C as "Client"
participant O as "/api/orders"
participant U as "User Model"
participant P as "Product Model"
participant ORD as "Order Model"
C->>O : POST / (with auth)
O->>P : Validate stock and fetch products
O->>O : Compute subtotal,tax,shipping,total
O->>ORD : Create order
O->>P : Deduct stock and update soldCount
O->>U : Update totalSpent
O-->>C : 201 JSON {order}
C->>O : PUT / : id/cancel (with auth)
O->>ORD : Load order and verify ownership/status
O->>P : Restore stock and revert soldCount
O-->>C : 200 JSON {order}
C->>O : GET / : id/tracking (with auth)
O->>ORD : Load order and enforce ownership/admin
O-->>C : 200 JSON {timeline,status,...}
```

Security and validation:
- Ownership checks prevent unauthorized access to orders.
- Stock checks ensure availability before order placement.
- Admin visibility allows viewing orders for non-owners.

**Diagram sources**
- [orders.js:57-165](file://routes/orders.js#L57-L165)
- [orders.js:167-208](file://routes/orders.js#L167-L208)
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [orders.js:270-311](file://routes/orders.js#L270-L311)
- [orders.js:313-354](file://routes/orders.js#L313-L354)

**Section sources**
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [User.js:1-62](file://models/User.js#L1-L62)

### User Management API (/api/users)
Provides user profile operations, password changes, address management, order history, favorites, and administrative functions for listing, updating, creating dealers, and managing users.

```mermaid
flowchart TD
A["GET /profile (auth)"] --> Load["Load user without password"]
B["PUT /change-password (auth)"] --> Verify["Verify current password"]
C["POST/PUT/DELETE /addresses (auth)"] --> Addr["Manage user.addresses array"]
D["GET /orders (auth)"] --> Orders["Paginated order history"]
E["GET /favorites (auth)"] --> Fav["Populate favorites"]
F["POST /favorites/:productId (auth)"] --> Toggle["Add/remove from favorites"]
G["GET / (auth,admin)"] --> List["List users with pagination"]
H["POST /create-dealer (auth,admin)"] --> Create["Create dealer with hashed temp password"]
I["PUT /dealer/:userId (auth,admin)"] --> UpdateDealer["Update dealer info"]
J["PUT /:userId/status (auth,admin)"] --> Status["Toggle isActive"]
K["DELETE /:userId (auth,admin)"] --> Delete["Soft-delete with constraints"]
```

Admin-only operations:
- Listing users, creating dealers, updating/deleting users, toggling status, and statistics are protected by [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17).

**Diagram sources**
- [users.js:11-74](file://routes/users.js#L11-L74)
- [users.js:76-114](file://routes/users.js#L76-L114)
- [users.js:116-217](file://routes/users.js#L116-L217)
- [users.js:219-272](file://routes/users.js#L219-L272)
- [users.js:274-320](file://routes/users.js#L274-L320)
- [users.js:324-361](file://routes/users.js#L324-L361)
- [users.js:400-457](file://routes/users.js#L400-L457)
- [users.js:459-500](file://routes/users.js#L459-L500)
- [users.js:502-529](file://routes/users.js#L502-L529)
- [users.js:531-560](file://routes/users.js#L531-L560)
- [users.js:562-592](file://routes/users.js#L562-L592)

**Section sources**
- [users.js:1-594](file://routes/users.js#L1-L594)
- [User.js:1-62](file://models/User.js#L1-L62)

### Admin Dashboard API (/api/admin)
Provides administrative dashboards, bulk product operations, order management, user administration, category management, campaign management, banner management, and analytics.

```mermaid
sequenceDiagram
participant A as "Admin Client"
participant AD as "/api/admin"
participant U as "User Model"
participant P as "Product Model"
participant O as "Order Model"
participant C as "Campaign Model"
participant B as "Banner Model"
A->>AD : GET /dashboard
AD->>U : Count customers
AD->>P : Count products
AD->>O : Count orders and revenue
AD-->>A : 200 JSON {stats}
A->>AD : GET/POST/PUT/DELETE /products
AD->>P : CRUD operations
A->>AD : GET/PUT /orders
AD->>O : Query and update status
A->>AD : GET/POST /users
AD->>U : Query and update
A->>AD : Analytics endpoints
AD->>O : Aggregation queries
```

Admin-only protection:
- All routes in [admin.js:15-17](file://routes/admin.js#L15-L17) apply [auth.js:1-30](file://middleware/auth.js#L1-L30) and [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17).

**Diagram sources**
- [admin.js:19-73](file://routes/admin.js#L19-L73)
- [admin.js:75-139](file://routes/admin.js#L75-L139)
- [admin.js:165-223](file://routes/admin.js#L165-L223)
- [admin.js:225-274](file://routes/admin.js#L225-L274)
- [admin.js:276-334](file://routes/admin.js#L276-L334)
- [admin.js:336-389](file://routes/admin.js#L336-L389)

**Section sources**
- [admin.js:1-391](file://routes/admin.js#L1-L391)

### Marketing Automation API (/api/marketing)
Implements campaign retrieval, coupon validation, cart reminders, exit-intent offers, personalized recommendations, points system, and WhatsApp order processing.

```mermaid
sequenceDiagram
participant C as "Client"
participant M as "/api/marketing"
participant CAM as "Campaign Model"
participant ORD as "Order Model"
C->>M : POST /coupons/validate
M->>CAM : Find active campaign with conditions
M->>M : Validate usage limits, user groups, first order
M-->>C : 200 JSON {valid,discountAmount,type,...}
C->>M : GET /recommendations (auth)
M->>ORD : Aggregate order history
M-->>C : 200 JSON {recommendations,preferences}
C->>M : POST /points/earn (auth)
M->>ORD : Lookup order and compute points
M-->>C : 200 JSON {message,pointsEarned,action}
C->>M : POST /whatsapp-order
M-->>C : 200 JSON {success,message,orderData}
```

Coupon validation logic:
- Checks campaign dates, usage limits, user group eligibility, first-order constraint, and item/category/brand eligibility.
- Computes discount amounts based on campaign type.

**Diagram sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [marketing.js:210-273](file://routes/marketing.js#L210-L273)
- [marketing.js:275-311](file://routes/marketing.js#L275-L311)
- [marketing.js:342-389](file://routes/marketing.js#L342-L389)

**Section sources**
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)

### Integrations API (/api/integrations)
Handles marketplace integrations (Trendyol, N11, Hepsiburada), price comparison XML generation, Google Merchant and Facebook Catalog feeds, marketplace order synchronization, and stock synchronization.

```mermaid
flowchart TD
Start["POST /sync-marketplace-orders"] --> Collect["Collect simulated orders from marketplaces"]
Collect --> Report["Report totals per platform"]
Report --> End["200 JSON {results,totalOrders}"]
Start2["POST /sync-stock"] --> Iterate["Iterate products with marketplace flags"]
Iterate --> Update["Update stock on each active marketplace"]
Update --> Summary["Summarize results"]
Summary --> End2["200 JSON {results,totalProducts}"]
Start3["GET /price-comparison/xml/:site"] --> Build["Build XML for selected site"]
Build --> Send["Set Content-Type XML and send"]
Send --> End3["200 XML response"]
```

Marketplace sync:
- Iterates products flagged as active on target platforms and updates identifiers and timestamps.

**Diagram sources**
- [integrations.js:403-447](file://routes/integrations.js#L403-L447)
- [integrations.js:449-513](file://routes/integrations.js#L449-L513)
- [integrations.js:237-313](file://routes/integrations.js#L237-L313)
- [integrations.js:315-401](file://routes/integrations.js#L315-L401)

**Section sources**
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)

### Analytics API (/api/analytics)
Provides overview statistics, sales trends, top products, category performance, and customer analysis. All endpoints are admin-protected.

```mermaid
sequenceDiagram
participant A as "Admin Client"
participant AN as "/api/analytics"
participant O as "Order Model"
participant P as "Product Model"
participant U as "User Model"
A->>AN : GET /overview
AN->>O : Aggregations for revenue, orders, growth
AN-->>A : 200 JSON {overview metrics}
A->>AN : GET /sales-trend
AN->>O : Group by date for revenue/orders
AN-->>A : 200 JSON [daily series]
A->>AN : GET /top-products
AN->>O : Unwind items and group by product
AN-->>A : 200 JSON [top products]
A->>AN : GET /category-performance
AN->>O : Join products/categories and group
AN-->>A : 200 JSON [category stats]
A->>AN : GET /customer-analysis
AN->>O : Aggregations for new/returning/top customers
AN-->>A : 200 JSON {analysis}
```

**Diagram sources**
- [analytics.js:13-84](file://routes/analytics.js#L13-L84)
- [analytics.js:86-110](file://routes/analytics.js#L86-L110)
- [analytics.js:112-143](file://routes/analytics.js#L112-L143)
- [analytics.js:145-183](file://routes/analytics.js#L145-L183)
- [analytics.js:185-277](file://routes/analytics.js#L185-L277)

**Section sources**
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)

### Payments API (/api/payments)
Implements Stripe payment intents, webhooks, Iyzico, PayTR, cash-on-delivery, bank transfer, installment options, and payment status checks. All endpoints except public status checks are protected.

```mermaid
sequenceDiagram
participant C as "Client"
participant PY as "/api/payments"
participant STR as "Stripe"
participant ORD as "Order Model"
C->>PY : POST /stripe/create-payment-intent
PY->>ORD : Validate order ownership
PY->>STR : Create PaymentIntent
PY-->>C : 200 JSON {clientSecret,paymentIntentId}
C->>PY : POST /stripe/webhook (raw JSON)
PY->>ORD : Update payment/order status
PY-->>C : 200 JSON {received : true}
C->>PY : POST /iyzico/create-payment
PY->>ORD : Validate and prepare request
PY-->>C : 200 JSON {success,paymentId,status}
C->>PY : POST /paytr/create-payment
PY-->>C : 200 JSON {success,paymentUrl,paytrParams}
C->>PY : POST /paytr/callback
PY->>ORD : Update payment/order status
PY-->>C : 200 OK/ERROR
C->>PY : POST /cash-on-delivery
PY->>ORD : Confirm order with pending payment
PY-->>C : 200 JSON {success,message}
C->>PY : POST /bank-transfer
PY-->>C : 200 JSON {success,bankInfo,message}
C->>PY : GET /status/ : orderId (auth)
PY->>ORD : Validate ownership/admin
PY-->>C : 200 JSON {paymentStatus,...}
```

Security considerations:
- Webhook verification uses Stripe signature.
- PayTR callback requires hash verification (currently commented; see implementation notes).
- Payment status checks enforce ownership or admin privileges.

**Diagram sources**
- [payments.js:10-41](file://routes/payments.js#L10-L41)
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [payments.js:206-280](file://routes/payments.js#L206-L280)
- [payments.js:282-311](file://routes/payments.js#L282-L311)
- [payments.js:313-359](file://routes/payments.js#L313-L359)
- [payments.js:383-409](file://routes/payments.js#L383-L409)

**Section sources**
- [payments.js:1-418](file://routes/payments.js#L1-L418)

### Shipping API (/api/shipping)
Provides shipping cost calculation, multi-carrier comparison, shipment creation, and tracking lookup. Admin-protected for shipment operations.

```mermaid
sequenceDiagram
participant C as "Client"
participant SH as "/api/shipping"
participant ORD as "Order Model"
C->>SH : POST /calculate-shipping
SH-->>C : 200 JSON {cost,deliveryTime,features}
C->>SH : POST /compare-shipping
SH-->>C : 200 JSON {options,recommended}
C->>SH : POST /create-shipment (auth,admin)
SH->>ORD : Update tracking number and status
SH-->>C : 200 JSON {trackingNumber,estimatedDelivery}
C->>SH : GET /track/ : trackingNumber
SH-->>C : 200 JSON {trackingHistory,status,...}
```

Carrier-specific logic:
- Calculates costs based on weight/volume/value and carrier rules.
- Generates tracking numbers and simulates carrier APIs.

**Diagram sources**
- [shipping.js:9-64](file://routes/shipping.js#L9-L64)
- [shipping.js:66-121](file://routes/shipping.js#L66-L121)
- [shipping.js:123-181](file://routes/shipping.js#L123-L181)
- [shipping.js:183-246](file://routes/shipping.js#L183-L246)

**Section sources**
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)

## Dependency Analysis
- Route-to-middleware dependencies:
  - [auth.js:5-6](file://routes/auth.js#L5-L6) depends on [auth.js:1-30](file://middleware/auth.js#L1-L30).
  - [users.js:5-6](file://routes/users.js#L5-L6), [orders.js:5-6](file://routes/orders.js#L5-L6), [payments.js:5-6](file://routes/payments.js#L5-L6) depend on [auth.js:1-30](file://middleware/auth.js#L1-L30).
  - [admin.js:10-17](file://routes/admin.js#L10-L17), [analytics.js:9-11](file://routes/analytics.js#L9-L11), [shipping.js:124-126](file://routes/shipping.js#L124-L126) depend on [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17).
- Route-to-model dependencies:
  - [auth.js:4-4](file://routes/auth.js#L4-L4) → [User.js:1-62](file://models/User.js#L1-L62)
  - [products.js:2-5](file://routes/products.js#L2-L5) → [Product.js:1-71](file://models/Product.js#L1-L71)
  - [orders.js:2-5](file://routes/orders.js#L2-L5) → [Order.js:1-74](file://models/Order.js#L1-L74)
  - [users.js:2-6](file://routes/users.js#L2-L6) → [User.js:1-62](file://models/User.js#L1-L62), [Order.js:1-74](file://models/Order.js#L1-L74)
  - [admin.js:3-11](file://routes/admin.js#L3-L11) → [User.js:1-62](file://models/User.js#L1-L62), [Product.js:1-71](file://models/Product.js#L1-L71), [Order.js:1-74](file://models/Order.js#L1-L74), [Campaign.js](file://models/Campaign.js#L1-L?), [Banner.js](file://models/Banner.js#L1-L?)
  - [marketing.js:2-5](file://routes/marketing.js#L2-L5) → [Campaign.js](file://models/Campaign.js#L1-L?), [Order.js:1-74](file://models/Order.js#L1-L74), [User.js:1-62](file://models/User.js#L1-L62)
  - [integrations.js:2-6](file://routes/integrations.js#L2-L6) → [Product.js:1-71](file://models/Product.js#L1-L71), [Order.js:1-74](file://models/Order.js#L1-L74)
  - [payments.js:2-6](file://routes/payments.js#L2-L6) → [Order.js:1-74](file://models/Order.js#L1-L74)
  - [shipping.js:2-5](file://routes/shipping.js#L2-L5) → [Order.js:1-74](file://models/Order.js#L1-L74)

```mermaid
graph LR
subgraph "Routes"
RA["/api/auth"]
RP["/api/products"]
RO["/api/orders"]
RU["/api/users"]
RAD["/api/admin"]
RM["/api/marketing"]
RI["/api/integrations"]
RAN["/api/analytics"]
RPY["/api/payments"]
RSH["/api/shipping"]
end
subgraph "Middleware"
MA["auth.js"]
MAD["adminAuth.js"]
end
subgraph "Models"
MU["User.js"]
MP["Product.js"]
MO["Order.js"]
end
RA --> MA
RU --> MA
RO --> MA
RPY --> MA
RSH --> MA
RSH --> MAD
RAD --> MA
RAD --> MAD
RAN --> MAD
RA --> MU
RU --> MU
RU --> MO
RO --> MO
RO --> MP
RO --> MU
RAD --> MU
RAD --> MP
RAD --> MO
RP --> MP
RM --> MU
RM --> MO
RI --> MP
RI --> MO
RPY --> MO
```

**Diagram sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

## Performance Considerations
- Pagination and aggregation:
  - Use limit/skip for large collections and aggregation pipelines for analytics to avoid loading entire datasets.
- Indexing:
  - Text indexes on product names/descriptions/tags and virtual slugs improve search performance.
- Population vs. denormalization:
  - Populate only necessary fields to reduce payload sizes; consider selective projections.
- Caching:
  - Cache frequently accessed static data (e.g., categories, brands) to reduce database load.
- Asynchronous operations:
  - Batch operations (bulk imports/updates) and parallel validations reduce latency.

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures:
  - Missing or invalid Authorization header: ensure Bearer token is present and valid.
  - Inactive account: verify user.isActive flag.
- Authorization errors:
  - Admin-only endpoints return 403 if user.role is not admin.
- Validation errors:
  - Route handlers return structured JSON messages for missing fields, duplicates, or business rule violations.
- Payment/webhook issues:
  - Verify Stripe webhook signatures and ensure callbacks update order/payment statuses accordingly.
- Shipping tracking:
  - Ensure tracking numbers are associated with the correct carrier; fallback logic returns simulated tracking data.

**Section sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [shipping.js:183-246](file://routes/shipping.js#L183-L246)

## Conclusion
The API employs a clean, modular routing structure with strong separation of concerns. Authentication and admin authorization are consistently applied across routes. RESTful patterns, pagination, aggregation, and robust error handling provide a solid foundation for scalable e-commerce operations. Extending functionality involves adding new route modules, applying appropriate middleware, and integrating with models while maintaining consistent response formats and validation strategies.