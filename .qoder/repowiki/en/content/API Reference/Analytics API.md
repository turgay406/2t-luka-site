# Analytics API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [routes/analytics.js](file://routes/analytics.js)
- [routes/admin.js](file://routes/admin.js)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [models/Order.js](file://models/Order.js)
- [models/Product.js](file://models/Product.js)
- [models/User.js](file://models/User.js)
- [utils/socketManager.js](file://utils/socketManager.js)
- [client/src/pages/Admin/components/Analytics.js](file://client/src/pages/Admin/components/Analytics.js)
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
This document provides comprehensive API documentation for analytics and reporting endpoints. It covers sales analytics, user behavior insights, product performance metrics, and revenue reporting. The documentation includes endpoint definitions for dashboard data aggregation, trend analysis, conversion metrics, and custom report generation. It also outlines data export capabilities, filtering options, and real-time analytics endpoints. Practical examples for performance dashboards, sales forecasting, and business intelligence queries are included, along with data privacy considerations and analytics data retention policies.

## Project Structure
The analytics functionality is exposed via Express routes under the /api/analytics namespace. Authentication and authorization are enforced using JWT middleware and admin-only middleware. Data aggregation relies on MongoDB/Mongoose models for Orders, Products, and Users. Real-time features leverage Socket.IO for live updates and notifications.

```mermaid
graph TB
Client["Client Application"] --> API["Express Server"]
API --> AuthMW["Auth Middleware"]
API --> AdminMW["Admin Auth Middleware"]
API --> AnalyticsRoutes["Analytics Routes (/api/analytics)"]
API --> AdminRoutes["Admin Routes (/api/admin)"]
AnalyticsRoutes --> OrderModel["Order Model"]
AnalyticsRoutes --> ProductModel["Product Model"]
AnalyticsRoutes --> UserModel["User Model"]
AdminRoutes --> OrderModel
AdminRoutes --> ProductModel
AdminRoutes --> UserModel
API --> SocketIO["Socket.IO Manager"]
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [routes/analytics.js:1-12](file://routes/analytics.js#L1-L12)
- [routes/admin.js:15-17](file://routes/admin.js#L15-L17)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)
- [routes/analytics.js:1-12](file://routes/analytics.js#L1-L12)
- [routes/admin.js:15-17](file://routes/admin.js#L15-L17)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Core Components
- Authentication middleware validates JWT tokens and attaches the user profile to requests.
- Admin-only middleware ensures endpoints are accessible only to administrators.
- Analytics routes expose endpoints for overview statistics, sales trends, top products, category performance, and customer analysis.
- Admin routes include additional analytics endpoints for sales and product performance.
- Models define the data structures used for aggregations and joins across collections.

Key implementation references:
- Authentication and admin middleware: [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28), [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- Analytics endpoints: [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- Admin analytics endpoints: [routes/admin.js:337-389](file://routes/admin.js#L337-L389)
- Data models: [models/Order.js:1-74](file://models/Order.js#L1-L74), [models/Product.js:1-71](file://models/Product.js#L1-L71), [models/User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [routes/admin.js:337-389](file://routes/admin.js#L337-L389)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)

## Architecture Overview
The analytics API is mounted on the Express server and protected by authentication and admin authorization. Requests flow through middleware to route handlers that perform MongoDB aggregations. Aggregations join across collections to compute metrics such as revenue, order counts, top products, and customer segmentation.

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "Express Server"
participant A as "Auth Middleware"
participant AD as "Admin Auth Middleware"
participant AR as "Analytics Routes"
participant O as "Order Model"
participant P as "Product Model"
participant U as "User Model"
C->>S : "GET /api/analytics/overview"
S->>A : "Verify JWT"
A-->>S : "Attach user"
S->>AD : "Check admin role"
AD-->>S : "Allow"
S->>AR : "Dispatch handler"
AR->>O : "Aggregate revenue/orders/customers"
O-->>AR : "Aggregation results"
AR-->>C : "JSON response"
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)

## Detailed Component Analysis

### Authentication and Authorization
- Authentication middleware verifies JWT tokens, rejects missing or invalid tokens, and ensures the account is active. It attaches the user object to the request.
- Admin-only middleware checks that the user role is admin and blocks unauthorized access.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckToken["Extract Authorization Header"]
CheckToken --> HasToken{"Token Present?"}
HasToken --> |No| Unauthorized["401 Unauthorized"]
HasToken --> |Yes| VerifyToken["Verify JWT"]
VerifyToken --> ValidUser{"User Found & Active?"}
ValidUser --> |No| InvalidOrInactive["401 Invalid/Inactive"]
ValidUser --> |Yes| AttachUser["Attach User to Request"]
AttachUser --> NextMW["Next Middleware"]
NextMW --> AdminCheck["Admin Role Check"]
AdminCheck --> IsAdmin{"Role == admin?"}
IsAdmin --> |No| Forbidden["403 Forbidden"]
IsAdmin --> |Yes| Proceed["Proceed to Route Handler"]
```

**Diagram sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### Analytics Endpoints

#### Overview Statistics
- Endpoint: GET /api/analytics/overview
- Purpose: Returns total revenue, total orders, total customers, total products, revenue growth percentage, order growth percentage, and average order value for a specified period.
- Query parameters:
  - period: number of days for the window (default 30)
- Response fields:
  - totalRevenue, totalOrders, totalCustomers, totalProducts, revenueGrowth, orderGrowth, averageOrderValue

Implementation highlights:
- Uses Order aggregation to sum revenue excluding cancelled orders within the selected period.
- Counts new customers created within the period.
- Computes growth percentages by comparing to the previous identical period window.
- Calculates average order value from total revenue and total orders.

**Section sources**
- [routes/analytics.js:14-84](file://routes/analytics.js#L14-L84)

#### Sales Trend
- Endpoint: GET /api/analytics/sales-trend
- Purpose: Returns daily revenue and order counts aggregated over a specified period.
- Query parameters:
  - period: number of days (default 30)
- Response format:
  - Array of objects with date keys, revenue, and orders fields sorted chronologically

**Section sources**
- [routes/analytics.js:87-110](file://routes/analytics.js#L87-L110)

#### Top Products
- Endpoint: GET /api/analytics/top-products
- Purpose: Returns best-selling products by quantity sold, including derived revenue.
- Query parameters:
  - limit: maximum number of products (default 10)
- Response format:
  - Array of objects with product metadata joined from Product collection and computed totals

**Section sources**
- [routes/analytics.js:113-143](file://routes/analytics.js#L113-L143)

#### Category Performance
- Endpoint: GET /api/analytics/category-performance
- Purpose: Returns revenue and units sold per category by joining orders with products and categories.
- Response format:
  - Array of category-level aggregates sorted by revenue descending

**Section sources**
- [routes/analytics.js:146-183](file://routes/analytics.js#L146-L183)

#### Customer Analysis
- Endpoint: GET /api/analytics/customer-analysis
- Purpose: Returns new customers, returning customers, top spending customers, and customer distribution by city.
- Response fields:
  - newCustomers, returningCustomers, topCustomers, customersByLocation

**Section sources**
- [routes/analytics.js:186-277](file://routes/analytics.js#L186-L277)

### Admin Analytics Endpoints

#### Sales Analytics
- Endpoint: GET /api/admin/analytics/sales
- Purpose: Daily sales trend for a given period (revenue and order count).
- Query parameters:
  - period: number of days (default 30)
- Response format:
  - Array of daily aggregates sorted chronologically

**Section sources**
- [routes/admin.js:337-360](file://routes/admin.js#L337-L360)

#### Product Analytics
- Endpoint: GET /api/admin/analytics/products
- Purpose: Top 20 products by quantity sold and derived revenue.
- Response format:
  - Array of product-level aggregates with joined product info

**Section sources**
- [routes/admin.js:362-389](file://routes/admin.js#L362-L389)

### Data Models Used in Analytics

```mermaid
erDiagram
ORDER {
string orderNumber
objectid user
array items
number subtotal
number tax
number shipping
number discount
number total
string currency
enum status
enum paymentStatus
string paymentMethod
object paymentDetails
object shippingAddress
object billingAddress
string shippingMethod
string trackingNumber
date estimatedDelivery
string notes
date createdAt
date updatedAt
}
PRODUCT {
string name
string description
string shortDescription
number price
number salePrice
string sku
string barcode
objectid category
objectid brand
array images
number stock
number minStock
number weight
object dimensions
string seoTitle
string seoDescription
array seoKeywords
array tags
array variants
array specifications
boolean isActive
boolean isFeatured
number rating
number reviewCount
number soldCount
number viewCount
object marketplace
date createdAt
date updatedAt
}
USER {
string email
string password
string firstName
string lastName
string phone
enum role
array addresses
object dealerInfo
object preferences
number points
number totalSpent
date lastLogin
boolean isActive
boolean emailVerified
boolean phoneVerified
date createdAt
}
ORDER }o--|| USER : "placed_by"
ORDER }o--o{ PRODUCT : "contains"
```

**Diagram sources**
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)

### Real-Time Analytics and Notifications
- Socket.IO integration enables real-time features such as live support, notifications, cart abandonment reminders, exit-intent offers, and product stock updates.
- These features complement analytics by enabling timely interventions and dynamic UI updates.

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "Socket.IO Server"
participant H as "Socket Manager"
participant A as "Admin Room"
C->>S : "Connect with optional JWT token"
S->>H : "Authenticate token"
H-->>S : "Attach user or continue as guest"
C->>S : "Join support room"
S-->>A : "Notify admin room of new support request"
C->>S : "Send support message"
S-->>C : "Broadcast message to room"
```

**Diagram sources**
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [utils/socketManager.js:34-63](file://utils/socketManager.js#L34-L63)

**Section sources**
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [utils/socketManager.js:34-63](file://utils/socketManager.js#L34-L63)

## Dependency Analysis
- Analytics routes depend on Order, Product, and User models for aggregations and joins.
- Authentication and admin middleware enforce access control across analytics endpoints.
- Admin analytics endpoints reuse similar aggregation patterns but are exposed under a separate route namespace.

```mermaid
graph LR
Auth["Auth Middleware"] --> AdminMW["Admin Auth Middleware"]
AdminMW --> Analytics["Analytics Routes"]
AdminMW --> AdminRoutes["Admin Routes"]
Analytics --> OrderModel["Order Model"]
Analytics --> ProductModel["Product Model"]
Analytics --> UserModel["User Model"]
AdminRoutes --> OrderModel
AdminRoutes --> ProductModel
AdminRoutes --> UserModel
```

**Diagram sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/analytics.js:1-12](file://routes/analytics.js#L1-L12)
- [routes/admin.js:15-17](file://routes/admin.js#L15-L17)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/analytics.js:1-12](file://routes/analytics.js#L1-L12)
- [routes/admin.js:15-17](file://routes/admin.js#L15-L17)

## Performance Considerations
- Aggregation pipeline efficiency: Use indexed fields and selective projections to minimize data transfer and computation.
- Filtering and pagination: Apply date ranges and limits early in aggregations to reduce dataset size.
- Concurrency: Leverage Promise.all for independent metrics to reduce total response latency.
- Caching: Consider caching frequently accessed overview metrics for short intervals to improve responsiveness.
- Indexing: Ensure proper indexing on frequently queried fields such as createdAt, status, and user references.

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures:
  - Missing or invalid Authorization header: Ensure a valid JWT is provided.
  - Inactive account: Verify the user account is active.
- Authorization failures:
  - Non-admin access: Confirm the requesting user has admin role.
- Aggregation errors:
  - Empty results: Validate query parameters (period, limit) and date range filters.
  - Missing joins: Confirm referenced collections and foreign keys exist.

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Conclusion
The analytics API provides robust endpoints for sales analytics, product performance, customer insights, and revenue reporting. With built-in authentication and admin authorization, secure access control, and real-time capabilities through Socket.IO, the system supports comprehensive business intelligence workflows. Proper use of query parameters, aggregation pipelines, and caching strategies ensures efficient and scalable analytics delivery.

## Appendices

### API Reference Summary

- GET /api/analytics/overview
  - Description: Overview statistics for a period.
  - Query: period (number)
  - Response: totalRevenue, totalOrders, totalCustomers, totalProducts, revenueGrowth, orderGrowth, averageOrderValue

- GET /api/analytics/sales-trend
  - Description: Daily sales trend.
  - Query: period (number)
  - Response: Array of daily aggregates

- GET /api/analytics/top-products
  - Description: Top products by quantity sold.
  - Query: limit (number)
  - Response: Array of product aggregates with metadata

- GET /api/analytics/category-performance
  - Description: Revenue and units sold per category.
  - Response: Array of category aggregates

- GET /api/analytics/customer-analysis
  - Description: New, returning, top customers, and city distribution.
  - Response: newCustomers, returningCustomers, topCustomers, customersByLocation

- GET /api/admin/analytics/sales
  - Description: Daily sales trend for admin.
  - Query: period (number)
  - Response: Array of daily aggregates

- GET /api/admin/analytics/products
  - Description: Top 20 products by quantity sold.
  - Response: Array of product aggregates with info

### Example Workflows

- Performance Dashboard:
  - Call /api/analytics/overview with period=30 to fetch KPIs.
  - Call /api/analytics/sales-trend with period=90 to render a 90-day trend chart.
  - Call /api/analytics/top-products with limit=20 to populate a top-performing products table.

- Sales Forecasting:
  - Use /api/analytics/sales-trend to analyze historical daily revenue and apply external forecasting models to estimate future periods.

- Business Intelligence Queries:
  - Combine /api/analytics/category-performance and /api/analytics/customer-analysis to segment revenue by category and geography.

### Data Privacy and Retention Policies
- Data minimization: Only collect and retain data necessary for analytics and reporting.
- Access controls: Enforce admin-only access to sensitive analytics endpoints.
- Data retention: Define and enforce retention schedules for logs and analytics data in alignment with legal and business requirements.
- Compliance: Ensure adherence to applicable regulations (e.g., GDPR) for data processing and user consent.

### Frontend Integration Notes
- Demo analytics component exists for demonstration purposes and should be replaced with live data fetched from the analytics endpoints.
- Example reference: [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

**Section sources**
- [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)