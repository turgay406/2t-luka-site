# Database Design

<cite>
**Referenced Files in This Document**
- [config.example.js](file://config.example.js)
- [server.js](file://server.js)
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [Order.js](file://models/Order.js)
- [Category.js](file://models/Category.js)
- [Brand.js](file://models/Brand.js)
- [Campaign.js](file://models/Campaign.js)
- [Banner.js](file://models/Banner.js)
- [analytics.js](file://routes/analytics.js)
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
This document provides comprehensive database design documentation for the MongoDB-based e-commerce platform. It focuses on the Mongoose ODM implementation, covering schema definitions for User, Product, Order, Category, Brand, Campaign, and Banner models. It explains entity relationships, foreign key references, embedded document patterns, validation rules, indexing strategies, and performance optimizations. It also documents query patterns and aggregation pipelines used across the application, along with data integrity constraints, cascading operations, and data lifecycle management. Finally, it covers database connection configuration, environment-specific settings, and recommended backup/recovery procedures.

## Project Structure
The database layer is implemented using Mongoose models under the models directory. The server establishes the MongoDB connection and exposes API routes. Environment-specific configuration is centralized in a configuration file.

```mermaid
graph TB
subgraph "Server"
S["server.js"]
end
subgraph "Models"
U["User.js"]
P["Product.js"]
O["Order.js"]
C["Category.js"]
B["Brand.js"]
CAM["Campaign.js"]
BAL["Banner.js"]
end
subgraph "Routes"
A["routes/analytics.js"]
end
subgraph "Config"
CFG["config.example.js"]
end
S --> U
S --> P
S --> O
S --> C
S --> B
S --> CAM
S --> BAL
A --> O
A --> P
A --> C
CFG -. env vars .-> S
```

**Diagram sources**
- [server.js:23-27](file://server.js#L23-L27)
- [config.example.js:14](file://config.example.js#L14)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [analytics.js:124-178](file://routes/analytics.js#L124-L178)

**Section sources**
- [server.js:23-27](file://server.js#L23-L27)
- [config.example.js:14](file://config.example.js#L14)

## Core Components
This section outlines the primary entities and their responsibilities, focusing on schema design, validation, and embedded patterns.

- User
  - Stores customer and administrative profiles, preferences, and dealer-specific pricing.
  - Embedded arrays for addresses and special prices referencing products.
  - Validation includes required fields, unique email, and enumerated roles.
  - Pre-save hook hashes passwords; includes a method to compare passwords.

- Product
  - Core product catalog with pricing, inventory, SEO metadata, and marketplace sync details.
  - References Category and Brand via ObjectId.
  - Embedded arrays for variants and specifications.
  - Text index on name, description, and tags for full-text search.

- Order
  - Captures purchase transactions with items, taxes, shipping, and payment details.
  - References User and Product via ObjectId.
  - Auto-generates orderNumber on save.
  - Enumerated statuses for order and payment states.

- Category
  - Hierarchical taxonomy with parent-child relationships.
  - SEO-friendly slug computed via virtual property.
  - Optional hierarchical structure via self-reference.

- Brand
  - Brand metadata and social media links.
  - SEO-friendly slug computed via virtual property.

- Campaign
  - Discount campaigns with flexible conditions and usage limits.
  - Supports multiple discount types and targeting rules.
  - Includes a helper method to validate campaign eligibility.

- Banner
  - Marketing banner with targeting and analytics.
  - Includes helper method to check active state based on dates and flags.

**Section sources**
- [User.js:4-50](file://models/User.js#L4-L50)
- [Product.js:3-60](file://models/Product.js#L3-L60)
- [Order.js:3-64](file://models/Order.js#L3-L64)
- [Category.js:3-15](file://models/Category.js#L3-L15)
- [Brand.js:3-20](file://models/Brand.js#L3-L20)
- [Campaign.js:3-40](file://models/Campaign.js#L3-L40)
- [Banner.js:3-35](file://models/Banner.js#L3-L35)

## Architecture Overview
The application uses Mongoose to define schemas and relationships. The server connects to MongoDB and mounts routes that operate on these models. Aggregation pipelines in analytics routes demonstrate cross-collection queries.

```mermaid
graph TB
DB["MongoDB"]
MONGO["Mongoose ODM"]
subgraph "Models"
UM["User"]
PM["Product"]
OM["Order"]
CM["Category"]
BM["Brand"]
CAMM["Campaign"]
BALM["Banner"]
end
subgraph "Routes"
AR["Analytics Route"]
end
DB <- --> MONGO
MONGO --> UM
MONGO --> PM
MONGO --> OM
MONGO --> CM
MONGO --> BM
MONGO --> CAMM
MONGO --> BALM
AR --> OM
AR --> PM
AR --> CM
```

**Diagram sources**
- [server.js:23-27](file://server.js#L23-L27)
- [Order.js:5](file://models/Order.js#L5)
- [Product.js:11-12](file://models/Product.js#L11-L12)
- [Category.js:7](file://models/Category.js#L7)
- [Brand.js:8](file://models/Brand.js#L8)
- [analytics.js:124-178](file://routes/analytics.js#L124-L178)

## Detailed Component Analysis

### Entity Relationship Model
This section maps relationships among entities and highlights foreign key references and embedded patterns.

```mermaid
erDiagram
USER {
ObjectId _id PK
string email UK
string role
number points
number totalSpent
}
PRODUCT {
ObjectId _id PK
ObjectId category FK
ObjectId brand FK
string sku UK
number stock
number rating
number soldCount
}
ORDER {
ObjectId _id PK
ObjectId user FK
string orderNumber UK
enum status
enum paymentStatus
}
CATEGORY {
ObjectId _id PK
ObjectId parent FK
}
BRAND {
ObjectId _id PK
}
CAMPAIGN {
ObjectId _id PK
date startDate
date endDate
}
BANNER {
ObjectId _id PK
enum position
}
USER ||--o{ ORDER : places
ORDER ||--o{ PRODUCT : contains
CATEGORY ||--o{ PRODUCT : categorizes
BRAND ||--o{ PRODUCT : brands
USER ||--o{ CAMPAIGN : eligible_for
ORDER ||--o{ CAMPAIGN : applies
```

**Diagram sources**
- [User.js:10](file://models/User.js#L10)
- [Order.js:5](file://models/Order.js#L5)
- [Product.js:11-12](file://models/Product.js#L11-L12)
- [Category.js:7](file://models/Category.js#L7)
- [Brand.js:8](file://models/Brand.js#L8)
- [Campaign.js:17-23](file://models/Campaign.js#L17-L23)
- [Banner.js:12](file://models/Banner.js#L12)

### Schema Definitions and Validation Rules
- User
  - Required: email, password, firstName, lastName.
  - Unique: email.
  - Enumerated: role.
  - Embedded: addresses array; dealerInfo.specialPrices array with product ObjectId.
  - Defaults: preferences.language, preferences.currency, points, totalSpent, isActive, emailVerified, phoneVerified.

- Product
  - Required: name, description, price, sku.
  - Unique: sku.
  - References: category (Category), brand (Brand).
  - Embedded: variants, specifications, marketplace sync details.
  - Defaults: stock, minStock, isActive, isFeatured, rating, reviewCount, soldCount, viewCount.

- Order
  - Required: user, orderNumber.
  - References: user (User), items[].product (Product).
  - Enumerated: status, paymentStatus.
  - Defaults: currency, createdAt, updatedAt.

- Category
  - Required: name.
  - Unique: name.
  - Self-reference: parent, children.
  - Defaults: isActive, order.

- Brand
  - Required: name.
  - Unique: name.
  - Defaults: isActive, order.

- Campaign
  - Required: name, type, value, startDate, endDate.
  - Enumerated: type.
  - References: products[], categories[], brands[], users[].
  - Defaults: isActive, priority, usedCount.

- Banner
  - Required: title, image.
  - Enumerated: position.
  - Defaults: isActive, order.

**Section sources**
- [User.js:4-50](file://models/User.js#L4-L50)
- [Product.js:3-60](file://models/Product.js#L3-L60)
- [Order.js:3-64](file://models/Order.js#L3-L64)
- [Category.js:3-15](file://models/Category.js#L3-L15)
- [Brand.js:3-20](file://models/Brand.js#L3-L20)
- [Campaign.js:3-40](file://models/Campaign.js#L3-L40)
- [Banner.js:3-35](file://models/Banner.js#L3-L35)

### Indexing Strategies and Performance Optimizations
- Product
  - Text index on name, description, tags to support full-text search.
  - Consider compound indexes for frequent filter combinations (e.g., category + isActive, brand + isActive).

- User
  - Unique index on email (ensured by schema).
  - Consider indexes on role, emailVerified, phoneVerified for filtering and reporting.

- Order
  - Unique index on orderNumber (ensured by schema).
  - Consider indexes on user, status, paymentStatus, createdAt for analytics and listing.

- Category
  - Unique index on name (ensured by schema).
  - Consider indexes on parent, order for hierarchical navigation.

- Brand
  - Unique index on name (ensured by schema).
  - Consider indexes on order for sorting.

- Campaign
  - Composite index on startDate, endDate, isActive for active campaign queries.
  - Consider indexes on conditions.products, conditions.categories, conditions.brands for targeted queries.

- Banner
  - Consider indexes on position, page, startDate, endDate, isActive for targeted display.

**Section sources**
- [Product.js:69](file://models/Product.js#L69)

### Data Lifecycle Management
- Creation timestamps
  - createdAt defaults are set on User, Product, Order, Category, Brand, Campaign, Banner.
- Updates
  - updatedAt defaults on Product, Order.
- Status transitions
  - Order.status and paymentStatus are enumerated; transitions should be validated in business logic.
- Deactivation
  - isActive flags on Product, Category, Brand, Campaign, Banner allow soft deletion semantics.

**Section sources**
- [User.js:49](file://models/User.js#L49)
- [Product.js:58-59](file://models/Product.js#L58-L59)
- [Order.js:62-63](file://models/Order.js#L62-L63)
- [Category.js:14](file://models/Category.js#L14)
- [Brand.js:19](file://models/Brand.js#L19)
- [Campaign.js:35](file://models/Campaign.js#L35)
- [Banner.js:34](file://models/Banner.js#L34)

### Query Patterns and Aggregation Pipelines
- Top-selling products
  - Unwinds order items, joins with products, groups by product ID, sums quantities, sorts by total sold, and limits results.
  - Uses $lookup to join with products and $unwind to flatten items.

- Category performance
  - Unwinds items, joins with products, joins with categories, groups by category ID, computes total sold and revenue, sorts by revenue.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Analytics Route"
participant OrderModel as "Order Model"
participant ProductModel as "Product Model"
participant CategoryModel as "Category Model"
Client->>Route : GET /api/analytics/top-products?limit=N
Route->>OrderModel : aggregate([...])
OrderModel-->>Route : top products pipeline result
Route->>ProductModel : lookup products
ProductModel-->>Route : joined product data
Route-->>Client : JSON response
Client->>Route : GET /api/analytics/category-performance
Route->>OrderModel : aggregate([...])
OrderModel-->>Route : category stats
Route->>ProductModel : lookup products
ProductModel-->>Route : joined product data
Route->>CategoryModel : lookup categories
CategoryModel-->>Route : joined category data
Route-->>Client : JSON response
```

**Diagram sources**
- [analytics.js:124-178](file://routes/analytics.js#L124-L178)

**Section sources**
- [analytics.js:124-178](file://routes/analytics.js#L124-L178)

### Embedded vs Referenced Documents
- Embedded
  - User.addresses, User.dealerInfo.specialPrices, Product.variants/specifications, Product.marketplace per marketplace, Order.items, Category.children, Campaign.conditions, Campaign.discountRules, Banner.targetAudience/analytics.
- Referenced
  - Product.category, Product.brand, Order.user, Order.items[].product, Category.parent, Campaign.products/categories/brands/users.

Benefits:
- Embedded documents reduce read round trips for frequently accessed related data.
- Referenced documents maintain normalization, reduce duplication, and support richer joins.

Trade-offs:
- Updates to embedded arrays may require upserts; consider document size limits.
- Referenced documents require joins but enable more flexible queries.

**Section sources**
- [User.js:11-33](file://models/User.js#L11-L33)
- [Product.js:26-34](file://models/Product.js#L26-L34)
- [Product.js:41-57](file://models/Product.js#L41-L57)
- [Order.js:6-11](file://models/Order.js#L6-L11)
- [Category.js:7-8](file://models/Category.js#L7-L8)
- [Campaign.js:17-29](file://models/Campaign.js#L17-L29)
- [Banner.js:20-33](file://models/Banner.js#L20-L33)

### Data Integrity Constraints and Cascading Operations
- Unique constraints
  - email (User), sku (Product), orderNumber (Order), name (Category), name (Brand).
- Enumerations
  - User.role, Order.status, Order.paymentStatus, Campaign.type, Banner.position.
- Referential integrity
  - Mongoose does not enforce referential integrity by default; ensure referential checks in application logic or use pre-save hooks to validate existence.
- Cascading operations
  - No automatic cascading deletes are defined in the models. Implement cascading delete logic in routes/services if required (e.g., deleting orders when a user is removed).

Recommendations:
- Add pre-save hooks to validate referenced ObjectId existence.
- Enforce business rules for campaign usage limits and order status transitions.

**Section sources**
- [User.js:5](file://models/User.js#L5)
- [Product.js:9](file://models/Product.js#L9)
- [Order.js:4](file://models/Order.js#L4)
- [Category.js:4](file://models/Category.js#L4)
- [Brand.js:4](file://models/Brand.js#L4)
- [Order.js:18-27](file://models/Order.js#L18-L27)
- [Campaign.js:6-10](file://models/Campaign.js#L6-L10)
- [Banner.js:10-14](file://models/Banner.js#L10-L14)

## Dependency Analysis
This section maps model dependencies and external libraries.

```mermaid
graph TB
M["Mongoose"]
BC["bcryptjs"]
U["User.js"]
P["Product.js"]
O["Order.js"]
C["Category.js"]
B["Brand.js"]
CAM["Campaign.js"]
BAL["Banner.js"]
M --> U
M --> P
M --> O
M --> C
M --> B
M --> CAM
M --> BAL
BC -. hashing .-> U
```

**Diagram sources**
- [User.js:2](file://models/User.js#L2)
- [User.js:52-60](file://models/User.js#L52-L60)
- [server.js:2](file://server.js#L2)

**Section sources**
- [User.js:2](file://models/User.js#L2)
- [User.js:52-60](file://models/User.js#L52-L60)
- [server.js:2](file://server.js#L2)

## Performance Considerations
- Indexing
  - Ensure appropriate indexes for filters and sorts in analytics and product listings.
  - Monitor slow queries and add missing indexes.
- Aggregation
  - Use $match early in pipelines to reduce document processing.
  - Prefer $lookup with $match inside pipeline stages to minimize intermediate result sets.
- Denormalization
  - Consider embedding frequently accessed summary metrics (e.g., product rating) to avoid joins in hot paths.
- Pagination
  - Use cursor-based pagination for large datasets in listing APIs.
- Caching
  - Cache static or semi-static data (e.g., categories, brands) using Redis or in-memory caching.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Connection Issues
  - Verify MONGODB_URI environment variable and database availability.
  - Confirm server.js connects to the correct URI and options.

- Duplicate Key Errors
  - Unique constraints on email, sku, orderNumber, name (Category), name (Brand) can cause duplicate key errors. Validate inputs before insert/update.

- Referential Integrity
  - If ObjectId references fail, ensure referenced documents exist before saving.

- Aggregation Errors
  - Validate $lookup collections and field names. Ensure ObjectId fields match across collections.

- Password Hashing
  - Ensure pre-save hash hook runs only on password changes to avoid unnecessary hashing.

**Section sources**
- [server.js:23-27](file://server.js#L23-L27)
- [User.js:52-60](file://models/User.js#L52-L60)

## Conclusion
The MongoDB schema design leverages Mongoose to model a typical e-commerce domain with normalized references and embedded documents where appropriate. Strong validation rules, enumerated statuses, and helper methods enhance data integrity and usability. Aggregation pipelines in analytics routes demonstrate cross-collection queries. Proper indexing, careful consideration of embedded versus referenced patterns, and robust error handling are essential for performance and reliability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Database Connection Configuration
- Connection string
  - server.js connects to MongoDB using MONGODB_URI environment variable.
- Environment-specific settings
  - config.example.js defines MONGODB_URI and DB_NAME placeholders for environment configuration.

**Section sources**
- [server.js:23-27](file://server.js#L23-L27)
- [config.example.js:14](file://config.example.js#L14)

### Backup and Recovery Procedures
- Recommended steps
  - Use mongodump for logical backups and mongorestore for recovery.
  - Schedule periodic automated backups and test restoration procedures.
  - Maintain separate production and staging environments with distinct URIs.

[No sources needed since this section provides general guidance]