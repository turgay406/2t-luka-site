# Admin API

<cite>
**Referenced Files in This Document**
- [routes/admin.js](file://routes/admin.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [models/User.js](file://models/User.js)
- [models/Product.js](file://models/Product.js)
- [models/Order.js](file://models/Order.js)
- [models/Category.js](file://models/Category.js)
- [models/Brand.js](file://models/Brand.js)
- [models/Campaign.js](file://models/Campaign.js)
- [models/Banner.js](file://models/Banner.js)
- [routes/analytics.js](file://routes/analytics.js)
- [routes/users.js](file://routes/users.js)
- [routes/orders.js](file://routes/orders.js)
- [routes/products.js](file://routes/products.js)
- [client/src/pages/Admin/components/AdminDashboard.js](file://client/src/pages/Admin/components/AdminDashboard.js)
- [client/src/pages/Admin/AdminPanel.js](file://client/src/pages/Admin/AdminPanel.js)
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
This document provides comprehensive API documentation for administrative endpoints. It covers admin dashboard data retrieval, user management, product moderation, order administration, and system analytics. It also documents endpoints for user role management, content moderation, system configuration, and reporting. Administrative authentication requirements, permission-based access control, and audit logging endpoints are detailed, along with examples for admin analytics queries, user activity monitoring, and system health checks. Security considerations for admin endpoints and administrative workflows are addressed.

## Project Structure
The admin API is implemented as Express routes grouped under a dedicated admin router. Access to admin endpoints is protected by two middleware layers: general authentication and admin-specific authorization. Data models define the domain entities used by admin operations. The frontend admin panel integrates with these APIs to present dashboards and management screens.

```mermaid
graph TB
subgraph "Admin API Layer"
AdminRouter["routes/admin.js"]
AdminAuth["middleware/adminAuth.js"]
AuthMW["middleware/auth (referenced)"]
end
subgraph "Models"
UserModel["models/User.js"]
ProductModel["models/Product.js"]
OrderModel["models/Order.js"]
CategoryModel["models/Category.js"]
BrandModel["models/Brand.js"]
CampaignModel["models/Campaign.js"]
BannerModel["models/Banner.js"]
end
subgraph "Other Routes"
AnalyticsRouter["routes/analytics.js"]
UsersRouter["routes/users.js"]
OrdersRouter["routes/orders.js"]
ProductsRouter["routes/products.js"]
end
subgraph "Frontend Admin"
AdminPanel["client/src/pages/Admin/AdminPanel.js"]
AdminDashboard["client/src/pages/Admin/components/AdminDashboard.js"]
end
AdminRouter --> AdminAuth
AdminRouter --> UserModel
AdminRouter --> ProductModel
AdminRouter --> OrderModel
AdminRouter --> CategoryModel
AdminRouter --> BrandModel
AdminRouter --> CampaignModel
AdminRouter --> BannerModel
AnalyticsRouter --> AdminAuth
UsersRouter --> AdminAuth
OrdersRouter --> AdminAuth
ProductsRouter --> AdminAuth
AdminPanel --> AdminDashboard
AdminDashboard --> AdminRouter
```

**Diagram sources**
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)
- [models/Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [models/Banner.js:1-45](file://models/Banner.js#L1-L45)
- [routes/analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [routes/users.js:1-594](file://routes/users.js#L1-L594)
- [routes/orders.js:1-356](file://routes/orders.js#L1-L356)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [client/src/pages/Admin/AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [client/src/pages/Admin/components/AdminDashboard.js:1-190](file://client/src/pages/Admin/components/AdminDashboard.js#L1-L190)

**Section sources**
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)
- [models/Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [models/Banner.js:1-45](file://models/Banner.js#L1-L45)
- [routes/analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [routes/users.js:1-594](file://routes/users.js#L1-L594)
- [routes/orders.js:1-356](file://routes/orders.js#L1-L356)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [client/src/pages/Admin/AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [client/src/pages/Admin/components/AdminDashboard.js:1-190](file://client/src/pages/Admin/components/AdminDashboard.js#L1-L190)

## Core Components
- Admin Router: Centralized Express router for admin endpoints. Applies shared authentication and admin authorization middleware.
- Admin Authorization Middleware: Ensures requests originate from authenticated users with admin role.
- Data Models: Define entities used across admin operations (User, Product, Order, Category, Brand, Campaign, Banner).
- Analytics Router: Provides system-wide analytics endpoints used by admin dashboards.
- Other Related Routers: Users, Orders, Products routers support admin features and are protected by admin middleware where applicable.

Key responsibilities:
- Admin dashboard statistics aggregation
- Product CRUD and bulk operations
- Order listing, filtering, and status updates
- User listing, profile updates, role management, and account deactivation
- Content and marketing management (categories, campaigns, banners)
- Analytics reports (sales trends, top products, category performance, customer analysis)

**Section sources**
- [routes/admin.js:15-73](file://routes/admin.js#L15-L73)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/User.js:10](file://models/User.js#L10)
- [routes/analytics.js:9-84](file://routes/analytics.js#L9-L84)

## Architecture Overview
The admin API follows a layered architecture:
- Presentation: Express routes under /api/admin and analytics endpoints
- Authorization: auth middleware (general user auth) and adminAuth middleware (role check)
- Domain: Mongoose models representing business entities
- Frontend: Admin panel components consuming admin endpoints

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant Router as "routes/admin.js"
participant Auth as "middleware/auth"
participant AdminAuth as "middleware/adminAuth"
participant Model as "Mongoose Models"
Client->>Router : GET /api/admin/dashboard
Router->>Auth : require auth
Auth-->>Router : req.user populated
Router->>AdminAuth : require admin role
AdminAuth-->>Router : authorized
Router->>Model : Aggregate stats, counts, joins
Model-->>Router : Results
Router-->>Client : JSON stats payload
```

**Diagram sources**
- [routes/admin.js:15-73](file://routes/admin.js#L15-L73)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/Order.js:18-22](file://models/Order.js#L18-L22)

**Section sources**
- [routes/admin.js:15-73](file://routes/admin.js#L15-L73)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Detailed Component Analysis

### Admin Authentication and Authorization
- Authentication middleware attaches user context to requests.
- Admin authorization middleware validates:
  - Presence of authenticated user
  - Admin role requirement
  - Returns appropriate HTTP status codes on failure

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckAuth["Check auth middleware"]
CheckAuth --> HasUser{"Has req.user?"}
HasUser --> |No| Unauthorized["401 Not Authorized"]
HasUser --> |Yes| CheckRole["Check role == 'admin'"]
CheckRole --> IsAdmin{"Is admin?"}
IsAdmin --> |No| Forbidden["403 Forbidden"]
IsAdmin --> |Yes| Next["Call next()"]
Next --> End(["Proceed to Handler"])
```

**Diagram sources**
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

**Section sources**
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/User.js:10](file://models/User.js#L10)

### Admin Dashboard Endpoints
- Endpoint: GET /api/admin/dashboard
- Purpose: Retrieve aggregated dashboard metrics including totals, monthly/weekly orders and revenue, top-selling products, and recent orders.
- Query parameters: None
- Response: Dashboard summary object with counts and arrays for top products and recent orders.

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant Router as "routes/admin.js"
participant OrderModel as "models/Order.js"
participant UserModel as "models/User.js"
participant ProductModel as "models/Product.js"
Client->>Router : GET /api/admin/dashboard
Router->>UserModel : count customers
Router->>ProductModel : count products
Router->>OrderModel : count orders
Router->>OrderModel : monthly revenue aggregation
Router->>OrderModel : weekly revenue aggregation
Router->>OrderModel : top products aggregation + lookup
Router->>OrderModel : recent orders populate user
OrderModel-->>Router : Aggregated results
Router-->>Client : Dashboard JSON
```

**Diagram sources**
- [routes/admin.js:19-73](file://routes/admin.js#L19-L73)
- [models/Order.js:18-22](file://models/Order.js#L18-L22)
- [models/User.js:10](file://models/User.js#L10)
- [models/Product.js:13](file://models/Product.js#L13)

**Section sources**
- [routes/admin.js:19-73](file://routes/admin.js#L19-L73)

### Product Management Endpoints
- List products with filtering and pagination
  - GET /api/admin/products
  - Query params: page, limit, search, category, brand, status
  - Response: paginated products with metadata
- Create product
  - POST /api/admin/products
  - Body: product fields
  - Response: created product
- Update product
  - PUT /api/admin/products/:id
  - Path param: product id
  - Response: updated product
- Delete product
  - DELETE /api/admin/products/:id
  - Response: deletion confirmation
- Bulk import products
  - POST /api/admin/products/bulk-import
  - Body: array of product objects
  - Response: import summary
- Bulk update products
  - POST /api/admin/products/bulk-update
  - Body: array of update objects { id, data }
  - Response: batch update summary

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant Router as "routes/admin.js"
participant ProductModel as "models/Product.js"
Client->>Router : GET /api/admin/products?page=1&limit=20&search=...
Router->>ProductModel : find + populate + paginate
ProductModel-->>Router : Products + total
Router-->>Client : Paginated products
Client->>Router : POST /api/admin/products
Router->>ProductModel : save new product
ProductModel-->>Router : Saved product
Router-->>Client : 201 Created
```

**Diagram sources**
- [routes/admin.js:76-163](file://routes/admin.js#L76-L163)
- [models/Product.js:13](file://models/Product.js#L13)

**Section sources**
- [routes/admin.js:76-163](file://routes/admin.js#L76-L163)

### Order Administration Endpoints
- List orders with filtering and pagination
  - GET /api/admin/orders
  - Query params: page, limit, status, dateFrom, dateTo, search
  - Response: paginated orders with user and items populated
- Update order status
  - PUT /api/admin/orders/:id/status
  - Body: status, trackingNumber, notes
  - Response: updated order

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant Router as "routes/admin.js"
participant OrderModel as "models/Order.js"
Client->>Router : GET /api/admin/orders?page=1&limit=20&status=pending
Router->>OrderModel : find + populate user/items
OrderModel-->>Router : Orders + total
Router-->>Client : Paginated orders
Client->>Router : PUT /api/admin/orders/ : id/status
Router->>OrderModel : findByIdAndUpdate
OrderModel-->>Router : Updated order
Router-->>Client : Order
```

**Diagram sources**
- [routes/admin.js:166-223](file://routes/admin.js#L166-L223)
- [models/Order.js:5-64](file://models/Order.js#L5-L64)

**Section sources**
- [routes/admin.js:166-223](file://routes/admin.js#L166-L223)

### User Management Endpoints
- List users with filtering and pagination
  - GET /api/admin/users
  - Query params: page, limit, role, search
  - Response: paginated users (passwords excluded)
- Update user profile
  - PUT /api/admin/users/:id
  - Path param: user id
  - Body: fields to update (password supported)
  - Response: updated user (passwords excluded)
- Additional admin user endpoints (from users router):
  - Get all users: GET /api/users [protected by auth + adminAuth]
  - Get user detail: GET /api/users/:userId [protected]
  - Create dealer: POST /api/users/create-dealer [protected]
  - Update dealer: PUT /api/users/dealer/:userId [protected]
  - Toggle user active status: PUT /api/users/:userId/status [protected]
  - Delete user: DELETE /api/users/:userId [protected]
  - User statistics overview: GET /api/users/stats/overview [protected]

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant Router as "routes/admin.js"
participant UsersRouter as "routes/users.js"
participant UserModel as "models/User.js"
Client->>Router : GET /api/admin/users?page=1&limit=20&role=admin
Router->>UserModel : find + select(-password)
UserModel-->>Router : Users + total
Router-->>Client : Paginated users
Client->>UsersRouter : PUT /api/users/ : userId/status
UsersRouter->>UserModel : findByIdAndUpdate
UserModel-->>UsersRouter : Updated user
UsersRouter-->>Client : Confirmation
```

**Diagram sources**
- [routes/admin.js:226-274](file://routes/admin.js#L226-L274)
- [routes/users.js:324-530](file://routes/users.js#L324-L530)
- [models/User.js:10](file://models/User.js#L10)

**Section sources**
- [routes/admin.js:226-274](file://routes/admin.js#L226-L274)
- [routes/users.js:324-530](file://routes/users.js#L324-L530)

### Content and System Configuration Endpoints
- Categories
  - GET /api/admin/categories
  - Response: sorted categories
- Campaigns
  - GET /api/admin/campaigns
  - Response: campaigns sorted by creation date
- Banners
  - GET /api/admin/banners
  - Response: banners sorted by order
- Additional endpoints (from users router):
  - Dealer management endpoints (create, update, list) [protected]

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant Router as "routes/admin.js"
participant CategoryModel as "models/Category.js"
participant CampaignModel as "models/Campaign.js"
participant BannerModel as "models/Banner.js"
Client->>Router : GET /api/admin/categories
Router->>CategoryModel : find + sort
CategoryModel-->>Router : Categories
Router-->>Client : Categories
Client->>Router : GET /api/admin/campaigns
Router->>CampaignModel : find + sort
CampaignModel-->>Router : Campaigns
Router-->>Client : Campaigns
Client->>Router : GET /api/admin/banners
Router->>BannerModel : find + sort
BannerModel-->>Router : Banners
Router-->>Client : Banners
```

**Diagram sources**
- [routes/admin.js:277-334](file://routes/admin.js#L277-L334)
- [models/Category.js:3-15](file://models/Category.js#L3-L15)
- [models/Campaign.js:3-40](file://models/Campaign.js#L3-L40)
- [models/Banner.js:3-35](file://models/Banner.js#L3-L35)

**Section sources**
- [routes/admin.js:277-334](file://routes/admin.js#L277-L334)

### Analytics and Reporting Endpoints
- Sales analytics
  - GET /api/admin/analytics/sales
  - Query params: period (days)
  - Response: daily aggregated sales data
- Product analytics
  - GET /api/admin/analytics/products
  - Response: top products by quantity and revenue
- General analytics overview
  - GET /api/analytics/overview [protected by adminAuth]
  - Response: total revenue, orders, customers, products, growth percentages
- Sales trend
  - GET /api/analytics/sales-trend [protected]
  - Response: daily revenue and order counts
- Top products
  - GET /api/analytics/top-products [protected]
  - Response: top N products by units sold and revenue
- Category performance
  - GET /api/analytics/category-performance [protected]
  - Response: revenue and units sold by category
- Customer analysis
  - GET /api/analytics/customer-analysis [protected]
  - Response: new vs returning customers, top spenders, city distribution

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant AdminRouter as "routes/admin.js"
participant AnalyticsRouter as "routes/analytics.js"
participant OrderModel as "models/Order.js"
Client->>AdminRouter : GET /api/admin/analytics/sales?period=30
AdminRouter->>OrderModel : aggregate daily sales
OrderModel-->>AdminRouter : Sales data
AdminRouter-->>Client : Sales data
Client->>AnalyticsRouter : GET /api/analytics/overview?period=30
AnalyticsRouter->>OrderModel : aggregate overview metrics
OrderModel-->>AnalyticsRouter : Stats
AnalyticsRouter-->>Client : Overview
```

**Diagram sources**
- [routes/admin.js:337-389](file://routes/admin.js#L337-L389)
- [routes/analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [models/Order.js:18-22](file://models/Order.js#L18-L22)

**Section sources**
- [routes/admin.js:337-389](file://routes/admin.js#L337-L389)
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)

### Frontend Integration Examples
- Admin dashboard fetches:
  - Dashboard metrics: GET /api/admin/dashboard
  - Sales analytics: GET /api/admin/analytics/sales?period=30
- Admin panel navigation includes routes for:
  - Dashboard, Product Management, Order Management, User Management, Campaign Management, Banner Management, Analytics, Settings

```mermaid
sequenceDiagram
participant Dashboard as "AdminDashboard Component"
participant API as "Admin API"
Dashboard->>API : GET /api/admin/dashboard
API-->>Dashboard : Dashboard data
Dashboard->>API : GET /api/admin/analytics/sales?period=30
API-->>Dashboard : Sales trend data
```

**Diagram sources**
- [client/src/pages/Admin/components/AdminDashboard.js:72-90](file://client/src/pages/Admin/components/AdminDashboard.js#L72-L90)
- [client/src/pages/Admin/AdminPanel.js:71-80](file://client/src/pages/Admin/AdminPanel.js#L71-L80)

**Section sources**
- [client/src/pages/Admin/components/AdminDashboard.js:72-90](file://client/src/pages/Admin/components/AdminDashboard.js#L72-L90)
- [client/src/pages/Admin/AdminPanel.js:71-80](file://client/src/pages/Admin/AdminPanel.js#L71-L80)

## Dependency Analysis
Admin endpoints depend on:
- Authentication and authorization middleware
- Mongoose models for data access
- Aggregation pipelines for analytics
- Population of related entities for richer responses

```mermaid
graph LR
AdminRouter["routes/admin.js"] --> AdminAuth["middleware/adminAuth.js"]
AdminRouter --> UserModel["models/User.js"]
AdminRouter --> ProductModel["models/Product.js"]
AdminRouter --> OrderModel["models/Order.js"]
AdminRouter --> CategoryModel["models/Category.js"]
AdminRouter --> BrandModel["models/Brand.js"]
AdminRouter --> CampaignModel["models/Campaign.js"]
AdminRouter --> BannerModel["models/Banner.js"]
AnalyticsRouter["routes/analytics.js"] --> AdminAuth
UsersRouter["routes/users.js"] --> AdminAuth
OrdersRouter["routes/orders.js"] --> AdminAuth
ProductsRouter["routes/products.js"] --> AdminAuth
```

**Diagram sources**
- [routes/admin.js:1-17](file://routes/admin.js#L1-L17)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)
- [models/Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [models/Banner.js:1-45](file://models/Banner.js#L1-L45)
- [routes/analytics.js:1-12](file://routes/analytics.js#L1-L12)
- [routes/users.js:1-7](file://routes/users.js#L1-L7)
- [routes/orders.js:1-7](file://routes/orders.js#L1-L7)
- [routes/products.js:1-6](file://routes/products.js#L1-L6)

**Section sources**
- [routes/admin.js:1-17](file://routes/admin.js#L1-L17)
- [routes/analytics.js:1-12](file://routes/analytics.js#L1-L12)
- [routes/users.js:1-7](file://routes/users.js#L1-L7)
- [routes/orders.js:1-7](file://routes/orders.js#L1-L7)
- [routes/products.js:1-6](file://routes/products.js#L1-L6)

## Performance Considerations
- Aggregation pipelines: Dashboard and analytics endpoints rely on MongoDB aggregation. Ensure proper indexing on date fields and status fields used in filters.
- Pagination: Admin endpoints implement pagination to avoid large payloads. Use page and limit query parameters to constrain results.
- Population: Populate only necessary fields to reduce payload size (e.g., user emails, product images).
- Bulk operations: Use bulk import and bulk update endpoints to minimize round trips for mass changes.
- Caching: Consider caching static lists (categories, brands) and dashboard summaries with appropriate invalidation.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- 401 Not Authorized: Ensure the request includes a valid session/token recognized by the auth middleware.
- 403 Forbidden: Verify the authenticated user has role set to admin.
- 404 Not Found: Resource not found (e.g., product, order, user). Confirm identifiers and existence.
- 400 Bad Request: Validation errors during creation/update (e.g., missing required fields, invalid data).
- 500 Internal Server Error: Server-side failures during aggregation or database operations.

Audit logging:
- Implement request logging around admin endpoints to capture who performed actions and when.
- Log sensitive operations (user status toggles, product deletions, bulk updates) with full request context.

**Section sources**
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/admin.js:20-73](file://routes/admin.js#L20-L73)

## Conclusion
The admin API provides a comprehensive set of endpoints for managing products, orders, users, and content, backed by robust authorization and analytics capabilities. By adhering to the documented endpoints, query parameters, and security practices, administrators can efficiently operate the platform while maintaining strong access controls and observability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Endpoint Reference Summary
- Admin Dashboard
  - GET /api/admin/dashboard
- Product Management
  - GET /api/admin/products
  - POST /api/admin/products
  - PUT /api/admin/products/:id
  - DELETE /api/admin/products/:id
  - POST /api/admin/products/bulk-import
  - POST /api/admin/products/bulk-update
- Order Administration
  - GET /api/admin/orders
  - PUT /api/admin/orders/:id/status
- User Management
  - GET /api/admin/users
  - PUT /api/admin/users/:id
  - GET /api/users [protected]
  - GET /api/users/:userId [protected]
  - POST /api/users/create-dealer [protected]
  - PUT /api/users/dealer/:userId [protected]
  - PUT /api/users/:userId/status [protected]
  - DELETE /api/users/:userId [protected]
  - GET /api/users/stats/overview [protected]
- Content and Configuration
  - GET /api/admin/categories
  - GET /api/admin/campaigns
  - GET /api/admin/banners
- Analytics
  - GET /api/admin/analytics/sales?period=30
  - GET /api/admin/analytics/products
  - GET /api/analytics/overview?period=30 [protected]
  - GET /api/analytics/sales-trend?period=30 [protected]
  - GET /api/analytics/top-products?limit=10 [protected]
  - GET /api/analytics/category-performance [protected]
  - GET /api/analytics/customer-analysis [protected]

**Section sources**
- [routes/admin.js:19-389](file://routes/admin.js#L19-L389)
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [routes/users.js:324-592](file://routes/users.js#L324-L592)