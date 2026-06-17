# System API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [auth.js](file://routes/auth.js)
- [users.js](file://routes/users.js)
- [seo.js](file://routes/seo.js)
- [shipping.js](file://routes/shipping.js)
- [admin.js](file://routes/admin.js)
- [analytics.js](file://routes/analytics.js)
- [marketing.js](file://routes/marketing.js)
- [integrations.js](file://routes/integrations.js)
- [auth.middleware.js](file://middleware/auth.js)
- [adminAuth.middleware.js](file://middleware/adminAuth.js)
- [User.js](file://models/User.js)
- [Order.js](file://models/Order.js)
- [Product.js](file://models/Product.js)
- [Category.js](file://models/Category.js)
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
This document provides comprehensive API documentation for system-level endpoints across SEO optimization, shipping integration, user management, administrative dashboards, analytics, marketing, and marketplace integrations. It covers endpoint definitions, request/response patterns, authentication and authorization requirements, and practical examples for common workflows such as SEO sitemap generation, shipping rate calculation and tracking, user profile management, and administrative reporting.

## Project Structure
The backend is an Express.js server exposing a set of RESTful API endpoints grouped under the /api namespace. Routes are organized by functional domain, with shared middleware enforcing authentication and admin privileges. Data models define the schema for users, orders, products, categories, and related entities.

```mermaid
graph TB
Server["Express Server<br/>server.js"] --> RoutesAuth["/api/auth<br/>routes/auth.js"]
Server --> RoutesUsers["/api/users<br/>routes/users.js"]
Server --> RoutesSEO["/api/seo<br/>routes/seo.js"]
Server --> RoutesShipping["/api/shipping<br/>routes/shipping.js"]
Server --> RoutesAdmin["/api/admin<br/>routes/admin.js"]
Server --> RoutesAnalytics["/api/analytics<br/>routes/analytics.js"]
Server --> RoutesMarketing["/api/marketing<br/>routes/marketing.js"]
Server --> RoutesIntegrations["/api/integrations<br/>routes/integrations.js"]
AuthMW["Auth Middleware<br/>middleware/auth.js"] --> RoutesAuth
AuthMW --> RoutesUsers
AuthMW --> RoutesMarketing
AdminMW["Admin Middleware<br/>middleware/adminAuth.js"] --> RoutesAdmin
AdminMW --> RoutesIntegrations
```

**Diagram sources**
- [server.js:62-72](file://server.js#L62-L72)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [auth.middleware.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.middleware.js:1-17](file://middleware/adminAuth.js#L1-L17)

**Section sources**
- [server.js:29-72](file://server.js#L29-L72)

## Core Components
- Authentication and Authorization: JWT-based authentication with middleware validating tokens and enforcing admin roles.
- User Management: End-to-end user profile operations, password management, address handling, order history, favorites, and admin CRUD for users.
- SEO: Dynamic sitemap generation and robots.txt serving.
- Shipping: Multi-carrier shipping cost estimation, comparison, shipment creation, and tracking.
- Administration: Dashboard statistics, product/order/user management, bulk operations, analytics reports.
- Marketing: Campaigns, coupon validation, cart reminders, exit offers, personalized recommendations, points system, and WhatsApp order intake.
- Integrations: Marketplace sync (Trendyol, N11, Hepsiburada), price comparison XML feeds, Google Merchant and Facebook Catalog feeds, and marketplace order synchronization.

**Section sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [auth.middleware.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.middleware.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Architecture Overview
The system follows a layered architecture:
- Entry points: server.js mounts routes and applies global middleware (security, CORS, rate limiting).
- Route handlers: implement business logic and orchestrate model operations.
- Middleware: enforce authentication and admin permissions.
- Models: define schemas and pre-save hooks for hashing and auto-numbering.

```mermaid
graph TB
Client["Client"] --> Security["Helmet + CORS + Rate Limit"]
Security --> Router["Express Router"]
Router --> AuthMW["auth.js"]
Router --> AdminMW["adminAuth.js"]
Router --> Handlers["Route Handlers"]
Handlers --> Models["Mongoose Models"]
Models --> MongoDB["MongoDB"]
```

**Diagram sources**
- [server.js:10-21](file://server.js#L10-L21)
- [auth.middleware.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.middleware.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Product.js:1-71](file://models/Product.js#L1-L71)

## Detailed Component Analysis

### Authentication and Authorization
- Purpose: Secure all protected endpoints via JWT and enforce admin-only access for administrative routes.
- Key behaviors:
  - Token extraction from Authorization header.
  - JWT verification and user lookup.
  - Active account validation.
  - Admin role enforcement for admin-only routes.

```mermaid
sequenceDiagram
participant C as "Client"
participant A as "auth.js"
participant U as "User Model"
C->>A : Request with Bearer token
A->>A : Verify token
A->>U : Find user by decoded ID
U-->>A : User object (no password)
A-->>C : Attach user to req and continue
```

**Diagram sources**
- [auth.middleware.js:4-28](file://middleware/auth.js#L4-L28)
- [User.js:52-60](file://models/User.js#L52-L60)

**Section sources**
- [auth.middleware.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.middleware.js:1-17](file://middleware/adminAuth.js#L1-L17)

### SEO Endpoints
- Sitemap generation: Builds an XML sitemap dynamically from static pages, products, categories, and brands.
- Robots.txt: Returns a robots.txt with disallow directives and sitemap URL.

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "seo.js GET /sitemap.xml"
participant P as "Product Model"
participant Cat as "Category Model"
participant Br as "Brand Model"
C->>S : GET /api/seo/sitemap.xml
S->>P : Find active products
S->>Cat : Find active categories
S->>Br : Find active brands
S-->>C : 200 XML sitemap
```

**Diagram sources**
- [seo.js:8-76](file://routes/seo.js#L8-L76)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)

**Section sources**
- [seo.js:1-91](file://routes/seo.js#L1-L91)

### Shipping Integration APIs
- Calculate shipping costs per carrier (Yurtiçi Kargo, MNG, UPS, Aras Kargo, Jetizz).
- Compare shipping costs across carriers.
- Create shipments and generate tracking numbers.
- Track shipments by tracking number.

```mermaid
sequenceDiagram
participant C as "Client"
participant Ship as "shipping.js"
participant O as "Order Model"
C->>Ship : POST /api/shipping/calculate-shipping
Ship-->>C : JSON {cost, deliveryTime, trackingAvailable, ...}
C->>Ship : POST /api/shipping/compare-shipping
Ship-->>C : JSON {options[], recommended}
C->>Ship : POST /api/shipping/create-shipment (admin)
Ship->>O : Load order
Ship-->>C : JSON {trackingNumber, estimatedDelivery}
C->>Ship : GET /api/shipping/track/ : trackingNumber
Ship-->>C : JSON tracking details
```

**Diagram sources**
- [shipping.js:10-181](file://routes/shipping.js#L10-L181)
- [shipping.js:184-246](file://routes/shipping.js#L184-L246)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)

### User Management Endpoints
- Profile retrieval and updates.
- Password change with validation.
- Address management (add/update/delete).
- Order history and details.
- Favorites management.
- Admin-only operations: list users, get user details with stats, create/update dealer, toggle user status, delete user, overview statistics.

```mermaid
sequenceDiagram
participant C as "Client"
participant U as "users.js"
participant UM as "User Model"
participant OM as "Order Model"
C->>U : GET /api/users/profile
U->>UM : FindById (authenticated)
UM-->>U : User (no password)
U-->>C : 200 User
C->>U : PUT /api/users/profile
U->>UM : Update fields (unique email check)
UM-->>U : Updated user
U-->>C : 200 Updated profile
C->>U : GET /api/users/orders?page=1&limit=10
U->>OM : Find with populate and pagination
OM-->>U : Orders + pagination
U-->>C : 200 Orders + pagination
```

**Diagram sources**
- [users.js:12-251](file://routes/users.js#L12-L251)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [users.js:1-594](file://routes/users.js#L1-L594)

### Administrative Dashboard and Reporting
- Dashboard overview: totals, monthly/weekly metrics, top products, recent orders.
- Product management: list, create, update, delete, bulk import/update.
- Order management: list with filters, update status with tracking and notes.
- User management: list with filters, update, admin-only endpoints.
- Analytics: sales trends, top products, category performance, customer analysis.

```mermaid
sequenceDiagram
participant A as "Admin Client"
participant Ad as "admin.js"
participant P as "Product Model"
participant O as "Order Model"
participant U as "User Model"
A->>Ad : GET /api/admin/dashboard
Ad->>U : Count customers
Ad->>P : Count products
Ad->>O : Count orders + revenue aggregates
Ad-->>A : JSON dashboard stats
A->>Ad : GET /api/admin/products?page=1&limit=20
Ad->>P : Find with populate and pagination
P-->>Ad : Products + pagination
Ad-->>A : 200 Products + pagination
```

**Diagram sources**
- [admin.js:20-73](file://routes/admin.js#L20-L73)
- [admin.js:76-139](file://routes/admin.js#L76-L139)
- [admin.js:166-223](file://routes/admin.js#L166-L223)
- [admin.js:226-274](file://routes/admin.js#L226-L274)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [admin.js:1-391](file://routes/admin.js#L1-L391)

### Analytics Endpoints
- Overview: total revenue, orders, customers, products, growth percentages.
- Sales trend: daily revenue and order counts over a period.
- Top products: aggregated by quantity and revenue.
- Category performance: revenue and units per category.
- Customer analysis: new vs returning customers, top spenders, city distribution.

```mermaid
flowchart TD
Start(["Request"]) --> ParsePeriod["Parse period query param"]
ParsePeriod --> BuildRange["Compute start date"]
BuildRange --> Aggregations["Run multiple aggregations"]
Aggregations --> Revenue["Total revenue"]
Aggregations --> Orders["Total orders"]
Aggregations --> Customers["New customers"]
Aggregations --> Products["Active products"]
Aggregations --> PreviousPeriod["Previous period aggregates"]
Revenue --> Growth["Compute growth percentages"]
Orders --> Growth
PreviousPeriod --> Growth
Growth --> Respond["Return overview JSON"]
```

**Diagram sources**
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)

**Section sources**
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)

### Marketing Endpoints
- Campaigns: list active campaigns with conditions and priorities.
- Coupon validation: eligibility checks, usage limits, user groups, first order, discount computation.
- Cart reminder emails: placeholder for sending reminders.
- Exit offers: dynamic discount codes based on cart total.
- Recommendations: personalized product suggestions based on purchase history.
- Points system: earn points for purchases/reviews/referrals, redeem points for discounts.
- WhatsApp order intake: simulate order creation and formatted message.

```mermaid
sequenceDiagram
participant C as "Client"
participant M as "marketing.js"
participant Cam as "Campaign Model"
participant Ord as "Order Model"
C->>M : POST /api/marketing/coupons/validate
M->>Cam : Find active coupon with conditions
M->>Ord : Check usage limits and first order
M-->>C : JSON {valid, discountAmount, type, description}
C->>M : GET /api/marketing/recommendations
M->>Ord : Aggregate user orders
M-->>C : JSON {recommendations, preferences}
```

**Diagram sources**
- [marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [marketing.js:211-273](file://routes/marketing.js#L211-L273)

**Section sources**
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)

### Marketplace Integrations
- Product sync to marketplaces (Trendyol, N11, Hepsiburada) with simulated API calls.
- Price comparison XML feeds for Cimri, Akakçe, Epey.
- Google Merchant Center and Facebook Catalog feeds.
- Sync marketplace orders and stock across platforms.

```mermaid
sequenceDiagram
participant A as "Admin Client"
participant I as "integrations.js"
participant P as "Product Model"
A->>I : POST /api/integrations/trendyol/products/sync
I->>P : Find active products by IDs
I-->>A : JSON {results, successCount, errorCount}
```

**Diagram sources**
- [integrations.js:13-90](file://routes/integrations.js#L13-L90)

**Section sources**
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)

## Dependency Analysis
- Route dependencies:
  - All routes depend on auth middleware except public endpoints.
  - Admin-only routes additionally depend on adminAuth middleware.
- Model dependencies:
  - Users, Orders, Products, Categories are central to most endpoints.
  - Shipping endpoints reference Order model for tracking and status updates.
  - Integrations reference Product model for marketplace metadata and stock sync.
- External integrations:
  - Marketplaces: Trendyol, N11, Hepsiburada (simulated).
  - Price comparison and catalog feeds: Cimri, Akakçe, Epey, Google Merchant Center, Facebook Catalog.

```mermaid
graph LR
Auth["auth.js"] --> Routes["All Protected Routes"]
AdminAuth["adminAuth.js"] --> AdminRoutes["Admin Routes"]
UserModel["User.js"] --> UsersRoutes["users.js"]
UserModel --> AuthRoutes["auth.js"]
OrderModel["Order.js"] --> ShippingRoutes["shipping.js"]
OrderModel --> AdminRoutes["admin.js"]
ProductModel["Product.js"] --> Integrations["integrations.js"]
ProductModel --> SEO["seo.js"]
CategoryModel["Category.js"] --> SEO["seo.js"]
```

**Diagram sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)

**Section sources**
- [server.js:62-72](file://server.js#L62-L72)

## Performance Considerations
- Rate limiting: Global rate limiter applied to protect against abuse.
- Pagination: Admin and user endpoints support pagination to reduce payload sizes.
- Aggregation queries: Analytics endpoints use aggregation pipelines; ensure appropriate indexing on frequently filtered fields.
- Middleware overhead: JWT verification and admin checks occur on protected routes; keep token sizes minimal.
- Bulk operations: Admin bulk import/update endpoints use unordered writes for resilience.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication failures:
  - Missing or invalid Authorization header.
  - Expired or malformed JWT.
  - Inactive user account.
- Authorization failures:
  - Non-admin attempts to access admin-only endpoints.
- Shipping errors:
  - Missing items or shipping address in requests.
  - Tracking number not found or unsupported carrier.
- User management errors:
  - Unique email constraint violations.
  - Attempting to delete users with active orders.
- Marketplace sync errors:
  - Simulated API failures logged in responses.
- Analytics errors:
  - Invalid date range or missing query parameters.

**Section sources**
- [auth.middleware.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.middleware.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [shipping.js:61-63](file://routes/shipping.js#L61-L63)
- [users.js:32-41](file://routes/users.js#L32-L41)
- [users.js:541-551](file://routes/users.js#L541-L551)
- [integrations.js:70-77](file://routes/integrations.js#L70-L77)

## Conclusion
The System API provides a robust foundation for e-commerce operations with strong emphasis on user management, SEO, shipping, administration, marketing, and marketplace integrations. The modular route structure, shared middleware, and well-defined models enable scalable development and maintenance. Administrators benefit from comprehensive dashboards and reporting, while clients enjoy secure authentication and streamlined user experiences.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Endpoint Reference Summary
- Authentication
  - POST /api/auth/register
  - POST /api/auth/login
  - GET /api/auth/profile
  - PUT /api/auth/profile
  - PUT /api/auth/change-password
  - POST /api/auth/address
  - PUT /api/auth/address/:addressId
  - DELETE /api/auth/address/:addressId
  - GET /api/auth/verify
- User Management
  - GET /api/users/profile
  - PUT /api/users/profile
  - PUT /api/users/change-password
  - POST /api/users/addresses
  - PUT /api/users/addresses/:addressId
  - DELETE /api/users/addresses/:addressId
  - GET /api/users/orders
  - GET /api/users/orders/:orderId
  - GET /api/users/favorites
  - POST /api/users/favorites/:productId
  - GET /api/users (admin)
  - GET /api/users/:userId (admin)
  - POST /api/users/create-dealer (admin)
  - PUT /api/users/dealer/:userId (admin)
  - PUT /api/users/:userId/status (admin)
  - DELETE /api/users/:userId (admin)
  - GET /api/users/stats/overview (admin)
- SEO
  - GET /api/seo/sitemap.xml
  - GET /api/seo/robots.txt
- Shipping
  - POST /api/shipping/calculate-shipping
  - POST /api/shipping/compare-shipping
  - POST /api/shipping/create-shipment (admin)
  - GET /api/shipping/track/:trackingNumber
- Administration
  - GET /api/admin/dashboard
  - GET /api/admin/products
  - POST /api/admin/products
  - PUT /api/admin/products/:id
  - DELETE /api/admin/products/:id
  - POST /api/admin/products/bulk-import
  - POST /api/admin/products/bulk-update
  - GET /api/admin/orders
  - PUT /api/admin/orders/:id/status
  - GET /api/admin/users
  - PUT /api/admin/users/:id
  - GET /api/admin/analytics/sales
  - GET /api/admin/analytics/products
- Analytics
  - GET /api/analytics/overview
  - GET /api/analytics/sales-trend
  - GET /api/analytics/top-products
  - GET /api/analytics/category-performance
  - GET /api/analytics/customer-analysis
- Marketing
  - GET /api/marketing/campaigns
  - POST /api/marketing/coupons/validate
  - POST /api/marketing/cart-reminder
  - POST /api/marketing/exit-offer
  - GET /api/marketing/recommendations
  - POST /api/marketing/points/earn
  - POST /api/marketing/points/redeem
  - POST /api/marketing/whatsapp-order
- Integrations
  - POST /api/integrations/trendyol/products/sync
  - POST /api/integrations/n11/products/sync
  - POST /api/integrations/hepsiburada/products/sync
  - GET /api/integrations/price-comparison/xml/:site
  - GET /api/integrations/google-merchant/feed.xml
  - GET /api/integrations/facebook-catalog/feed.xml
  - POST /api/integrations/sync-marketplace-orders
  - POST /api/integrations/sync-stock

**Section sources**
- [auth.js:8-210](file://routes/auth.js#L8-L210)
- [users.js:12-594](file://routes/users.js#L12-L594)
- [seo.js:8-89](file://routes/seo.js#L8-L89)
- [shipping.js:10-246](file://routes/shipping.js#L10-L246)
- [admin.js:20-391](file://routes/admin.js#L20-L391)
- [analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [marketing.js:9-391](file://routes/marketing.js#L9-L391)
- [integrations.js:13-515](file://routes/integrations.js#L13-L515)