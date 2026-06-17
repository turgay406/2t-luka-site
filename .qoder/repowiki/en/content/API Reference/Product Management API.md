# Product Management API

<cite>
**Referenced Files in This Document**
- [routes/products.js](file://routes/products.js)
- [routes/admin.js](file://routes/admin.js)
- [routes/integrations.js](file://routes/integrations.js)
- [routes/seo.js](file://routes/seo.js)
- [models/Product.js](file://models/Product.js)
- [models/Category.js](file://models/Category.js)
- [models/Brand.js](file://models/Brand.js)
- [utils/cloudinary.js](file://utils/cloudinary.js)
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
This document provides comprehensive API documentation for product management endpoints. It covers product CRUD operations, category and brand management, inventory tracking, search and filtering, product variants, pricing management, and SEO optimization. It also documents marketplace integration APIs for Trendyol, N11, and Hepsiburada, along with image upload capabilities via Cloudinary.

## Project Structure
The product management system is organized around Express routes, Mongoose models, and utility modules:
- Public product endpoints: `/api/products`
- Admin product endpoints: `/api/admin/products`
- Marketplace integrations: `/api/integrations/*`
- SEO endpoints: `/api/seo/*`
- Image upload utilities: Cloudinary integration

```mermaid
graph TB
subgraph "Public API"
PGET["GET /api/products<br/>List & Filter Products"]
PDET["GET /api/products/:id<br/>Product Detail"]
PSIM["GET /api/products/:id/similar<br/>Similar Products"]
PADV["GET /api/products/search/advanced<br/>Advanced Search"]
PCATALL["GET /api/products/categories/all<br/>All Categories"]
PBRANDALL["GET /api/products/brands/all<br/>All Brands"]
PRANGE["GET /api/products/price-range<br/>Price Range"]
end
subgraph "Admin API"
AGET["GET /api/admin/products<br/>Admin Product List"]
APOST["POST /api/admin/products<br/>Create Product"]
APATCH["PUT /api/admin/products/:id<br/>Update Product"]
ADEL["DELETE /api/admin/products/:id<br/>Delete Product"]
ABULKIMP["POST /api/admin/products/bulk-import<br/>Bulk Import"]
ABULKUPD["POST /api/admin/products/bulk-update<br/>Bulk Update"]
end
subgraph "Marketplace Integrations"
MTND["POST /api/integrations/trendyol/products/sync<br/>Sync to Trendyol"]
MN11["POST /api/integrations/n11/products/sync<br/>Sync to N11"]
MHB["POST /api/integrations/hepsiburada/products/sync<br/>Sync to Hepsiburada"]
MSTOCK["POST /api/integrations/sync-stock<br/>Stock Sync"]
MORDERS["POST /api/integrations/sync-marketplace-orders<br/>Orders Sync"]
XMLCIMRI["GET /api/integrations/price-comparison/xml/cimri<br/>Cimri XML"]
XMLAKAKCE["GET /api/integrations/price-comparison/xml/akakce<br/>Akakce XML"]
XMLEPEY["GET /api/integrations/price-comparison/xml/epey<br/>Epey XML"]
GMC["GET /api/integrations/google-merchant/feed.xml<br/>Google Merchant Feed"]
FB["GET /api/integrations/facebook-catalog/feed.xml<br/>Facebook Catalog Feed"]
end
subgraph "SEO"
SM["GET /api/seo/sitemap.xml<br/>Sitemap"]
ROB["GET /api/seo/robots.txt<br/>Robots.txt"]
end
PGET --> PCATALL
PGET --> PBRANDALL
PGET --> PRANGE
PDET --> PSIM
APOST --> MTND
APOST --> MN11
APOST --> MHB
```

**Diagram sources**
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:75-163](file://routes/admin.js#L75-L163)
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)
- [routes/seo.js:7-91](file://routes/seo.js#L7-L91)

**Section sources**
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:75-163](file://routes/admin.js#L75-L163)
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)
- [routes/seo.js:7-91](file://routes/seo.js#L7-L91)

## Core Components
- Product model defines product fields, variants, specifications, marketplace integration, and SEO metadata.
- Category and Brand models define hierarchical categories and brand metadata with SEO support.
- Public product routes handle listing, filtering, searching, and retrieval of active products.
- Admin product routes handle CRUD operations, bulk actions, and administrative queries.
- Marketplace integration routes handle syncing products and orders, generating feeds, and stock synchronization.
- SEO routes generate sitemaps and robots.txt for search engine optimization.

**Section sources**
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)
- [routes/products.js:7-275](file://routes/products.js#L7-L275)
- [routes/admin.js:75-163](file://routes/admin.js#L75-L163)
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)
- [routes/seo.js:7-91](file://routes/seo.js#L7-L91)

## Architecture Overview
The API follows a layered architecture:
- Routes define endpoints and orchestrate requests.
- Controllers (implicit in routes) handle business logic and database operations.
- Models define schemas and indexes for MongoDB collections.
- Utilities provide image upload and transformation capabilities.

```mermaid
graph TB
Client["Client Applications"] --> PublicAPI["Public API Layer"]
Client --> AdminAPI["Admin API Layer"]
Client --> MarketAPI["Marketplace API Layer"]
Client --> SEOLayer["SEO Layer"]
PublicAPI --> ProductsRoute["Products Routes"]
AdminAPI --> AdminRoute["Admin Routes"]
MarketAPI --> IntegrationsRoute["Integrations Routes"]
SEOLayer --> SEORoute["SEO Routes"]
ProductsRoute --> ProductModel["Product Model"]
AdminRoute --> ProductModel
IntegrationsRoute --> ProductModel
ProductsRoute --> CategoryModel["Category Model"]
ProductsRoute --> BrandModel["Brand Model"]
AdminRoute --> CategoryModel
AdminRoute --> BrandModel
ProductsRoute --> Mongo["MongoDB"]
AdminRoute --> Mongo
IntegrationsRoute --> Mongo
CategoryModel --> Mongo
BrandModel --> Mongo
```

**Diagram sources**
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:75-163](file://routes/admin.js#L75-L163)
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)
- [routes/seo.js:7-91](file://routes/seo.js#L7-L91)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)

## Detailed Component Analysis

### Public Product Endpoints
These endpoints serve frontend clients and marketplaces with product listings, filtering, searching, and details.

- GET /api/products
  - Purpose: List products with pagination, filtering, and sorting.
  - Query Parameters:
    - page: Page number (default: 1)
    - limit: Items per page (default: 12)
    - category: ObjectId filter
    - brand: ObjectId filter
    - minPrice, maxPrice: Numeric range filter
    - search: Text search across name, description, tags
    - sortBy: Field to sort by (default: createdAt)
    - sortOrder: asc/desc (default: desc)
    - featured: true to filter featured products
  - Response: products array, pagination metadata, and navigation booleans
  - Notes: Returns only active products; populates category and brand slugs

- GET /api/products/featured
  - Purpose: Get featured products sorted by popularity metrics
  - Query: limit (default: 8)

- GET /api/products/bestsellers
  - Purpose: Get best-selling products
  - Query: limit (default: 10)

- GET /api/products/new-arrivals
  - Purpose: Get newly added products
  - Query: limit (default: 10)

- GET /api/products/on-sale
  - Purpose: Get products with sale prices
  - Query: limit (default: 10)

- GET /api/products/:id
  - Purpose: Retrieve single product detail
  - Path Parameter: id (ObjectId)
  - Behavior: Increments viewCount and returns populated category/brand

- GET /api/products/:id/similar
  - Purpose: Get similar products by category, brand, or tags
  - Path Parameter: id (ObjectId)
  - Response: Up to 8 similar products

- GET /api/products/search/advanced
  - Purpose: Advanced search with text search and filters
  - Query: q (text query), filters (JSON object with categories[], brands[], priceRange{min,max}, rating, inStock)
  - Response: Products sorted by relevance and sales

- GET /api/products/categories/all
  - Purpose: Get all active categories
  - Response: Sorted categories by order and name

- GET /api/products/brands/all
  - Purpose: Get all active brands
  - Response: Sorted brands by order and name

- GET /api/products/price-range
  - Purpose: Get global min/max price among active products
  - Response: Object with minPrice and maxPrice

**Section sources**
- [routes/products.js:7-275](file://routes/products.js#L7-L275)

### Admin Product Endpoints
Admin-only endpoints for managing products, categories, brands, and bulk operations.

- GET /api/admin/products
  - Purpose: Admin product listing with search and filters
  - Query: page, limit, search (name or SKU), category, brand, status (active/inactive)
  - Response: Paginated products with counts

- POST /api/admin/products
  - Purpose: Create a new product
  - Request Body: Product document (schema-defined fields)
  - Response: Created product

- PUT /api/admin/products/:id
  - Purpose: Update existing product
  - Path Parameter: id
  - Request Body: Partial product fields
  - Response: Updated product

- DELETE /api/admin/products/:id
  - Purpose: Delete product
  - Path Parameter: id
  - Response: Deletion confirmation

- POST /api/admin/products/bulk-import
  - Purpose: Bulk import multiple products
  - Request Body: { products: Product[] }
  - Response: Count and results

- POST /api/admin/products/bulk-update
  - Purpose: Bulk update multiple products
  - Request Body: { updates: { id, data }[] }
  - Response: Update results

- GET /api/admin/categories
  - Purpose: List all categories
  - Response: Categories array

- POST /api/admin/categories
  - Purpose: Create category
  - Request Body: Category fields
  - Response: Created category

- GET /api/admin/campaigns
- POST /api/admin/campaigns
  - Purpose: Manage campaigns (not product-specific but part of admin panel)

**Section sources**
- [routes/admin.js:75-163](file://routes/admin.js#L75-L163)

### Marketplace Integration Endpoints
Endpoints for syncing products and orders to external marketplaces and generating feeds.

- POST /api/integrations/trendyol/products/sync
  - Purpose: Sync selected products to Trendyol
  - Request Body: { productIds: ObjectId[] }
  - Response: Sync results with success/error counts

- POST /api/integrations/n11/products/sync
  - Purpose: Sync selected products to N11
  - Request Body: { productIds: ObjectId[] }
  - Response: Sync results

- POST /api/integrations/hepsiburada/products/sync
  - Purpose: Sync selected products to Hepsiburada
  - Request Body: { productIds: ObjectId[] }
  - Response: Sync results

- POST /api/integrations/sync-stock
  - Purpose: Sync stock levels across active marketplace integrations
  - Response: Per-product stock update logs

- POST /api/integrations/sync-marketplace-orders
  - Purpose: Sync orders from marketplaces
  - Response: Aggregated order data per marketplace

- XML Feeds
  - GET /api/integrations/price-comparison/xml/:site
    - Supported sites: cimri, akakce, epey
    - Filters: active products with stock > 0
    - Response: XML feed for price comparison sites

  - GET /api/integrations/google-merchant/feed.xml
    - Filters: active products with stock > 0
    - Response: Google Merchant Center feed

  - GET /api/integrations/facebook-catalog/feed.xml
    - Filters: active products with stock > 0
    - Response: Facebook Catalog feed

**Section sources**
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)

### SEO Endpoints
- GET /api/seo/sitemap.xml
  - Purpose: Generate sitemap with static pages, products, categories, and brands
  - Response: XML sitemap

- GET /api/seo/robots.txt
  - Purpose: Serve robots.txt with disallow rules and sitemap location

**Section sources**
- [routes/seo.js:7-91](file://routes/seo.js#L7-L91)

### Data Models

#### Product Schema
Key fields and relationships:
- Identity: name, description, shortDescription, sku (unique), barcode
- Pricing: price (required), salePrice
- Inventory: stock (default: 0), minStock (default: 5), weight, dimensions
- References: category (Category), brand (Brand)
- Media: images (array of URLs)
- SEO: seoTitle, seoDescription, seoKeywords, tags
- Variants: array of { name, options[], price }
- Specifications: array of { name, value }
- Status & Metrics: isActive (default: true), isFeatured, rating, reviewCount, soldCount, viewCount
- Marketplace: nested objects for trendyol, n11, hepsiburada with productId, isActive, lastSync
- Indexes: text index on name, description, tags

```mermaid
erDiagram
PRODUCT {
string name
text description
string shortDescription
number price
number salePrice
string sku
string barcode
objectid category
objectid brand
string[] images
number stock
number minStock
number weight
number dimensions_length
number dimensions_width
number dimensions_height
string seoTitle
string seoDescription
string[] seoKeywords
string[] tags
json variants
json specifications
boolean isActive
boolean isFeatured
number rating
number reviewCount
number soldCount
number viewCount
json marketplace_trendyol
json marketplace_n11
json marketplace_hepsiburada
}
CATEGORY {
string name
text description
string image
objectid parent
objectid[] children
boolean isActive
number order
string seoTitle
string seoDescription
string[] seoKeywords
}
BRAND {
string name
text description
string logo
string website
boolean isActive
number order
string seoTitle
string seoDescription
string[] seoKeywords
json socialMedia
}
PRODUCT }o--|| CATEGORY : "references"
PRODUCT }o--|| BRAND : "references"
```

**Diagram sources**
- [models/Product.js:3-60](file://models/Product.js#L3-L60)
- [models/Category.js:3-15](file://models/Category.js#L3-L15)
- [models/Brand.js:3-20](file://models/Brand.js#L3-L20)

**Section sources**
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)

### Image Upload and Transformation
- Cloudinary integration configured with:
  - Storage: ecommerce folder
  - Allowed formats: jpg, jpeg, png, gif, webp
  - Transformations: auto quality and format
  - File size limit: 5MB
  - Image-only file filter
- Functions:
  - uploadImage(file, folder): Upload single image
  - uploadMultipleImages(files, folder): Upload multiple images
  - deleteImage(publicId): Remove image from Cloudinary
  - generateTransformUrl(publicId, transformations): Generate transformed image URL

**Section sources**
- [utils/cloudinary.js:1-100](file://utils/cloudinary.js#L1-L100)

## Architecture Overview

### Request Flow: Product Listing with Pagination and Filtering
```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "Products Route"
participant DB as "MongoDB"
Client->>API : GET /api/products?page=1&limit=12&category=...&brand=...
API->>API : Build query (filters, text search)
API->>DB : Product.find(query).populate().sort().limit().skip()
DB-->>API : Products[]
API->>DB : Product.countDocuments(query)
DB-->>API : Total count
API-->>Client : JSON with products, pagination, navigation booleans
```

**Diagram sources**
- [routes/products.js:8-66](file://routes/products.js#L8-L66)

### Request Flow: Product Creation (Admin)
```mermaid
sequenceDiagram
participant Admin as "Admin Client"
participant AdminAPI as "Admin Route"
participant DB as "MongoDB"
Admin->>AdminAPI : POST /api/admin/products
AdminAPI->>DB : Product.create(req.body)
DB-->>AdminAPI : Saved product
AdminAPI-->>Admin : 201 Created + Product JSON
```

**Diagram sources**
- [routes/admin.js:111-119](file://routes/admin.js#L111-L119)

### Request Flow: Marketplace Sync (Trendyol)
```mermaid
sequenceDiagram
participant Admin as "Admin Client"
participant IntAPI as "Integrations Route"
participant DB as "MongoDB"
Admin->>IntAPI : POST /api/integrations/trendyol/products/sync
IntAPI->>DB : Product.find({ _id : { $in : ids }, isActive : true })
DB-->>IntAPI : Products[]
loop For each product
IntAPI->>IntAPI : Map to Trendyol format
IntAPI->>DB : Update marketplace.trendyol fields
end
IntAPI-->>Admin : Sync results + counts
```

**Diagram sources**
- [routes/integrations.js:13-90](file://routes/integrations.js#L13-L90)

## Dependency Analysis
- Routes depend on models for data access and populate related entities.
- Admin routes enforce authentication and admin middleware.
- Integrations routes depend on product data and marketplace configurations.
- SEO routes depend on active product/category/brand collections.

```mermaid
graph LR
ProductsRoute["routes/products.js"] --> ProductModel["models/Product.js"]
ProductsRoute --> CategoryModel["models/Category.js"]
ProductsRoute --> BrandModel["models/Brand.js"]
AdminRoute["routes/admin.js"] --> ProductModel
AdminRoute --> CategoryModel
AdminRoute --> BrandModel
IntegrationsRoute["routes/integrations.js"] --> ProductModel
SEORoute["routes/seo.js"] --> ProductModel
SEORoute --> CategoryModel
SEORoute --> BrandModel
```

**Diagram sources**
- [routes/products.js:1-5](file://routes/products.js#L1-L5)
- [routes/admin.js:3-11](file://routes/admin.js#L3-L11)
- [routes/integrations.js:1-6](file://routes/integrations.js#L1-L6)
- [routes/seo.js:1-5](file://routes/seo.js#L1-L5)

**Section sources**
- [routes/products.js:1-5](file://routes/products.js#L1-L5)
- [routes/admin.js:3-11](file://routes/admin.js#L3-L11)
- [routes/integrations.js:1-6](file://routes/integrations.js#L1-L6)
- [routes/seo.js:1-5](file://routes/seo.js#L1-L5)

## Performance Considerations
- Indexing: Text indexes on product name, description, and tags enable efficient full-text search.
- Population: Populate category and brand only when needed to avoid heavy joins.
- Pagination: Always use limit and skip with totalCount for scalable listing.
- Sorting: Prefer indexes on frequently sorted fields (createdAt, soldCount).
- Marketplace sync: Batch operations and parallel processing reduce latency.
- Image optimization: Cloudinary transformations ensure optimal image delivery.

## Troubleshooting Guide
- Product not found:
  - Verify ObjectId format and isActive flag.
  - Check category/brand references exist.

- Search returns empty:
  - Confirm text index exists and query uses supported fields.
  - Validate search parameter encoding.

- Bulk import/update errors:
  - Inspect individual item validation errors.
  - Ensure unique constraints (SKU) are satisfied.

- Marketplace sync failures:
  - Review marketplace-specific mapping and required fields.
  - Check marketplace activation flags and lastSync timestamps.

- SEO sitemap generation issues:
  - Confirm SITE_URL environment variable is set.
  - Validate product/category/brand isActive flags.

**Section sources**
- [routes/products.js:143-165](file://routes/products.js#L143-L165)
- [routes/products.js:196-228](file://routes/products.js#L196-L228)
- [routes/admin.js:142-163](file://routes/admin.js#L142-L163)
- [routes/integrations.js:13-90](file://routes/integrations.js#L13-L90)
- [routes/seo.js:8-91](file://routes/seo.js#L8-L91)

## Conclusion
The product management API provides a robust foundation for product CRUD, filtering, search, inventory tracking, and marketplace integrations. The modular design with clear separation between public, admin, and integration endpoints enables scalable growth. Proper indexing, pagination, and image optimization ensure good performance. Extending validation rules and adding rate limiting would further improve reliability.