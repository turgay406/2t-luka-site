# Database Integration

<cite>
**Referenced Files in This Document**
- [config.example.js](file://config.example.js)
- [server.js](file://server.js)
- [models/User.js](file://models/User.js)
- [models/Product.js](file://models/Product.js)
- [models/Order.js](file://models/Order.js)
- [models/Category.js](file://models/Category.js)
- [models/Brand.js](file://models/Brand.js)
- [models/Campaign.js](file://models/Campaign.js)
- [models/Banner.js](file://models/Banner.js)
- [routes/products.js](file://routes/products.js)
- [routes/users.js](file://routes/users.js)
- [routes/orders.js](file://routes/orders.js)
- [routes/marketing.js](file://routes/marketing.js)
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
This document explains the database integration built with Mongoose ODM and the data modeling strategy for an e-commerce platform. It covers schema design patterns, inter-collection relationships, validation strategies, connection management, indexing, query optimization, and operational examples for users, products, orders, categories, brands, campaigns, and banners. It also addresses consistency, transactions, and performance considerations for large datasets.

## Project Structure
The backend integrates Mongoose with Express and exposes REST endpoints grouped by feature. Database configuration is centralized in a configuration file, and models define schemas and indexes. Routes orchestrate queries, population, aggregations, and validations.

```mermaid
graph TB
subgraph "Server"
S["Express App<br/>server.js"]
CFG["Config<br/>config.example.js"]
end
subgraph "Routes"
RPROD["Products<br/>routes/products.js"]
RUSER["Users<br/>routes/users.js"]
RORDER["Orders<br/>routes/orders.js"]
RMKT["Marketing<br/>routes/marketing.js"]
end
subgraph "Models"
MUSER["User<br/>models/User.js"]
MPRODUCT["Product<br/>models/Product.js"]
MORDER["Order<br/>models/Order.js"]
MCATEGORY["Category<br/>models/Category.js"]
MBRAND["Brand<br/>models/Brand.js"]
MCAMPAIGN["Campaign<br/>models/Campaign.js"]
MBANNER["Banner<br/>models/Banner.js"]
end
S --> RPROD
S --> RUSER
S --> RORDER
S --> RMKT
RPROD --> MPRODUCT
RPROD --> MCATEGORY
RPROD --> MBRAND
RUSER --> MUSER
RUSER --> MORDER
RORDER --> MORDER
RORDER --> MPRODUCT
RORDER --> MUSER
RMKT --> MCAMPAIGN
RMKT --> MUSER
RMKT --> MORDER
MPRODUCT --> MCATEGORY
MPRODUCT --> MBRAND
MORDER --> MUSER
MORDER --> MPRODUCT
CFG --> S
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [config.example.js:1-152](file://config.example.js#L1-L152)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/users.js:1-594](file://routes/users.js#L1-L594)
- [routes/orders.js:1-356](file://routes/orders.js#L1-L356)
- [routes/marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)
- [models/Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [models/Banner.js:1-45](file://models/Banner.js#L1-L45)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [config.example.js:1-152](file://config.example.js#L1-L152)

## Core Components
- Connection management: Mongoose connects to MongoDB using the URI from environment variables or defaults.
- Configuration: Centralized configuration supports database, auth, payments, and integrations.
- Models: Define schemas, indexes, virtuals, and pre/post hooks for data integrity and convenience.
- Routes: Implement CRUD, population, advanced filtering, and aggregation pipelines.

Key implementation references:
- Connection and middleware stack: [server.js:23-27](file://server.js#L23-L27), [server.js:10-22](file://server.js#L10-L22)
- Configuration keys for database: [config.example.js:12-16](file://config.example.js#L12-L16)

**Section sources**
- [server.js:10-27](file://server.js#L10-L27)
- [config.example.js:12-16](file://config.example.js#L12-L16)

## Architecture Overview
The system uses Mongoose ODM to manage schemas and relationships. Routes handle business logic, including population of related documents, advanced filtering, and aggregation for analytics and recommendations.

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "Express Server<br/>server.js"
participant R as "Route Handler<br/>routes/products.js"
participant M as "Model<br/>models/Product.js"
participant DB as "MongoDB"
C->>S : GET /api/products?category=...&search=...
S->>R : Dispatch to products route
R->>M : Product.find(query).populate("category","name slug").populate("brand","name slug")
M->>DB : Query with filters and text index
DB-->>M : Documents
M-->>R : Populated products
R-->>S : JSON response
S-->>C : Paginated product list
```

**Diagram sources**
- [server.js:62-72](file://server.js#L62-L72)
- [routes/products.js:7-66](file://routes/products.js#L7-L66)
- [models/Product.js:69](file://models/Product.js#L69)

**Section sources**
- [server.js:62-72](file://server.js#L62-L72)
- [routes/products.js:7-66](file://routes/products.js#L7-L66)
- [models/Product.js:69](file://models/Product.js#L69)

## Detailed Component Analysis

### Users
- Schema highlights: nested addresses, dealer-specific info, preferences, points, totals, verification flags, timestamps.
- Validation: role enum, unique email, hashed passwords via pre-save hook.
- Methods: password comparison helper.
- Indexes: none declared in schema; consider adding compound indexes for frequent queries (e.g., email, role).

```mermaid
classDiagram
class User {
+string email
+string password
+string firstName
+string lastName
+string phone
+string role
+array addresses
+object dealerInfo
+object preferences
+number points
+number totalSpent
+date lastLogin
+boolean isActive
+boolean emailVerified
+boolean phoneVerified
+date createdAt
+comparePassword(password) bool
}
```

**Diagram sources**
- [models/User.js:4-60](file://models/User.js#L4-L60)

**Section sources**
- [models/User.js:4-62](file://models/User.js#L4-L62)

### Products
- Schema highlights: pricing, inventory, SEO fields, variants/specifications, marketplace sync metadata, counts.
- Indexes: text index on name, description, tags for full-text search.
- Virtuals: slug computed from name.

```mermaid
classDiagram
class Product {
+string name
+string description
+string shortDescription
+number price
+number salePrice
+string sku
+string barcode
+ObjectId category
+ObjectId brand
+array images
+number stock
+number minStock
+number weight
+object dimensions
+string seoTitle
+string seoDescription
+array seoKeywords
+array tags
+array variants
+array specifications
+boolean isActive
+boolean isFeatured
+number rating
+number reviewCount
+number soldCount
+number viewCount
+object marketplace
+date createdAt
+date updatedAt
+slug virtual
}
```

**Diagram sources**
- [models/Product.js:3-60](file://models/Product.js#L3-L60)

**Section sources**
- [models/Product.js:3-71](file://models/Product.js#L3-L71)

### Orders
- Schema highlights: items with product reference, pricing breakdown, status enums, payment/billing/shipping addresses, tracking, timestamps.
- Hooks: auto-generates orderNumber before save.

```mermaid
classDiagram
class Order {
+string orderNumber
+ObjectId user
+array items
+number subtotal
+number tax
+number shipping
+number discount
+number total
+string currency
+string status
+string paymentStatus
+string paymentMethod
+object paymentDetails
+object shippingAddress
+object billingAddress
+string shippingMethod
+string trackingNumber
+date estimatedDelivery
+string notes
+date createdAt
+date updatedAt
}
```

**Diagram sources**
- [models/Order.js:3-64](file://models/Order.js#L3-L64)

**Section sources**
- [models/Order.js:3-74](file://models/Order.js#L3-L74)

### Categories
- Schema highlights: hierarchical parent/children, SEO fields, ordering, activation flag.

```mermaid
classDiagram
class Category {
+string name
+string description
+string image
+ObjectId parent
+array children
+boolean isActive
+number order
+string seoTitle
+string seoDescription
+array seoKeywords
+date createdAt
+slug virtual
}
```

**Diagram sources**
- [models/Category.js:3-14](file://models/Category.js#L3-L14)

**Section sources**
- [models/Category.js:3-24](file://models/Category.js#L3-L24)

### Brands
- Schema highlights: social media, SEO fields, ordering, activation flag.

```mermaid
classDiagram
class Brand {
+string name
+string description
+string logo
+string website
+boolean isActive
+number order
+string seoTitle
+string seoDescription
+array seoKeywords
+object socialMedia
+date createdAt
+slug virtual
}
```

**Diagram sources**
- [models/Brand.js:3-19](file://models/Brand.js#L3-L19)

**Section sources**
- [models/Brand.js:3-29](file://models/Brand.js#L3-L29)

### Campaigns
- Schema highlights: discount types, conditions (amounts, quantities, products/categories/brands/users, user groups, first order, cities), usage limits, priority, coupon code, auto-apply flag.
- Methods: validity check based on dates, limits, and activity.

```mermaid
classDiagram
class Campaign {
+string name
+string description
+string type
+number value
+object conditions
+object discountRules
+date startDate
+date endDate
+number usageLimit
+number usageLimitPerUser
+number usedCount
+boolean isActive
+number priority
+string couponCode
+boolean autoApply
+date createdAt
+isValidNow() bool
}
```

**Diagram sources**
- [models/Campaign.js:3-40](file://models/Campaign.js#L3-L40)

**Section sources**
- [models/Campaign.js:3-51](file://models/Campaign.js#L3-L51)

### Banners
- Schema highlights: positioning, targeting, analytics, date range, activation flag.

```mermaid
classDiagram
class Banner {
+string title
+string subtitle
+string image
+string mobileImage
+string link
+string buttonText
+string position
+string page
+number order
+boolean isActive
+date startDate
+date endDate
+object targetAudience
+object analytics
+date createdAt
+isActiveNow() bool
}
```

**Diagram sources**
- [models/Banner.js:3-35](file://models/Banner.js#L3-L35)

**Section sources**
- [models/Banner.js:3-45](file://models/Banner.js#L3-L45)

### Relationship Modeling Between Collections
- Product references Category and Brand via ObjectId with populate support.
- Order references User and Product; items embed product IDs.
- Campaign conditions reference User, Product, Category, Brand arrays.
- Category supports self-referencing parent/children for hierarchy.
- User stores favorites as array of Product ObjectIds.

```mermaid
erDiagram
USER ||--o{ ORDER : places
ORDER }o--|| PRODUCT : contains
PRODUCT }o--|| CATEGORY : belongs_to
PRODUCT }o--|| BRAND : belongs_to
CAMPAIGN ||--o{ USER : conditions
CAMPAIGN ||--o{ PRODUCT : conditions
CAMPAIGN ||--o{ CATEGORY : conditions
CAMPAIGN ||--o{ BRAND : conditions
CATEGORY ||--o{ CATEGORY : parent_child
USER ||--o{ PRODUCT : favorites
```

**Diagram sources**
- [models/User.js:30](file://models/User.js#L30)
- [models/Product.js:11-12](file://models/Product.js#L11-L12)
- [models/Order.js:5-11](file://models/Order.js#L5-L11)
- [models/Category.js:7-8](file://models/Category.js#L7-L8)
- [models/Campaign.js:17-24](file://models/Campaign.js#L17-L24)

**Section sources**
- [models/User.js:30](file://models/User.js#L30)
- [models/Product.js:11-12](file://models/Product.js#L11-L12)
- [models/Order.js:5-11](file://models/Order.js#L5-L11)
- [models/Category.js:7-8](file://models/Category.js#L7-L8)
- [models/Campaign.js:17-24](file://models/Campaign.js#L17-L24)

### Data Validation Strategies
- Schema-level validation: required fields, enums, defaults, nested structures.
- Pre-save hooks: password hashing for User.
- Route-level validation: uniqueness checks, stock checks, status constraints, population guards.
- Conditional logic: campaign validity, banner activation window.

Examples by reference:
- Password hashing: [models/User.js:52-56](file://models/User.js#L52-L56)
- Unique email update guard: [routes/users.js:31-41](file://routes/users.js#L31-L41)
- Stock and product existence checks: [routes/orders.js:69-81](file://routes/orders.js#L69-L81)
- Campaign validity: [models/Campaign.js:43-49](file://models/Campaign.js#L43-L49)
- Banner activation: [models/Banner.js:38-43](file://models/Banner.js#L38-L43)

**Section sources**
- [models/User.js:52-56](file://models/User.js#L52-L56)
- [routes/users.js:31-41](file://routes/users.js#L31-L41)
- [routes/orders.js:69-81](file://routes/orders.js#L69-L81)
- [models/Campaign.js:43-49](file://models/Campaign.js#L43-L49)
- [models/Banner.js:38-43](file://models/Banner.js#L38-L43)

### Connection Management
- Connection: Mongoose connect with unified topology and URL parsing options.
- Environment: Uses MONGODB_URI from environment; falls back to local development URI.
- Health: Basic health endpoint exposed.

References:
- Connection setup: [server.js:24-27](file://server.js#L24-L27)
- Config keys: [config.example.js:14](file://config.example.js#L14)
- Health endpoint: [server.js:52-59](file://server.js#L52-L59)

**Section sources**
- [server.js:24-27](file://server.js#L24-L27)
- [config.example.js:14](file://config.example.js#L14)
- [server.js:52-59](file://server.js#L52-L59)

### Indexing Strategies
- Text index: Product schema includes a text index on name, description, tags for full-text search.
- Recommendations: routes/products.js uses $text search and textScore sorting.
- Additional recommendations: consider compound indexes for common filters (e.g., category+isActive, brand+isActive, price range, isFeatured+createdAt).

References:
- Product text index: [models/Product.js:69](file://models/Product.js#L69)
- Advanced search pipeline: [routes/products.js:197-228](file://routes/products.js#L197-L228)

**Section sources**
- [models/Product.js:69](file://models/Product.js#L69)
- [routes/products.js:197-228](file://routes/products.js#L197-L228)

### Query Optimization Techniques
- Population: Use selective field projection in populate calls to reduce payload size.
- Aggregation: Use aggregation for campaign validation and recommendation engines.
- Pagination: Skip/Limit with countDocuments for accurate pagination metadata.
- Sorting: Prefer indexes aligned with sort keys (e.g., createdAt, soldCount, rating).
- Denormalization: Embedded pricing in Order items avoids extra joins during checkout.

References:
- Populate examples: [routes/products.js:47-51](file://routes/products.js#L47-L51), [routes/orders.js:16-20](file://routes/orders.js#L16-L20)
- Aggregation examples: [routes/products.js:255-273](file://routes/products.js#L255-L273), [routes/marketing.js:374-384](file://routes/marketing.js#L374-L384)
- Pagination pattern: [routes/products.js:53](file://routes/products.js#L53), [routes/users.js:236](file://routes/users.js#L236)

**Section sources**
- [routes/products.js:47-51](file://routes/products.js#L47-L51)
- [routes/orders.js:16-20](file://routes/orders.js#L16-L20)
- [routes/products.js:255-273](file://routes/products.js#L255-L273)
- [routes/marketing.js:374-384](file://routes/marketing.js#L374-L384)
- [routes/users.js:236](file://routes/users.js#L236)

### Data Models for Users, Products, Orders, Categories, Brands, Campaigns, Banners
- Users: [models/User.js:4-60](file://models/User.js#L4-L60)
- Products: [models/Product.js:3-60](file://models/Product.js#L3-L60)
- Orders: [models/Order.js:3-64](file://models/Order.js#L3-L64)
- Categories: [models/Category.js:3-14](file://models/Category.js#L3-L14)
- Brands: [models/Brand.js:3-19](file://models/Brand.js#L3-L19)
- Campaigns: [models/Campaign.js:3-40](file://models/Campaign.js#L3-L40)
- Banners: [models/Banner.js:3-35](file://models/Banner.js#L3-L35)

**Section sources**
- [models/User.js:4-60](file://models/User.js#L4-L60)
- [models/Product.js:3-60](file://models/Product.js#L3-L60)
- [models/Order.js:3-64](file://models/Order.js#L3-L64)
- [models/Category.js:3-14](file://models/Category.js#L3-L14)
- [models/Brand.js:3-19](file://models/Brand.js#L3-L19)
- [models/Campaign.js:3-40](file://models/Campaign.js#L3-L40)
- [models/Banner.js:3-35](file://models/Banner.js#L3-L35)

### Examples of CRUD Operations, Population Queries, and Aggregation Pipelines
- CRUD
  - Get paginated products with filters and population: [routes/products.js:7-66](file://routes/products.js#L7-L66)
  - Get user profile (protected): [routes/users.js:11-24](file://routes/users.js#L11-L24)
  - Create order with stock checks and updates: [routes/orders.js:58-165](file://routes/orders.js#L58-L165)
- Population
  - Product listing populates category and brand slugs: [routes/products.js:47-48](file://routes/products.js#L47-L48)
  - Order retrieval populates items’ product and user: [routes/orders.js:36-40](file://routes/orders.js#L36-L40)
- Aggregation
  - Price range computation: [routes/products.js:255-273](file://routes/products.js#L255-L273)
  - Campaign eligibility and discount calculation: [routes/marketing.js:28-162](file://routes/marketing.js#L28-L162)
  - User order statistics: [routes/users.js:374-384](file://routes/users.js#L374-L384)

**Section sources**
- [routes/products.js:7-66](file://routes/products.js#L7-L66)
- [routes/users.js:11-24](file://routes/users.js#L11-L24)
- [routes/orders.js:58-165](file://routes/orders.js#L58-L165)
- [routes/products.js:47-48](file://routes/products.js#L47-L48)
- [routes/orders.js:36-40](file://routes/orders.js#L36-L40)
- [routes/products.js:255-273](file://routes/products.js#L255-L273)
- [routes/marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [routes/users.js:374-384](file://routes/users.js#L374-L384)

### Data Consistency, Transaction Handling, and Large Dataset Considerations
- Consistency
  - Pre-save hashing ensures password integrity.
  - Population guards prevent unauthorized access to order details.
  - Stock decrement and increment are performed after validation.
- Transactions
  - Current implementation performs multiple writes without explicit multi-document ACID transactions. For strict consistency across product stock, order creation, and user stats, consider Mongoose sessions and transactions for critical paths (e.g., checkout).
- Performance
  - Use indexes aligned with filters and sorts (e.g., category+isActive, brand+isActive, price range).
  - Prefer projections to limit returned fields.
  - Batch operations for bulk updates (e.g., stock adjustments).
  - Caching strategies for frequently accessed lists (categories, brands, featured products).

[No sources needed since this section provides general guidance]

## Dependency Analysis
The routes depend on models for schema definitions and on each other for shared logic (e.g., orders route uses Product and User models). Models are loosely coupled except for explicit references (e.g., Product to Category/Brand, Order to Product/User).

```mermaid
graph LR
RPROD["routes/products.js"] --> MPRODUCT["models/Product.js"]
RPROD --> MCATEGORY["models/Category.js"]
RPROD --> MBRAND["models/Brand.js"]
RUSER["routes/users.js"] --> MUSER["models/User.js"]
RUSER --> MORDER["models/Order.js"]
RORDER["routes/orders.js"] --> MORDER
RORDER --> MPRODUCT
RORDER --> MUSER
RMKT["routes/marketing.js"] --> MCAMPAIGN["models/Campaign.js"]
RMKT --> MUSER
RMKT --> MORDER
MPRODUCT --> MCATEGORY
MPRODUCT --> MBRAND
MORDER --> MUSER
MORDER --> MPRODUCT
```

**Diagram sources**
- [routes/products.js:1-5](file://routes/products.js#L1-L5)
- [routes/users.js:1-7](file://routes/users.js#L1-L7)
- [routes/orders.js:1-6](file://routes/orders.js#L1-L6)
- [routes/marketing.js:1-6](file://routes/marketing.js#L1-L6)
- [models/Product.js:1](file://models/Product.js#L1)
- [models/Category.js:1](file://models/Category.js#L1)
- [models/Brand.js:1](file://models/Brand.js#L1)
- [models/User.js:1](file://models/User.js#L1)
- [models/Order.js:1](file://models/Order.js#L1)
- [models/Campaign.js:1](file://models/Campaign.js#L1)

**Section sources**
- [routes/products.js:1-5](file://routes/products.js#L1-L5)
- [routes/users.js:1-7](file://routes/users.js#L1-L7)
- [routes/orders.js:1-6](file://routes/orders.js#L1-L6)
- [routes/marketing.js:1-6](file://routes/marketing.js#L1-L6)

## Performance Considerations
- Indexing: Add compound indexes for frequent queries (e.g., category+isActive, brand+isActive, price range, isFeatured+createdAt).
- Projections: Limit fields in populate calls to reduce payload size.
- Pagination: Use countDocuments for accurate pagination metadata.
- Aggregations: Move heavy computations (recommendations, campaign validation) to aggregation pipelines.
- Caching: Cache static lists (categories, brands) and computed metrics.
- Asynchronous operations: Batch stock updates and notifications.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and mitigations:
- Connection failures: Verify MONGODB_URI and network connectivity; confirm unified topology options.
- Duplicate key errors: Unique constraints on email (User) and SKU (Product) require unique values.
- Population errors: Ensure referenced IDs exist and populate fields match schema definitions.
- Validation errors: Review enum values and required fields in requests.
- Performance bottlenecks: Add missing indexes, optimize queries, and leverage aggregations.

References:
- Connection options: [server.js:24-27](file://server.js#L24-L27)
- Unique constraints: [models/User.js:5](file://models/User.js#L5), [models/Product.js:9](file://models/Product.js#L9)
- Population usage: [routes/products.js:47-48](file://routes/products.js#L47-L48), [routes/orders.js:36-40](file://routes/orders.js#L36-L40)

**Section sources**
- [server.js:24-27](file://server.js#L24-L27)
- [models/User.js:5](file://models/User.js#L5)
- [models/Product.js:9](file://models/Product.js#L9)
- [routes/products.js:47-48](file://routes/products.js#L47-L48)
- [routes/orders.js:36-40](file://routes/orders.js#L36-L40)

## Conclusion
The system leverages Mongoose for robust schema modeling, population, and aggregation while exposing clear REST endpoints. Strong validation and hooks ensure data integrity. To scale, prioritize targeted indexing, projections, and aggregation pipelines, and consider explicit transactions for critical write paths.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Configuration Keys Related to Database
- Database URI and name: [config.example.js:14](file://config.example.js#L14)
- Server and environment: [config.example.js:4-10](file://config.example.js#L4-L10)

**Section sources**
- [config.example.js:4-10](file://config.example.js#L4-L10)
- [config.example.js:14](file://config.example.js#L14)