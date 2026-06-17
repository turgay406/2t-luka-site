# Data Models and Database

<cite>
**Referenced Files in This Document**
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [Order.js](file://models/Order.js)
- [Category.js](file://models/Category.js)
- [Brand.js](file://models/Brand.js)
- [Campaign.js](file://models/Campaign.js)
- [Banner.js](file://models/Banner.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [users.js](file://routes/users.js)
- [server.js](file://server.js)
- [config.example.js](file://config.example.js)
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
This document provides comprehensive data model documentation for the MongoDB schema design of the e-commerce platform. It details entity relationships among Users, Products, Orders, Categories, Brands, Campaigns, and Banners. For each model, we describe fields, data types, validation rules, and business constraints. We explain primary and foreign key relationships, indexing strategies, and query optimization patterns. We also document data access patterns, caching strategies, performance considerations, data lifecycle and retention, and security and privacy controls.

## Project Structure
The data models are implemented as Mongoose schemas under the models directory. HTTP routes define CRUD and business operations that manipulate these models. The server initializes Express, applies middleware, connects to MongoDB, and mounts routes.

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
end
subgraph "Routes"
RPROD["Products Route<br/>routes/products.js"]
RORD["Orders Route<br/>routes/orders.js"]
RUSR["Users Route<br/>routes/users.js"]
end
subgraph "Models (MongoDB)"
U["User"]
P["Product"]
O["Order"]
C["Category"]
B["Brand"]
CAM["Campaign"]
BAL["Banner"]
end
S --> RPROD
S --> RORD
S --> RUSR
RPROD --> P
RPROD --> C
RPROD --> B
RORD --> O
RORD --> P
RORD --> U
RUSR --> U
RUSR --> O
P --> C
P --> B
O --> U
O --> P
CAM -.-> P
CAM -.-> C
CAM -.-> B
CAM -.-> U
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [users.js:1-594](file://routes/users.js#L1-L594)

## Core Components
This section documents each model’s fields, data types, validation rules, and business constraints.

- User
  - Purpose: Stores customer, admin, and dealer profiles.
  - Key fields:
    - email: unique, required
    - password: required, hashed before save
    - firstName, lastName: required
    - phone: optional
    - role: enum ['customer','admin','dealer'], default 'customer'
    - addresses: array of nested address objects with defaults and optional fields
    - dealerInfo: nested object for dealers (company, tax info, discountRate, specialPrices referencing Product)
    - preferences: language, currency, notifications (email, sms, push)
    - points, totalSpent: numeric counters
    - lastLogin, emailVerified, phoneVerified, isActive, createdAt
  - Validation and constraints:
    - Unique email enforced via schema option.
    - Password hashing via pre-save hook.
    - Role restricted to enum values.
    - Country defaults to 'TR' in addresses.
    - Special prices reference Product via ObjectId.
  - Indexing: None explicitly defined in schema.
  - Access patterns: Authentication, profile updates, address management, order history, favorites, dealer creation/update.

- Product
  - Purpose: Represents catalog items with pricing, inventory, SEO, variants, and marketplace sync metadata.
  - Key fields:
    - name, description: required
    - shortDescription: optional
    - price: required; salePrice: optional
    - sku: unique, required
    - barcode: optional
    - category, brand: ObjectIds referencing Category and Brand
    - images: array of URLs
    - stock: default 0; minStock: default 5
    - weight, dimensions: optional
    - seoTitle, seoDescription, seoKeywords: arrays
    - tags: array
    - variants: array of {name, options, price}
    - specifications: array of {name, value}
    - isActive, isFeatured: booleans
    - rating, reviewCount, soldCount, viewCount: numeric metrics
    - marketplace: nested trendyol/n11/hepsiburada with productId, isActive, lastSync
    - createdAt, updatedAt
  - Validation and constraints:
    - Unique SKU enforced.
    - Text search index on name, description, tags.
    - Dimensions and weights are numeric.
  - Indexing: Text index for full-text search.
  - Access patterns: Catalog browsing, advanced search, related/similar products, price range aggregation.

- Order
  - Purpose: Captures customer purchase transactions with items, pricing breakdown, shipping/billing info, and status tracking.
  - Key fields:
    - orderNumber: unique, required; auto-generated before save
    - user: ObjectId referencing User
    - items: array of {product:ObjectId, quantity, price, variant}
    - subtotal, tax, shipping, discount, total: numeric
    - currency: default 'TRY'
    - status: enum pending, confirmed, processing, shipped, delivered, cancelled, refunded
    - paymentStatus: enum pending, paid, failed, refunded
    - paymentMethod, paymentDetails: transactionId, provider, installments
    - shippingAddress, billingAddress: nested with contact and tax fields
    - shippingMethod, trackingNumber, estimatedDelivery
    - notes: optional
    - createdAt, updatedAt
  - Validation and constraints:
    - Unique orderNumber enforced.
    - Status and paymentStatus enums restrict values.
    - Auto-generated orderNumber on creation.
  - Indexing: None explicitly defined in schema.
  - Access patterns: List orders, retrieve details, create orders, cancel orders, track shipment, invoice generation, reorder.

- Category
  - Purpose: Hierarchical taxonomy for products.
  - Key fields:
    - name: unique, required
    - description: optional
    - image: optional
    - parent: ObjectId referencing Category (self-reference)
    - children: array of Category ObjectIds
    - isActive: boolean
    - order: numeric ordering
    - seoTitle, seoDescription, seoKeywords: arrays
    - createdAt
  - Validation and constraints:
    - Unique name enforced.
    - Self-referencing hierarchy supported.
  - Indexing: None explicitly defined in schema.
  - Access patterns: Category tree navigation, SEO slugs.

- Brand
  - Purpose: Manufacturer or brand metadata.
  - Key fields:
    - name: unique, required
    - description: optional
    - logo: optional
    - website: optional
    - isActive: boolean
    - order: numeric ordering
    - seoTitle, seoDescription, seoKeywords: arrays
    - socialMedia: nested social handles
    - createdAt
  - Validation and constraints:
    - Unique name enforced.
  - Indexing: None explicitly defined in schema.
  - Access patterns: Brand listings, SEO slugs.

- Campaign
  - Purpose: Discount and promotional rules applied to carts/orders.
  - Key fields:
    - name: required
    - description: optional
    - type: enum percentage, fixed, buy_x_get_y, free_shipping, category_discount, brand_discount
    - value: required numeric (percent or amount)
    - conditions: min/max amounts/quantities, product/category/brand/user lists, userGroups, firstOrder, cities
    - discountRules: buyQuantity, getQuantity, applyTo
    - startDate, endDate: required
    - usageLimit, usageLimitPerUser: numeric
    - usedCount: default 0
    - isActive: boolean
    - priority: default 0
    - couponCode: optional
    - autoApply: boolean
    - createdAt
  - Validation and constraints:
    - Enum restrictions on type and conditions lists.
    - isValidNow method checks active period and usage limits.
  - Indexing: None explicitly defined in schema.
  - Access patterns: Eligibility checks, coupon validation, priority sorting.

- Banner
  - Purpose: Marketing content targeting specific pages and audiences.
  - Key fields:
    - title: required
    - subtitle: optional
    - image: required
    - mobileImage: optional
    - link: optional
    - buttonText: optional
    - position: enum hero, sidebar, category, product, footer
    - page: optional targeting string
    - order: default 0
    - isActive: boolean
    - startDate, endDate: optional
    - targetAudience: userGroups, cities, ageRange, gender
    - analytics: views, clicks, conversions
    - createdAt
  - Validation and constraints:
    - Position enum restricts placement.
    - isActiveNow method checks activation window.
  - Indexing: None explicitly defined in schema.
  - Access patterns: Banner rotation and targeting.

**Section sources**
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

## Architecture Overview
The system uses Mongoose ODM to map models to MongoDB collections. Routes orchestrate business logic, enforce authorization, and perform population of referenced documents. The server connects to MongoDB and exposes REST endpoints.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server<br/>server.js"
participant ProdRoute as "Products Route<br/>routes/products.js"
participant OrderRoute as "Orders Route<br/>routes/orders.js"
participant UserRoute as "Users Route<br/>routes/users.js"
participant DB as "MongoDB"
Client->>Server : HTTP Request
Server->>ProdRoute : GET /api/products
ProdRoute->>DB : Product.find(query).populate("category","name slug").populate("brand","name slug")
DB-->>ProdRoute : Products[]
ProdRoute-->>Server : JSON Response
Server-->>Client : Products with populated refs
Client->>Server : POST /api/orders
Server->>OrderRoute : POST /api/orders
OrderRoute->>DB : Product.findById() x N (stock checks)
OrderRoute->>DB : Order.create()
OrderRoute->>DB : Product.findByIdAndUpdate(stock,soldCount)
OrderRoute->>DB : User.findByIdAndUpdate(totalSpent)
DB-->>OrderRoute : Order saved
OrderRoute-->>Server : Order created
Server-->>Client : Order response
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [products.js:8-66](file://routes/products.js#L8-L66)
- [orders.js:58-165](file://routes/orders.js#L58-L165)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [users.js:1-594](file://routes/users.js#L1-L594)

## Detailed Component Analysis

### Entity Relationship Model
```mermaid
erDiagram
USER {
ObjectId _id PK
string email UK
string password
string firstName
string lastName
string phone
enum role
number points
number totalSpent
boolean isActive
boolean emailVerified
boolean phoneVerified
date lastLogin
date createdAt
}
PRODUCT {
ObjectId _id PK
string name
string description
string shortDescription
number price
number salePrice
string sku UK
string barcode
ObjectId category FK
ObjectId brand FK
number stock
number minStock
number rating
number reviewCount
number soldCount
number viewCount
boolean isActive
boolean isFeatured
date createdAt
date updatedAt
}
ORDER {
ObjectId _id PK
string orderNumber UK
ObjectId user FK
number subtotal
number tax
number shipping
number discount
number total
enum status
enum paymentStatus
string paymentMethod
string shippingMethod
string trackingNumber
date estimatedDelivery
date createdAt
date updatedAt
}
CATEGORY {
ObjectId _id PK
string name UK
string description
string image
ObjectId parent FK
ObjectId[] children
boolean isActive
number order
date createdAt
}
BRAND {
ObjectId _id PK
string name UK
string description
string logo
string website
boolean isActive
number order
date createdAt
}
CAMPAIGN {
ObjectId _id PK
string name
string description
enum type
number value
date startDate
date endDate
number usageLimit
number usageLimitPerUser
number usedCount
boolean isActive
number priority
string couponCode
boolean autoApply
date createdAt
}
BANNER {
ObjectId _id PK
string title
string subtitle
string image
string mobileImage
string link
string buttonText
enum position
string page
number order
boolean isActive
date startDate
date endDate
date createdAt
}
USER ||--o{ ORDER : "placed"
PRODUCT }o--|| CATEGORY : "belongs to"
PRODUCT }o--|| BRAND : "manufactured by"
ORDER ||--o{ PRODUCT : "contains"
CAMPAIGN ||--o{ PRODUCT : "conditions.products[]"
CAMPAIGN ||--o{ CATEGORY : "conditions.categories[]"
CAMPAIGN ||--o{ BRAND : "conditions.brands[]"
CAMPAIGN ||--o{ USER : "conditions.users[]"
```

**Diagram sources**
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

**Section sources**
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

### Product Search and Filtering Workflow
```mermaid
flowchart TD
Start(["Request /api/products"]) --> Parse["Parse query params<br/>page, limit, category, brand, minPrice, maxPrice, search, sortBy, sortOrder, featured"]
Parse --> BuildQuery["Build filter query<br/>isActive=true<br/>and filters"]
BuildQuery --> TextSearch{"Has text search?"}
TextSearch --> |Yes| AddText["Add $or for name/description/tags"]
TextSearch --> |No| Populate["Populate category and brand"]
AddText --> Populate
Populate --> Sort["Sort by sortBy (+/-1)"]
Sort --> Paginate["Limit + Skip"]
Paginate --> Count["Count total matching docs"]
Count --> Respond["Return products + pagination"]
Respond --> End(["Done"])
```

**Diagram sources**
- [products.js:8-66](file://routes/products.js#L8-L66)

**Section sources**
- [products.js:8-66](file://routes/products.js#L8-L66)

### Order Creation and Inventory Update Flow
```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Orders Route"
participant ProductDB as "Product Model"
participant OrderDB as "Order Model"
participant UserDB as "User Model"
Client->>Route : POST /api/orders
Route->>ProductDB : findById for each item (stock check)
ProductDB-->>Route : Products with stock
Route->>Route : Compute subtotal, tax, shipping, total<br/>Apply dealer discounts if applicable
Route->>OrderDB : create(Order)
Route->>ProductDB : update stock and soldCount
Route->>UserDB : increment totalSpent
Route-->>Client : Order created
```

**Diagram sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)

**Section sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)

### User Profile and Address Management
```mermaid
flowchart TD
Start(["User Profile Update"]) --> Validate["Validate inputs<br/>unique email if provided"]
Validate --> Clean["Remove undefined fields"]
Clean --> Save["Update user record"]
Save --> Respond["Return updated user (without password)"]
Respond --> End(["Done"])
```

**Diagram sources**
- [users.js:27-74](file://routes/users.js#L27-L74)

**Section sources**
- [users.js:27-74](file://routes/users.js#L27-L74)

## Dependency Analysis
- Internal dependencies:
  - routes/products.js depends on Product, Category, Brand.
  - routes/orders.js depends on Order, Product, User.
  - routes/users.js depends on User, Order.
- External dependencies:
  - Mongoose for schema definition and ODM.
  - MongoDB driver for database connectivity.
  - Express for HTTP routing and middleware.

```mermaid
graph LR
ROUTE_USERS["routes/users.js"] --> MODEL_USER["models/User.js"]
ROUTE_USERS --> MODEL_ORDER["models/Order.js"]
ROUTE_ORDERS["routes/orders.js"] --> MODEL_ORDER
ROUTE_ORDERS --> MODEL_PRODUCT["models/Product.js"]
ROUTE_ORDERS --> MODEL_USER
ROUTE_PRODUCTS["routes/products.js"] --> MODEL_PRODUCT
ROUTE_PRODUCTS --> MODEL_CATEGORY["models/Category.js"]
ROUTE_PRODUCTS --> MODEL_BRAND["models/Brand.js"]
MODEL_PRODUCT --> MODEL_CATEGORY
MODEL_PRODUCT --> MODEL_BRAND
MODEL_ORDER --> MODEL_USER
```

**Diagram sources**
- [users.js:1-8](file://routes/users.js#L1-L8)
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [products.js:1-5](file://routes/products.js#L1-L5)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)

**Section sources**
- [users.js:1-8](file://routes/users.js#L1-L8)
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [products.js:1-5](file://routes/products.js#L1-L5)

## Performance Considerations
- Indexing
  - Product text search index on name, description, tags enables efficient full-text queries.
  - Consider adding compound indexes for frequent query patterns (e.g., Product(category, isActive), Product(brand, isActive), Order(user, createdAt)).
- Population
  - Routes populate referenced documents (category, brand, user, items.product). Limit population fields to reduce payload size.
- Aggregation
  - Price range and user statistics use aggregation pipelines to minimize round trips.
- Caching
  - Recommended: Cache frequently accessed static data (categories, brands) and product lists with TTL. Use Redis for session and cache keys as configured in environment.
- Pagination
  - Use limit/skip for large result sets; consider cursor-based pagination for deep paging.
- Query patterns
  - Prefer selective projections and filters to avoid scanning unnecessary fields.
- Background jobs
  - Consider offloading heavy tasks (inventory sync, analytics) to background workers.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication and Authorization
  - Ensure JWT middleware is applied to protected routes. Verify role checks for admin-only endpoints.
- Data Validation Errors
  - Unique constraint violations (email, sku, category/brand names) will surface as validation errors. Confirm uniqueness constraints in schemas.
- Population Failures
  - If populated fields are missing, verify ObjectId references exist and are not deleted.
- Stock and Inventory
  - Order creation fails if stock is insufficient. Confirm product stock updates occur atomically.
- Date and Time
  - Campaign and Banner activation checks rely on current time. Ensure server timezone alignment.
- Environment Configuration
  - Confirm MONGODB_URI and other secrets are set in environment. Review config defaults.

**Section sources**
- [users.js:324-361](file://routes/users.js#L324-L361)
- [orders.js:69-81](file://routes/orders.js#L69-L81)
- [Campaign.js:43-49](file://models/Campaign.js#L43-L49)
- [Banner.js:38-43](file://models/Banner.js#L38-L43)
- [config.example.js:14-16](file://config.example.js#L14-L16)

## Conclusion
The MongoDB schema design supports a robust e-commerce domain with clear entity relationships, strong validation, and practical indexing for search. Routes encapsulate business logic, enforce access control, and optimize data retrieval through population and aggregation. For production, augment indexing, implement caching, and adopt background processing to scale effectively.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Field Definitions and Constraints Reference
- User
  - email: unique, required string
  - password: required string (hashed)
  - role: enum ['customer','admin','dealer']
  - addresses: array of nested address objects
  - dealerInfo.specialPrices: array of {product:ObjectId, price:number}
  - preferences.notifications: {email, sms, push}: boolean
  - counters: points, totalSpent
  - flags: isActive, emailVerified, phoneVerified
- Product
  - sku: unique, required
  - price/salePrice: numeric
  - category, brand: ObjectIds
  - stock/minStock: numeric
  - marketplace.*: nested sync metadata
  - text index on name/description/tags
- Order
  - orderNumber: unique, required
  - status/paymentStatus: enums
  - items: array of {product:ObjectId, quantity, price}
  - totals: numeric
- Category
  - name: unique, required
  - parent/children: self-referencing ObjectIds
- Brand
  - name: unique, required
- Campaign
  - type: enum
  - conditions: arrays of ObjectIds and filters
  - dates: required startDate/endDate
- Banner
  - position: enum
  - targetAudience: demographics and geo filters

**Section sources**
- [User.js:4-62](file://models/User.js#L4-L62)
- [Product.js:3-71](file://models/Product.js#L3-L71)
- [Order.js:3-74](file://models/Order.js#L3-L74)
- [Category.js:3-24](file://models/Category.js#L3-L24)
- [Brand.js:3-29](file://models/Brand.js#L3-L29)
- [Campaign.js:3-51](file://models/Campaign.js#L3-L51)
- [Banner.js:3-45](file://models/Banner.js#L3-L45)

### Sample Data Structures
- User
  - Example shape: email, role, addresses[], dealerInfo{}, preferences{}, counters, flags, timestamps.
- Product
  - Example shape: name, description, price, sku, category, brand, images[], stock, variants[], marketplace{}, timestamps.
- Order
  - Example shape: orderNumber, user, items[], totals, status, paymentStatus, shipping/billing addresses, timestamps.
- Category
  - Example shape: name, description, parent, children[], isActive, order, timestamps.
- Brand
  - Example shape: name, description, logo, website, socialMedia{}, isActive, order, timestamps.
- Campaign
  - Example shape: name, type, value, conditions{}, discountRules{}, dates, limits, priority, couponCode, autoApply, timestamps.
- Banner
  - Example shape: title, image, position, page, targetAudience{}, analytics{}, dates, isActive, timestamps.

**Section sources**
- [User.js:4-62](file://models/User.js#L4-L62)
- [Product.js:3-71](file://models/Product.js#L3-L71)
- [Order.js:3-74](file://models/Order.js#L3-L74)
- [Category.js:3-24](file://models/Category.js#L3-L24)
- [Brand.js:3-29](file://models/Brand.js#L3-L29)
- [Campaign.js:3-51](file://models/Campaign.js#L3-L51)
- [Banner.js:3-45](file://models/Banner.js#L3-L45)

### Data Lifecycle, Retention, and Archival
- Retention
  - Orders can be retained per legal requirements; define policies for minimum retention (e.g., 7 years).
- Archival
  - Archive old orders to cold storage or separate collection with reduced indexing.
- Cleanup
  - Implement scheduled jobs to purge inactive users or expired campaigns.

[No sources needed since this section provides general guidance]

### Security, Privacy, and Access Control
- Authentication
  - Use JWT tokens; protect sensitive routes with auth middleware.
- Authorization
  - Admin-only routes guarded by adminAuth middleware.
- Data Protection
  - Hash passwords; avoid logging sensitive fields.
- Privacy
  - Comply with privacy regulations; provide user data access/deletion capabilities.

**Section sources**
- [users.js:324-361](file://routes/users.js#L324-L361)
- [users.js:502-530](file://routes/users.js#L502-L530)
- [config.example.js:19-22](file://config.example.js#L19-L22)