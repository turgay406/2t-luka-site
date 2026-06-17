# Product Model

<cite>
**Referenced Files in This Document**
- [Product.js](file://models/Product.js)
- [products.js](file://routes/products.js)
- [integrations.js](file://routes/integrations.js)
- [Category.js](file://models/Category.js)
- [Brand.js](file://models/Brand.js)
- [Order.js](file://models/Order.js)
- [ProductCard.js](file://client/src/components/ProductCard.js)
- [ProductDetail.js](file://client/src/pages/ProductDetail.js)
- [SEO.js](file://client/src/components/SEO.js)
- [seo.js](file://routes/seo.js)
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
This document provides comprehensive data model documentation for the Product entity. It details the complete product schema including product information, pricing structure, inventory management, categorization, marketplace integration, product variants, media management, SEO optimization, status tracking, and performance metrics. It also documents the variant system, marketplace integration fields, image handling, product lifecycle management, validation rules, indexing strategies for search optimization, and relationship patterns with categories and brands.

## Project Structure
The Product model is part of a MongoDB/Mongoose-based backend with Express.js routing and a React frontend. The product domain spans:
- Backend data model: Product, Category, Brand, Order
- Backend routes: Product listing/search, marketplace integrations, SEO
- Frontend components: Product display, product detail, SEO metadata

```mermaid
graph TB
subgraph "Backend"
P["Product Model<br/>models/Product.js"]
C["Category Model<br/>models/Category.js"]
B["Brand Model<br/>models/Brand.js"]
O["Order Model<br/>models/Order.js"]
RP["Products Routes<br/>routes/products.js"]
RI["Integrations Routes<br/>routes/integrations.js"]
RS["SEO Routes<br/>routes/seo.js"]
end
subgraph "Frontend"
PC["ProductCard Component<br/>client/src/components/ProductCard.js"]
PD["ProductDetail Page<br/>client/src/pages/ProductDetail.js"]
SEOComp["SEO Component<br/>client/src/components/SEO.js"]
end
RP --> P
RI --> P
RS --> P
P --> C
P --> B
O --> P
PC --> P
PD --> P
SEOComp --> P
```

**Diagram sources**
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [ProductDetail.js:1-25](file://client/src/pages/ProductDetail.js#L1-L25)
- [SEO.js:1-16](file://client/src/components/SEO.js#L1-L16)

**Section sources**
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [ProductDetail.js:1-25](file://client/src/pages/ProductDetail.js#L1-L25)
- [SEO.js:1-16](file://client/src/components/SEO.js#L1-L16)
- [seo.js:1-91](file://routes/seo.js#L1-L91)

## Core Components
This section documents the Product entity schema and its relationships with Category, Brand, and Order.

- Product Schema Fields
  - Identity: name, description, shortDescription, sku, barcode
  - Pricing: price (required), salePrice
  - Inventory: stock (default 0), minStock (default 5), weight, dimensions (length, width, height)
  - Media: images (array of URLs)
  - SEO: seoTitle, seoDescription, seoKeywords (array), tags (array), virtual slug derived from name
  - Variants: array of variant definitions with name, options, price
  - Specifications: array of name/value pairs
  - Status: isActive (default true), isFeatured (default false)
  - Ratings and Metrics: rating (default 0), reviewCount (default 0), soldCount (default 0), viewCount (default 0)
  - Marketplace: nested fields for Trendyol, N11, Hepsiburada with productId, isActive, lastSync
  - Timestamps: createdAt, updatedAt

- Relationships
  - category: ObjectId referencing Category
  - brand: ObjectId referencing Brand
  - Order.items references Product via ObjectId

- Indexing
  - Text index on name, description, tags for full-text search
  - Virtual slug computed from name for URL-friendly identifiers

- Validation Rules
  - name, description, sku, price are required
  - sku is unique
  - isActive defaults to true
  - stock defaults to 0; minStock defaults to 5
  - slug is computed automatically

- Lifecycle Management
  - Product retrieval routes filter by isActive
  - Product detail route increments viewCount on access
  - Marketplace sync updates marketplace.*.productId, isActive, lastSync
  - Stock synchronization updates external platforms when isActive is true

**Section sources**
- [Product.js:3-69](file://models/Product.js#L3-L69)
- [products.js:143-165](file://routes/products.js#L143-L165)
- [integrations.js:56-61](file://routes/integrations.js#L56-L61)
- [integrations.js:136-140](file://routes/integrations.js#L136-L140)
- [integrations.js:204-208](file://routes/integrations.js#L204-L208)
- [integrations.js:462-502](file://routes/integrations.js#L462-L502)

## Architecture Overview
The Product model participates in several workflows:
- Product listing and filtering via routes
- Advanced search leveraging text indexes
- Marketplace synchronization to external platforms
- SEO generation for sitemaps and metadata
- Frontend rendering of product cards and details

```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "Products Route<br/>routes/products.js"
participant Model as "Product Model<br/>models/Product.js"
participant Cat as "Category Model<br/>models/Category.js"
participant Br as "Brand Model<br/>models/Brand.js"
Client->>API : GET /api/products?category=...&brand=...&search=...
API->>Model : Product.find(query).populate("category","name slug").populate("brand","name slug")
Model-->>API : Products[]
API-->>Client : JSON { products, pagination }
Client->>API : GET /api/products/search/advanced?q=...
API->>Model : Product.find({$text : {$search : q}}).populate("category","name slug").populate("brand","name slug")
Model-->>API : Products[]
API-->>Client : JSON Products[]
```

**Diagram sources**
- [products.js:8-66](file://routes/products.js#L8-L66)
- [products.js:196-228](file://routes/products.js#L196-L228)
- [Product.js:69-69](file://models/Product.js#L69-L69)

**Section sources**
- [products.js:8-66](file://routes/products.js#L8-L66)
- [products.js:196-228](file://routes/products.js#L196-L228)
- [Product.js:69-69](file://models/Product.js#L69-L69)

## Detailed Component Analysis

### Product Data Model
The Product schema defines the canonical structure for product records, including identity, pricing, inventory, media, SEO, variants, marketplace integration, and metrics.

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
+string[] images
+number stock
+number minStock
+number weight
+object dimensions
+string seoTitle
+string seoDescription
+string[] seoKeywords
+string[] tags
+variant[] variants
+spec[] specifications
+boolean isActive
+boolean isFeatured
+number rating
+number reviewCount
+number soldCount
+number viewCount
+marketplace marketplace
+date createdAt
+date updatedAt
+string slug
}
class Category {
+string name
+string description
+string image
+ObjectId parent
+ObjectId[] children
+boolean isActive
+number order
+string seoTitle
+string seoDescription
+string[] seoKeywords
+date createdAt
+string slug
}
class Brand {
+string name
+string description
+string logo
+string website
+boolean isActive
+number order
+string seoTitle
+string seoDescription
+string[] seoKeywords
+object socialMedia
+date createdAt
+string slug
}
class OrderItem {
+ObjectId product
+number quantity
+number price
+string variant
}
Product --> Category : "references"
Product --> Brand : "references"
OrderItem --> Product : "references"
```

**Diagram sources**
- [Product.js:3-59](file://models/Product.js#L3-L59)
- [Category.js:3-15](file://models/Category.js#L3-L15)
- [Brand.js:3-20](file://models/Brand.js#L3-L20)
- [Order.js:6-11](file://models/Order.js#L6-L11)

**Section sources**
- [Product.js:3-59](file://models/Product.js#L3-L59)
- [Category.js:3-15](file://models/Category.js#L3-L15)
- [Brand.js:3-20](file://models/Brand.js#L3-L20)
- [Order.js:6-11](file://models/Order.js#L6-L11)

### Marketplace Integration Fields
The Product model includes a nested marketplace object supporting three platforms. Each platform stores integration identifiers, activation status, and last synchronization timestamp.

- Platform Fields
  - Trendyol: productId, isActive, lastSync
  - N11: productId, isActive, lastSync
  - Hepsiburada: productId, isActive, lastSync

- Sync Workflows
  - Products are synced to external platforms when isActive is true
  - On successful sync, productId is recorded, isActive is set to true, and lastSync is updated
  - Stock synchronization updates external platforms when isActive is true

```mermaid
sequenceDiagram
participant Admin as "Admin"
participant IntRoutes as "Integrations Routes<br/>routes/integrations.js"
participant Model as "Product Model<br/>models/Product.js"
Admin->>IntRoutes : POST /api/integrations/trendyol/products/sync { productIds }
IntRoutes->>Model : Product.find({ _id : { $in : ids }, isActive : true })
IntRoutes->>Model : Product.findByIdAndUpdate(productId, { marketplace.trendyol.productId, isActive, lastSync })
Model-->>IntRoutes : Updated Product
IntRoutes-->>Admin : Sync results
Admin->>IntRoutes : POST /api/integrations/n11/products/sync { productIds }
Admin->>IntRoutes : POST /api/integrations/hepsiburada/products/sync { productIds }
IntRoutes->>Model : Update marketplace.n11.productId, marketplace.hepsiburada.productId
Model-->>IntRoutes : Updated Products
IntRoutes-->>Admin : Sync results
```

**Diagram sources**
- [integrations.js:13-90](file://routes/integrations.js#L13-L90)
- [integrations.js:93-167](file://routes/integrations.js#L93-L167)
- [integrations.js:170-235](file://routes/integrations.js#L170-L235)
- [Product.js:41-57](file://models/Product.js#L41-L57)

**Section sources**
- [Product.js:41-57](file://models/Product.js#L41-L57)
- [integrations.js:13-90](file://routes/integrations.js#L13-L90)
- [integrations.js:93-167](file://routes/integrations.js#L93-L167)
- [integrations.js:170-235](file://routes/integrations.js#L170-L235)

### Variant System
The Product model supports variants as an array of objects containing:
- name: variant type (e.g., Size, Color)
- options: available options (e.g., ["S", "M", "L"])
- price: optional variant-specific price override

Variant usage in integrations:
- N11 integration constructs stockItems with attributes derived from variants for marketplace listings

```mermaid
flowchart TD
Start(["Product with Variants"]) --> Iterate["Iterate Variants"]
Iterate --> BuildAttr["Build Attributes for Marketplace"]
BuildAttr --> N11["N11 Integration: stockItems[].attributes"]
BuildAttr --> Trendyol["Trendyol Integration: attributes[]"]
N11 --> End(["Marketplace Listings Updated"])
Trendyol --> End
```

**Diagram sources**
- [Product.js:26-30](file://models/Product.js#L26-L30)
- [integrations.js:120-127](file://routes/integrations.js#L120-L127)
- [integrations.js:36-39](file://routes/integrations.js#L36-L39)

**Section sources**
- [Product.js:26-30](file://models/Product.js#L26-L30)
- [integrations.js:120-127](file://routes/integrations.js#L120-L127)
- [integrations.js:36-39](file://routes/integrations.js#L36-L39)

### Image Handling
- Storage: images field holds an array of image URLs
- Rendering: frontend components render the first image as primary and support fallback placeholders
- Marketplace feeds: images are mapped to platform-specific structures (e.g., N11 requires ordered images)

```mermaid
sequenceDiagram
participant FE as "Frontend<br/>ProductCard/ProductDetail"
participant BE as "Backend<br/>routes/products.js"
participant PM as "Product Model<br/>models/Product.js"
FE->>BE : GET /api/products/ : id
BE->>PM : Product.findById().populate("category","name slug").populate("brand","name slug logo")
PM-->>BE : Product with images[]
BE-->>FE : Product JSON
FE->>FE : Render images[0] or placeholder
```

**Diagram sources**
- [ProductCard.js:125-138](file://client/src/components/ProductCard.js#L125-L138)
- [ProductDetail.js:8-10](file://client/src/pages/ProductDetail.js#L8-L10)
- [products.js:143-147](file://routes/products.js#L143-L147)
- [Product.js:13-13](file://models/Product.js#L13-L13)

**Section sources**
- [ProductCard.js:125-138](file://client/src/components/ProductCard.js#L125-L138)
- [ProductDetail.js:8-10](file://client/src/pages/ProductDetail.js#L8-L10)
- [products.js:143-147](file://routes/products.js#L143-L147)
- [Product.js:13-13](file://models/Product.js#L13-L13)

### SEO Optimization
- Virtual Slug: Automatically generated from product name for clean URLs
- Text Index: Full-text index on name, description, tags for advanced search
- Sitemap Generation: Dynamic sitemap includes product, category, and brand pages
- Metadata: Frontend SEO component sets title and meta description

```mermaid
flowchart TD
Name["Product.name"] --> Slug["Virtual Slug"]
Slug --> URL["Clean Product URL"]
Name --> TextIdx["Text Index"]
Description --> TextIdx
Tags --> TextIdx
TextIdx --> Search["Advanced Search Results"]
Products --> Sitemap["Sitemap XML"]
Categories --> Sitemap
Brands --> Sitemap
```

**Diagram sources**
- [Product.js:63-67](file://models/Product.js#L63-L67)
- [Product.js:69-69](file://models/Product.js#L69-L69)
- [seo.js:20-32](file://routes/seo.js#L20-L32)
- [SEO.js:4-14](file://client/src/components/SEO.js#L4-L14)

**Section sources**
- [Product.js:63-67](file://models/Product.js#L63-L67)
- [Product.js:69-69](file://models/Product.js#L69-L69)
- [seo.js:20-32](file://routes/seo.js#L20-L32)
- [SEO.js:4-14](file://client/src/components/SEO.js#L4-L14)

### Product Lifecycle Management
- Creation: Product creation is handled by admin APIs (not shown here)
- Activation: isActive controls visibility in listings and detail views
- Views: viewCount increments on product detail access
- Featured: isFeatured flag used for curated displays
- Sales: soldCount tracks units sold (updated by order processing)
- Ratings: rating and reviewCount maintained for display

```mermaid
stateDiagram-v2
[*] --> Draft
Draft --> Active : "set isActive=true"
Active --> Inactive : "set isActive=false"
Inactive --> Active : "set isActive=true"
Active --> Archived : "soft delete (conceptual)"
Archived --> Active : "restore (conceptual)"
```

**Diagram sources**
- [Product.js:35-40](file://models/Product.js#L35-L40)
- [products.js:153-155](file://routes/products.js#L153-L155)
- [products.js:158-159](file://routes/products.js#L158-L159)

**Section sources**
- [Product.js:35-40](file://models/Product.js#L35-L40)
- [products.js:153-155](file://routes/products.js#L153-L155)
- [products.js:158-159](file://routes/products.js#L158-L159)

## Dependency Analysis
The Product model depends on Category and Brand for categorization and branding. It is consumed by routes for listing, searching, and marketplace integrations, and by frontend components for rendering. Orders reference products for sales tracking.

```mermaid
graph LR
Product["Product Model"] --> Category["Category Model"]
Product --> Brand["Brand Model"]
Product --> ProductsRoute["Products Routes"]
Product --> IntegrationsRoute["Integrations Routes"]
Product --> SEO["SEO Routes"]
Product --> FrontendCards["ProductCard Component"]
Product --> FrontendDetail["ProductDetail Page"]
OrderItem["Order.items[*]"] --> Product
```

**Diagram sources**
- [Product.js:11-12](file://models/Product.js#L11-L12)
- [products.js:2-4](file://routes/products.js#L2-L4)
- [integrations.js:1-6](file://routes/integrations.js#L1-L6)
- [seo.js:1-6](file://routes/seo.js#L1-L6)
- [ProductCard.js:1-31](file://client/src/components/ProductCard.js#L1-L31)
- [ProductDetail.js:1-4](file://client/src/pages/ProductDetail.js#L1-L4)
- [Order.js:6-11](file://models/Order.js#L6-L11)

**Section sources**
- [Product.js:11-12](file://models/Product.js#L11-L12)
- [products.js:2-4](file://routes/products.js#L2-L4)
- [integrations.js:1-6](file://routes/integrations.js#L1-L6)
- [seo.js:1-6](file://routes/seo.js#L1-L6)
- [ProductCard.js:1-31](file://client/src/components/ProductCard.js#L1-L31)
- [ProductDetail.js:1-4](file://client/src/pages/ProductDetail.js#L1-L4)
- [Order.js:6-11](file://models/Order.js#L6-L11)

## Performance Considerations
- Text Indexes: The text index on name, description, tags enables efficient full-text search in advanced queries.
- Population: Routes populate category and brand slugs to avoid additional lookups in frontend rendering.
- Aggregation: Price range computation uses aggregation for minimal data transfer.
- Incremental Metrics: viewCount increment occurs per request; consider caching or batch updates for high traffic.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Product Not Found or Inactive
  - Symptom: Detail endpoint returns not found when product is inactive
  - Cause: isActive filter in detail route
  - Resolution: Activate product or ensure listing filters exclude inactive items

- Slug Generation Issues
  - Symptom: Unexpected slug characters
  - Cause: Non-alphanumeric characters in name
  - Resolution: Ensure product names contain only letters/digits and spaces

- Marketplace Sync Failures
  - Symptom: Sync results show errors
  - Cause: External platform API issues or invalid product data
  - Resolution: Verify product fields (barcode, images, specifications) and retry sync

- Stock Synchronization
  - Symptom: External platforms not reflecting stock changes
  - Cause: Product marketplace.isActive is false
  - Resolution: Enable marketplace integration for the platform

**Section sources**
- [products.js:149-155](file://routes/products.js#L149-L155)
- [Product.js:63-67](file://models/Product.js#L63-L67)
- [integrations.js:70-77](file://routes/integrations.js#L70-L77)
- [integrations.js:462-502](file://routes/integrations.js#L462-L502)

## Conclusion
The Product model encapsulates a comprehensive product record with robust support for pricing, inventory, variants, media, SEO, and marketplace integrations. Its relationships with Category and Brand enable rich categorization and branding. The backend routes provide efficient listing, filtering, and search capabilities, while the frontend components deliver responsive product presentation. Proper use of indexes, validation, and lifecycle management ensures reliable operation across the product lifecycle.