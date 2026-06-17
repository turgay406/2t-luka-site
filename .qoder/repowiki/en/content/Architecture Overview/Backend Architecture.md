# Backend Architecture

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [server-standalone.js](file://server-standalone.js)
- [config.example.js](file://config.example.js)
- [package.json](file://package.json)
- [README.md](file://README.md)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [models/User.js](file://models/User.js)
- [models/Product.js](file://models/Product.js)
- [routes/auth.js](file://routes/auth.js)
- [routes/products.js](file://routes/products.js)
- [routes/admin.js](file://routes/admin.js)
- [utils/socketManager.js](file://utils/socketManager.js)
- [utils/emailService.js](file://utils/emailService.js)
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
10. [Appendices](#appendices)

## Introduction
This document describes the backend architecture of a Node.js/Express e-commerce platform. It explains how the system implements an MVC-like separation across models, routes (controllers), and middleware, documents the RESTful API design and routing organization, and details the server initialization, environment configuration, request/response pipeline, error handling, logging, security, and scalability considerations. The platform supports real-time features via Socket.IO and integrates with external services such as payment gateways, shipping providers, and email delivery.

## Project Structure
The backend follows a modular structure:
- Entry points: server.js (MongoDB-backed) and server-standalone.js (in-memory mock)
- Middleware: authentication and admin authorization
- Models: Mongoose schemas for domain entities
- Routes: organized by functional area (auth, products, orders, users, admin, analytics, marketing, integrations, seo, shipping, payments)
- Utilities: email service, image storage (Cloudinary/local), and Socket.IO management
- Configuration: environment variables and centralized config example

```mermaid
graph TB
subgraph "Server"
S1["server.js"]
S2["server-standalone.js"]
end
subgraph "HTTP Layer"
MW1["middleware/auth.js"]
MW2["middleware/adminAuth.js"]
RT_AUTH["routes/auth.js"]
RT_PROD["routes/products.js"]
RT_ADMIN["routes/admin.js"]
end
subgraph "Data Layer"
MDL_U["models/User.js"]
MDL_P["models/Product.js"]
end
subgraph "Realtime"
SOCM["utils/socketManager.js"]
end
subgraph "Utilities"
EML["utils/emailService.js"]
CLD["utils/cloudinary.js"]
end
S1 --> RT_AUTH
S1 --> RT_PROD
S1 --> RT_ADMIN
S2 --> RT_AUTH
S2 --> RT_PROD
S2 --> RT_ADMIN
RT_AUTH --> MW1
RT_ADMIN --> MW1
RT_ADMIN --> MW2
RT_AUTH --> MDL_U
RT_PROD --> MDL_P
RT_ADMIN --> MDL_U
RT_ADMIN --> MDL_P
S1 --> SOCM
S2 --> SOCM
RT_ADMIN --> CLD
RT_ADMIN --> EML
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [server-standalone.js:1-391](file://server-standalone.js#L1-L391)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

**Section sources**
- [README.md:166-200](file://README.md#L166-L200)
- [package.json:1-42](file://package.json#L1-L42)

## Core Components
- Server initialization and middleware stack:
  - Helmet, CORS, JSON/URL-encoded body parsing, rate limiting
  - MongoDB connection and health endpoints
  - Route registration under /api/*
  - Socket.IO setup for live support and real-time features
- Authentication and authorization:
  - JWT-based auth middleware validates bearer tokens and attaches user to request
  - Admin middleware ensures admin role after successful auth
- Models:
  - User: roles, addresses, preferences, dealer info, points, activity flags
  - Product: pricing, inventory, SEO, marketplace sync metadata, text index
- Routes:
  - Auth: register, login, profile, change password, address CRUD, token verification
  - Products: listings, featured, bestsellers, new arrivals, on-sale, detail, similar, advanced search, categories/brands, price range
  - Admin: dashboard stats, product/user/order/category/campaign/banner management, bulk operations, analytics
- Utilities:
  - EmailService: templated emails, transport configuration, bulk sending
  - Cloudinary integration: image upload, transformation, deletion, local fallback
  - SocketManager: JWT-based socket auth, rooms, notifications, product stock updates

**Section sources**
- [server.js:10-91](file://server.js#L10-L91)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

## Architecture Overview
The backend uses Express as the web framework with layered concerns:
- Entry point initializes middleware, connects to MongoDB, mounts routes, and starts HTTP server with optional Socket.IO
- Requests flow through middleware (security, rate limiting, auth, admin checks), then to route handlers
- Route handlers interact with models (Mongoose) and utilities (email, storage, sockets)
- Responses are standardized JSON; errors are handled centrally

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "Express Server"
participant HMW as "Helmet/CORS/BodyParser"
participant RL as "Rate Limiter"
participant AUTH as "auth.js"
participant ADM as "adminAuth.js"
participant R as "Route Handler"
participant M as "Model (Mongoose)"
participant U as "Utility (Email/Cloudinary)"
C->>S : HTTP Request
S->>HMW : Apply security and parsing
S->>RL : Enforce rate limits
S->>AUTH : Verify JWT and attach user
AUTH-->>S : next() or 401
S->>ADM : Check admin role (for admin routes)
ADM-->>S : next() or 403
S->>R : Invoke route handler
R->>M : Read/Write data
R->>U : Optional email/storage operations
R-->>S : JSON response
S-->>C : HTTP Response
```

**Diagram sources**
- [server.js:10-72](file://server.js#L10-L72)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

## Detailed Component Analysis

### Authentication and Authorization Middleware
- auth.js:
  - Extracts Bearer token from Authorization header
  - Verifies JWT using configured secret
  - Loads user from DB and attaches to request
  - Blocks inactive accounts
- adminAuth.js:
  - Ensures user exists and role equals admin
  - Returns 401/403 appropriately

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckHeader["Extract Bearer Token"]
CheckHeader --> HasToken{"Token present?"}
HasToken --> |No| Unauthorized["401: No token"]
HasToken --> |Yes| Verify["Verify JWT"]
Verify --> Valid{"Valid token?"}
Valid --> |No| InvalidToken["401: Invalid token"]
Valid --> |Yes| LoadUser["Load user from DB"]
LoadUser --> Found{"User found?"}
Found --> |No| InvalidToken
Found --> |Yes| Active{"User active?"}
Active --> |No| Inactive["401: Account disabled"]
Active --> |Yes| Attach["Attach user to req.user"]
Attach --> NextMW["Call next middleware"]
Unauthorized --> End(["Exit"])
InvalidToken --> End
Inactive --> End
NextMW --> End
```

**Diagram sources**
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)

**Section sources**
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### Models: User and Product
- User model:
  - Fields for personal info, addresses, preferences, dealer info, points, activity flags
  - Pre-save hashing of passwords
  - Instance method to compare passwords
- Product model:
  - Pricing, stock, variants/specifications, SEO fields, marketplace sync metadata
  - Virtual slug generation and text index for search

```mermaid
classDiagram
class User {
+string email
+string password
+string firstName
+string lastName
+string phone
+string role
+Address[] addresses
+object dealerInfo
+object preferences
+number points
+number totalSpent
+date lastLogin
+boolean isActive
+boolean emailVerified
+comparePassword(password) bool
}
class Product {
+string name
+string description
+number price
+number salePrice
+string sku
+ObjectId category
+ObjectId brand
+string[] images
+number stock
+number minStock
+number rating
+number reviewCount
+number soldCount
+number viewCount
+object marketplace
+slug virtual
}
User "1" o-- "many" Address : has
Product "1" --> "1" Category : belongs to
Product "1" --> "1" Brand : belongs to
```

**Diagram sources**
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)

**Section sources**
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)

### Routes: RESTful API Organization
- Auth routes:
  - POST /api/auth/register, POST /api/auth/login, GET/PUT /api/auth/profile, PUT /api/auth/change-password, POST/PUT/DELETE /api/auth/address, GET /api/auth/verify
- Products routes:
  - GET /api/products (filtering, pagination, sorting), GET /api/products/featured, GET /api/products/bestsellers, GET /api/products/new-arrivals, GET /api/products/on-sale, GET /api/products/:id, GET /api/products/:id/similar, GET /api/products/search/advanced, GET /api/products/categories/all, GET /api/products/brands/all, GET /api/products/price-range
- Admin routes:
  - GET /api/admin/dashboard, GET/POST/PUT/DELETE /api/admin/products, POST /api/admin/products/bulk-import, POST /api/admin/products/bulk-update, GET /api/admin/orders, PUT /api/admin/orders/:id/status, GET/PUT /api/admin/users, GET/POST /api/admin/categories, GET/POST /api/admin/campaigns, GET/POST /api/admin/banners, GET /api/admin/analytics/sales, GET /api/admin/analytics/products
- Additional functional areas:
  - Analytics, marketing, integrations, seo, shipping, payments (mounted under /api/*)

```mermaid
graph LR
A["/api/auth"] --> A1["register"]
A --> A2["login"]
A --> A3["profile"]
A --> A4["change-password"]
A --> A5["address"]
P["/api/products"] --> P1["list"]
P --> P2["featured"]
P --> P3["bestsellers"]
P --> P4["new-arrivals"]
P --> P5["on-sale"]
P --> P6["detail/:id"]
P --> P7["similar/:id"]
P --> P8["search/advanced"]
P --> P9["categories/all"]
P --> P10["brands/all"]
P --> P11["price-range"]
AD["/api/admin"] --> AD1["dashboard"]
AD --> AD2["products"]
AD --> AD3["orders"]
AD --> AD4["users"]
AD --> AD5["categories"]
AD --> AD6["campaigns"]
AD --> AD7["banners"]
AD --> AD8["analytics"]
```

**Diagram sources**
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [server.js:61-72](file://server.js#L61-L72)

**Section sources**
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [server.js:61-72](file://server.js#L61-L72)

### Real-Time Features with Socket.IO
- SocketManager:
  - Socket middleware verifies JWT from handshake and attaches user
  - Rooms for support sessions, admin notifications, product stock updates, user-specific notifications
  - Events: join_support, support_message, whatsapp_order, subscribe_notifications, cart_abandoned, page_exit_intent, watch_product/unwatch_product
  - Helper functions exported globally for notifications and stock updates

```mermaid
sequenceDiagram
participant C as "Client"
participant IO as "Socket.IO Server"
participant SM as "socketManager.js"
participant U as "User Model"
C->>IO : connect with JWT token
IO->>SM : use socket middleware
SM->>U : verify token and load user
SM-->>IO : next()
IO->>SM : on connection
SM->>IO : join rooms (user/admin/notifications/product)
C->>SM : join_support(data)
SM->>IO : broadcast new_support_request
C->>SM : support_message(data)
SM->>IO : emit support_message to room
C->>SM : subscribe_notifications()
SM->>IO : join notifications room
C->>SM : watch_product(productId)
SM->>IO : join product room
```

**Diagram sources**
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [models/User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

### Utilities: Email Delivery and Image Storage
- EmailService:
  - Nodemailer transport (Gmail or custom SMTP)
  - Template loading and variable substitution
  - Methods for welcome, order confirmation, shipping, password reset, cart abandonment, newsletter, campaign, dealer credentials, and test emails
  - Bulk email sending with per-email delay
- Cloudinary integration:
  - Configurable Cloudinary storage with transformations
  - Multer wrapper for uploads with size/type filtering
  - Functions for single/multiple uploads, deletion, and URL generation
  - Local fallback storage when Cloudinary env vars are missing

```mermaid
flowchart TD
ES["EmailService"] --> TPL["Load Template"]
ES --> VAR["Replace Variables"]
ES --> TR["Create Transporter"]
ES --> SEND["sendMail()"]
CL["Cloudinary"] --> CFG["Configure"]
CL --> ST["Multer Storage"]
CL --> UP["uploadImage()"]
CL --> DEL["deleteImage()"]
CL --> UPL["uploadMultipleImages()"]
CL --> URL["generateTransformUrl()"]
```

**Diagram sources**
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

**Section sources**
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

## Dependency Analysis
- Express server depends on:
  - Helmet, CORS, rate-limit, body parsers
  - Mongoose for DB connectivity
  - Socket.IO for real-time
- Routes depend on:
  - Models for persistence
  - Middleware for auth/admin checks
  - Utilities for email and storage
- Utilities depend on:
  - External services (Nodemailer, Cloudinary)
  - Environment variables for configuration

```mermaid
graph TB
SV["server.js"] --> EX["express"]
SV --> MG["mongoose"]
SV --> HL["helmet"]
SV --> CR["cors"]
SV --> RL["express-rate-limit"]
SV --> IO["socket.io"]
RT["routes/*"] --> MD["models/*"]
RT --> MW["middleware/*"]
RT --> UT["utils/*"]
UT --> EM["nodemailer"]
UT --> CL["cloudinary"]
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:14-36](file://package.json#L14-L36)

## Performance Considerations
- Request sizing and parsing limits are set to handle larger payloads
- Rate limiting protects against abuse
- Aggregation queries in admin routes compute statistics efficiently
- Text indexes on Product enable efficient search
- Socket rooms minimize broadcast fanout
- Cloudinary transformations optimize image delivery
- Recommendations:
  - Add Redis caching for frequently accessed product lists and categories
  - Implement pagination and indexing for large datasets
  - Use connection pooling and replica sets for MongoDB
  - Enable gzip compression and CDN for static assets
  - Monitor slow queries and add appropriate indexes

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication failures:
  - Missing or invalid Authorization header
  - Expired or malformed JWT
  - Inactive user account
- Authorization failures:
  - Non-admin user attempting admin endpoints
- Database connectivity:
  - Confirm MONGODB_URI and network access
- Socket.IO:
  - Ensure JWT token passed during handshake
  - Verify rooms and event names match client expectations
- Email delivery:
  - Validate EMAIL_SERVICE and credentials
  - Check SMTP host/port and app password
- File uploads:
  - Confirm Cloudinary configuration or fallback to local storage
  - Respect file size/type constraints

**Section sources**
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/cloudinary.js:115-122](file://utils/cloudinary.js#L115-L122)

## Conclusion
The backend employs a clean separation of concerns with Express routes acting as controllers, Mongoose models encapsulating domain logic, and middleware enforcing security and authorization. The RESTful API is well-organized by functional domains, and real-time capabilities are integrated via Socket.IO. Robust utilities for email and image management, combined with security middleware and rate limiting, provide a solid foundation for an e-commerce platform. With proper monitoring, caching, and scaling strategies, the system can grow to meet production demands.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Server Initialization and Pipeline
- server.js:
  - Security middleware, rate limiting, DB connection, base and health endpoints, route mounting, Socket.IO setup, and server listen
- server-standalone.js:
  - Standalone mode with in-memory mock data and routes for products, auth, orders, admin dashboard, and demo data
- Environment configuration:
  - Centralized config example with keys for server, database, auth, email, payments, marketplace integrations, Google/Facebook, SMS, cargo, WhatsApp, storage, Redis, security, Elasticsearch, SSL
- Scripts and dependencies:
  - Development and production scripts, plus required packages

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [server-standalone.js:1-391](file://server-standalone.js#L1-L391)
- [config.example.js:1-152](file://config.example.js#L1-L152)
- [package.json:1-42](file://package.json#L1-L42)
- [README.md:86-164](file://README.md#L86-L164)