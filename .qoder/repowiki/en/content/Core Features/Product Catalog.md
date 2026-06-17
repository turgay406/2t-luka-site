# Product Catalog

<cite>
**Referenced Files in This Document**
- [Product.js](file://models/Product.js)
- [Category.js](file://models/Category.js)
- [Brand.js](file://models/Brand.js)
- [products.js](file://routes/products.js)
- [seo.js](file://routes/seo.js)
- [cloudinary.js](file://utils/cloudinary.js)
- [ProductCard.js](file://client/src/components/ProductCard.js)
- [Products.js](file://client/src/pages/Products.js)
- [ProductDetail.js](file://client/src/pages/ProductDetail.js)
- [Categories.js](file://client/src/pages/Categories.js)
- [Brands.js](file://client/src/pages/Brands.js)
- [ProductManagement.js](file://client/src/pages/Admin/components/ProductManagement.js)
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)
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
This document describes the product catalog system with a focus on product management, categorization, display, and marketplace integrations. It covers the product schema design (variants, attributes, pricing, inventory, SEO, and marketplace sync), category and brand management, product listing and detail pages, product cards, image management via Cloudinary, real-time inventory updates, validation, SEO metadata handling, and performance optimization for large catalogs.

## Project Structure
The system is organized around a Node.js/Express backend with Mongoose models and a React/NextUI frontend. Key areas:
- Backend models define product, category, and brand schemas with virtual slugs and indexes.
- Routes expose product listing, filtering, advanced search, and metadata endpoints.
- Frontend pages and components render product listings, details, and cards.
- Utilities integrate Cloudinary for image upload and transformation.
- Real-time updates leverage Socket.IO for stock alerts and marketing features.

```mermaid
graph TB
subgraph "Backend"
M_Product["models/Product.js"]
M_Category["models/Category.js"]
M_Brand["models/Brand.js"]
R_Products["routes/products.js"]
R_SEO["routes/seo.js"]
U_Cloudinary["utils/cloudinary.js"]
S_SocketMgr["utils/socketManager.js"]
end
subgraph "Frontend"
P_Products["client/pages/Products.js"]
P_Detail["client/pages/ProductDetail.js"]
P_Categories["client/pages/Categories.js"]
P_Brands["client/pages/Brands.js"]
C_ProductCard["client/components/ProductCard.js"]
C_Cart["client/contexts/CartContext.js"]
C_Socket["client/contexts/SocketContext.js"]
A_ProdMgmt["client/pages/Admin/components/ProductManagement.js"]
end
R_Products --> M_Product
R_Products --> M_Category
R_Products --> M_Brand
R_SEO --> M_Product
R_SEO --> M_Category
R_SEO --> M_Brand
U_Cloudinary --> R_Products
S_SocketMgr --> C_Socket
C_Socket --> C_Cart
P_Products --> C_ProductCard
P_Detail --> C_ProductCard
A_ProdMgmt --> R_Products
```

**Diagram sources**
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [ProductDetail.js:1-25](file://client/src/pages/ProductDetail.js#L1-L25)
- [Categories.js:1-21](file://client/src/pages/Categories.js#L1-L21)
- [Brands.js:1-21](file://client/src/pages/Brands.js#L1-L21)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [ProductManagement.js:1-35](file://client/src/pages/Admin/components/ProductManagement.js#L1-L35)

**Section sources**
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [ProductDetail.js:1-25](file://client/src/pages/ProductDetail.js#L1-L25)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [Categories.js:1-21](file://client/src/pages/Categories.js#L1-L21)
- [Brands.js:1-21](file://client/src/pages/Brands.js#L1-L21)
- [ProductManagement.js:1-35](file://client/src/pages/Admin/components/ProductManagement.js#L1-L35)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [seo.js:1-91](file://routes/seo.js#L1-L91)

## Core Components
- Product model with pricing, inventory, variants/specifications, SEO metadata, tags, marketplace sync, and counters.
- Category and Brand models with hierarchical categories and brand social media metadata.
- Product routes supporting listing, filtering, sorting, pagination, advanced search, and price range aggregation.
- Frontend product listing and detail pages with responsive cards and quick view.
- Image management via Cloudinary with transformation and fallback.
- Real-time inventory updates and marketing integrations via Socket.IO.

**Section sources**
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [ProductDetail.js:1-25](file://client/src/pages/ProductDetail.js#L1-L25)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

## Architecture Overview
The product catalog follows a layered architecture:
- Data layer: Mongoose models for Product, Category, Brand.
- API layer: Express routes for product queries, filters, and SEO generation.
- Presentation layer: React pages and components for product listing, detail, and admin management.
- Integration layer: Cloudinary for images and Socket.IO for real-time updates.

```mermaid
graph TB
Client["React Client<br/>Pages & Components"] --> API["Express API<br/>Routes"]
API --> Models["Mongoose Models<br/>Product/Category/Brand"]
API --> Utils["Utilities<br/>Cloudinary, Socket Manager"]
Utils --> Cloudinary["Cloudinary Service"]
Utils --> SocketIO["Socket.IO Server"]
API --> SEO["SEO Routes<br/>Sitemap & Robots"]
```

**Diagram sources**
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [seo.js:1-91](file://routes/seo.js#L1-L91)

## Detailed Component Analysis

### Product Schema Design
Key schema elements:
- Identity: name, SKU, barcode
- Pricing: price, salePrice, variants with per-variant price adjustments
- Inventory: stock, minStock, weight, dimensions
- Organization: category and brand references
- SEO: seoTitle, seoDescription, seoKeywords, tags, virtual slug
- Marketplace: trendyol, n11, hepsiburada with productId, isActive, lastSync
- Analytics: rating, reviewCount, soldCount, viewCount
- Media: images array
- Indexes: text index on name/description/tags for search

```mermaid
erDiagram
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
number dimensions_length
number dimensions_width
number dimensions_height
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
date createdAt
date updatedAt
}
CATEGORY {
string name
string description
string image
objectid parent
array children
boolean isActive
number order
string seoTitle
string seoDescription
array seoKeywords
date createdAt
}
BRAND {
string name
string description
string logo
string website
boolean isActive
number order
string seoTitle
string seoDescription
array seoKeywords
json socialMedia
date createdAt
}
PRODUCT }o--|| CATEGORY : "belongs to"
PRODUCT }o--|| BRAND : "belongs to"
```

**Diagram sources**
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)

**Section sources**
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)

### Product Listing and Filtering
The product route supports:
- Pagination via page and limit
- Filters: category, brand, min/max price, search (regex on name/description/tags), featured flag
- Sorting by any field with direction
- Population of category and brand slugs for navigation
- Advanced search with text index and optional aggregations
- Price range aggregation and category/brand lists

```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "routes/products.js"
participant DB as "MongoDB"
Client->>API : GET /api/products?page&limit&filters
API->>API : Build query (filters, text search)
API->>DB : Product.find(query).populate().sort().limit().skip()
DB-->>API : Products[]
API->>DB : Product.countDocuments(query)
DB-->>API : Total count
API-->>Client : {products, pagination, hasNext, hasPrev}
```

**Diagram sources**
- [products.js:1-66](file://routes/products.js#L1-L66)

**Section sources**
- [products.js:1-275](file://routes/products.js#L1-L275)

### Product Detail Page and Similar Products
- Single product retrieval with population of category and brand
- View counter increment
- Similar products by category, brand, or tags

```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "routes/products.js"
participant DB as "MongoDB"
Client->>API : GET /api/products/ : id
API->>DB : Product.findById(id).populate()
DB-->>API : Product
API->>DB : Update viewCount++
DB-->>API : Saved product
API-->>Client : Product JSON
Client->>API : GET /api/products/ : id/similar
API->>DB : Find similar by category/brand/tags
DB-->>API : Similar products
API-->>Client : Array
```

**Diagram sources**
- [products.js:142-194](file://routes/products.js#L142-L194)

**Section sources**
- [products.js:142-194](file://routes/products.js#L142-L194)

### Product Cards and Shopping Experience
- ProductCard renders name, brand, rating, pricing (with discount badge), and actions (add to cart, quick view, share).
- CartContext manages items, totals, coupons, and persistence in localStorage.
- Stock checks and dealer pricing logic are handled in the cart provider.

```mermaid
flowchart TD
Start(["User clicks Add to Cart"]) --> CheckStock["Check product.stock vs requested quantity"]
CheckStock --> OutOfStock{"Out of stock?"}
OutOfStock --> |Yes| ShowError["Show 'Out of stock' message"]
OutOfStock --> |No| CalcPrice["Compute final price (dealer/discount)"]
CalcPrice --> AddItem["Dispatch ADD_ITEM to cart reducer"]
AddItem --> Persist["Persist to localStorage"]
Persist --> UpdateTotals["Calculate subtotal/tax/shipping/total"]
UpdateTotals --> Done(["Done"])
ShowError --> Done
```

**Diagram sources**
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)

**Section sources**
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)

### Category and Brand Management
- Category schema supports hierarchical parent/children relations and SEO metadata.
- Brand schema includes social media links and SEO fields.
- Frontend pages list categories and brands; routes expose category/brand lists and price range.

```mermaid
classDiagram
class Category {
+string name
+string description
+string image
+objectid parent
+array children
+boolean isActive
+number order
+string seoTitle
+string seoDescription
+array seoKeywords
+date createdAt
+virtual slug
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
+array seoKeywords
+json socialMedia
+date createdAt
+virtual slug
}
```

**Diagram sources**
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)

**Section sources**
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [Categories.js:1-21](file://client/src/pages/Categories.js#L1-L21)
- [Brands.js:1-21](file://client/src/pages/Brands.js#L1-L21)
- [products.js:230-273](file://routes/products.js#L230-L273)

### SEO Metadata and Sitemap
- Product, Category, and Brand models include SEO fields (title, description, keywords).
- Sitemap endpoint generates XML for static pages, products, categories, and brands.
- Robots.txt disallows admin and API paths and points to sitemap.

```mermaid
sequenceDiagram
participant Client as "Search Engine"
participant API as "routes/seo.js"
participant DB as "MongoDB"
Client->>API : GET /api/seo/sitemap.xml
API->>DB : Find active products/categories/brands
DB-->>API : Documents with ids and updatedAt
API-->>Client : XML sitemap
Client->>API : GET /api/seo/robots.txt
API-->>Client : robots.txt with sitemap location
```

**Diagram sources**
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [Product.js:22-24](file://models/Product.js#L22-L24)
- [Category.js:11-13](file://models/Category.js#L11-L13)
- [Brand.js:10-12](file://models/Brand.js#L10-L12)

**Section sources**
- [seo.js:1-91](file://routes/seo.js#L1-L91)
- [Product.js:22-24](file://models/Product.js#L22-L24)
- [Category.js:11-13](file://models/Category.js#L11-L13)
- [Brand.js:10-12](file://models/Brand.js#L10-L12)

### Marketplace Integrations
- Product schema includes marketplace objects for trendyol, n11, and hepsiburada with productId, isActive, and lastSync.
- These fields enable external listing synchronization and status tracking.

**Section sources**
- [Product.js:41-57](file://models/Product.js#L41-L57)

### Image Management via Cloudinary
- Utility exports a configured multer uploader or local fallback depending on environment.
- Functions for single/multiple uploads, deletion, and transformation URL generation.
- Transformation pipeline applies automatic quality/format and sizing.

```mermaid
flowchart TD
UploadStart["Upload Request"] --> EnvCheck{"CLOUDINARY configured?"}
EnvCheck --> |Yes| CloudinaryUpload["Upload via Cloudinary"]
EnvCheck --> |No| LocalUpload["Save to local uploads/"]
CloudinaryUpload --> Transform["Apply transformations"]
Transform --> ReturnURL["Return secure_url/public_id"]
LocalUpload --> ReturnLocal["Return local path"]
```

**Diagram sources**
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

**Section sources**
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

### Real-Time Inventory Updates
- Socket.IO server emits stock_update events to watchers of a product room.
- Frontend listens for stockUpdate events and updates UI reactively.
- Admin and marketing features (abandoned cart reminders, exit offers) are integrated.

```mermaid
sequenceDiagram
participant Admin as "Admin"
participant API as "Express Server"
participant Socket as "Socket.IO Server"
participant Client as "Client"
Admin->>API : Trigger stock update
API->>Socket : updateProductStock(productId, newStock)
Socket-->>Client : Emit "stock_update" to product room
Client->>Client : Update UI with new stock
```

**Diagram sources**
- [socketManager.js:108-137](file://utils/socketManager.js#L108-L137)
- [SocketContext.js:74-77](file://client/src/contexts/SocketContext.js#L74-L77)

**Section sources**
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

### Admin Product Management
- Admin page displays a table of products with basic fields and actions.
- Intended to be extended with create/update/delete operations and image management.

**Section sources**
- [ProductManagement.js:1-35](file://client/src/pages/Admin/components/ProductManagement.js#L1-L35)

## Dependency Analysis
- Routes depend on models for queries and populate operations.
- Product routes depend on Category and Brand models for filtering and SEO slugs.
- Frontend components depend on context providers for cart and socket functionality.
- Cloudinary utility is used by backend routes for image handling.
- Socket manager integrates with frontend socket context for real-time updates.

```mermaid
graph LR
R["routes/products.js"] --> M1["models/Product.js"]
R --> M2["models/Category.js"]
R --> M3["models/Brand.js"]
C1["client/components/ProductCard.js"] --> Ctx["client/contexts/CartContext.js"]
Ctx --> Sock["client/contexts/SocketContext.js"]
Sock --> SM["utils/socketManager.js"]
R --> U["utils/cloudinary.js"]
SEO["routes/seo.js"] --> M1
SEO --> M2
SEO --> M3
```

**Diagram sources**
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [seo.js:1-91](file://routes/seo.js#L1-L91)

**Section sources**
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Category.js:1-24](file://models/Category.js#L1-L24)
- [Brand.js:1-29](file://models/Brand.js#L1-L29)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [seo.js:1-91](file://routes/seo.js#L1-L91)

## Performance Considerations
- Text search indexing on product name, description, and tags improves search performance.
- Pagination and limit/skip reduce payload sizes for listing endpoints.
- Aggregation for price range minimizes computation overhead.
- Virtual slugs avoid storing redundant URL-friendly identifiers.
- Cloudinary transformations optimize image delivery and reduce bandwidth.
- Socket-based stock updates minimize polling and improve responsiveness.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Product not found or inactive: Ensure isActive is true and ID is correct.
- Search yields no results: Verify text index exists and query uses supported fields.
- Image upload errors: Confirm Cloudinary credentials and file type restrictions.
- Real-time stock not updating: Check product room subscription and socket connection status.
- SEO sitemap missing entries: Validate active records and sitemap generation logic.

**Section sources**
- [products.js:142-165](file://routes/products.js#L142-L165)
- [products.js:196-228](file://routes/products.js#L196-L228)
- [cloudinary.js:30-37](file://utils/cloudinary.js#L30-L37)
- [SocketContext.js:74-77](file://client/src/contexts/SocketContext.js#L74-L77)
- [seo.js:7-76](file://routes/seo.js#L7-L76)

## Conclusion
The product catalog system provides a robust foundation for managing products, categories, brands, and marketplace integrations. It leverages MongoDB text search, paginated APIs, SEO metadata, Cloudinary image optimization, and real-time stock updates to deliver a scalable and performant e-commerce experience. Extending the admin interface with full CRUD operations and integrating marketplace sync workflows will further enhance operational efficiency.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Endpoints Summary
- GET /api/products — List with filters, pagination, sorting, and population
- GET /api/products/:id — Single product detail with view count increment
- GET /api/products/:id/similar — Similar products
- GET /api/products/search/advanced — Advanced search with text index
- GET /api/products/categories/all — Active categories
- GET /api/products/brands/all — Active brands
- GET /api/products/price-range — Min/max price aggregation

**Section sources**
- [products.js:1-275](file://routes/products.js#L1-L275)