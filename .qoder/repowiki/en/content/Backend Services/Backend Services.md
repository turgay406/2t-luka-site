# Backend Services

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [server-standalone.js](file://server-standalone.js)
- [auth.js](file://middleware/auth.js)
- [adminAuth.js](file://middleware/adminAuth.js)
- [auth.js](file://routes/auth.js)
- [admin.js](file://routes/admin.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [socketManager.js](file://utils/socketManager.js)
- [package.json](file://package.json)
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
This document explains the backend services built with Express.js, focusing on the server architecture, middleware implementation, route organization, authentication and authorization, request validation, error handling, security, and performance. It also outlines integration patterns with the frontend application and provides practical usage examples.

## Project Structure
The backend is organized around a modular Express server with:
- A central server entry that sets up middleware, security, and routes
- Modular route groups under routes/
- Shared middleware for authentication and admin authorization
- Domain models under models/
- Real-time capabilities via Socket.IO under utils/

```mermaid
graph TB
subgraph "Server"
S["Express App<br/>server.js"]
SR["Routes Mounted<br/>/api/*"]
end
subgraph "Middleware"
MA["auth.js<br/>JWT verification"]
MAA["adminAuth.js<br/>role check"]
end
subgraph "Route Modules"
RA["/api/auth<br/>auth.js"]
RP["/api/products<br/>products.js"]
RO["/api/orders<br/>orders.js"]
RAD["/api/admin<br/>admin.js"]
end
subgraph "Models"
MU["User.js"]
MP["Product.js"]
end
subgraph "Realtime"
SM["socketManager.js"]
end
S --> SR
SR --> RA
SR --> RP
SR --> RO
SR --> RAD
RA --> MA
RAD --> MA
RAD --> MAA
RA --> MU
RP --> MP
RO --> MP
RAD --> MU
RAD --> MP
S --> SM
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:14-36](file://package.json#L14-L36)

## Core Components
- Express server bootstrap with Helmet, CORS, body parsing, and rate limiting
- Centralized route mounting for modular API groups
- Authentication middleware validating JWT and user state
- Admin authorization middleware enforcing role checks
- Socket.IO integration for live support, notifications, and product stock updates
- MongoDB connectivity and model schemas for domain entities

Key implementation references:
- Server initialization and middleware stack: [server.js:10-21](file://server.js#L10-L21)
- Route mounting: [server.js:61-72](file://server.js#L61-L72)
- Authentication middleware: [auth.js:1-30](file://middleware/auth.js#L1-L30)
- Admin authorization middleware: [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- Socket.IO setup and middleware: [server.js:74-86](file://server.js#L74-L86), [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

**Section sources**
- [server.js:10-21](file://server.js#L10-L21)
- [server.js:61-72](file://server.js#L61-L72)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

## Architecture Overview
The backend follows a layered architecture:
- Transport Layer: Express app with security and rate limiting
- Routing Layer: Modular route handlers grouped by domain
- Domain Layer: Business logic per route module
- Persistence Layer: Mongoose models and MongoDB
- Realtime Layer: Socket.IO for live features

```mermaid
graph TB
C["Client (Frontend)"]
E["Express App"]
MW["Security & Rate Limiting"]
RT["Route Handlers"]
DM["Domain Logic"]
DB["MongoDB"]
MO["Models"]
SO["Socket.IO"]
C --> E
E --> MW
E --> RT
RT --> DM
DM --> MO
MO --> DB
E --> SO
```

**Diagram sources**
- [server.js:10-21](file://server.js#L10-L21)
- [server.js:61-72](file://server.js#L61-L72)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)

## Detailed Component Analysis

### Authentication and Authorization
- JWT-based authentication middleware verifies tokens and attaches user context
- Admin-only authorization middleware enforces role checks
- Route protection: routes requiring authentication apply the auth middleware; admin-only routes additionally apply adminAuth

```mermaid
sequenceDiagram
participant Client as "Client"
participant AuthMW as "auth.js"
participant AdminMW as "adminAuth.js"
participant Route as "Route Handler"
Client->>AuthMW : "Request with Authorization : Bearer <token>"
AuthMW->>AuthMW : "Verify JWT and load user"
AuthMW-->>Route : "Attach req.user and continue"
Route->>AdminMW : "If admin-only route"
AdminMW->>AdminMW : "Check role === 'admin'"
AdminMW-->>Route : "Allow or deny"
Route-->>Client : "Response"
```

**Diagram sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:105-129](file://routes/auth.js#L105-L129)
- [admin.js:15-17](file://routes/admin.js#L15-L17)

**Section sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:105-129](file://routes/auth.js#L105-L129)
- [admin.js:15-17](file://routes/admin.js#L15-L17)

### Route Organization and Patterns
- Modular routes mounted under /api/* for clean separation of concerns
- Typical patterns:
  - GET lists with filtering, sorting, pagination
  - GET single resource with population
  - POST creation with validation and cascading updates
  - PUT/PATCH updates with partial data
  - DELETE removal with cascade logic

Representative route modules:
- Authentication: registration, login, profile, password change, addresses, token verification
- Products: listings, featured, bestsellers, on-sale, detail, similar, advanced search, categories/brands, price range
- Orders: user orders, single order, creation with stock checks and pricing, cancellation, tracking, invoice, reorder
- Admin: dashboard stats, product CRUD and bulk operations, orders listing and status update, user management, categories, campaigns, banners, analytics

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [admin.js:1-391](file://routes/admin.js#L1-L391)

### Request Validation and Error Handling
- Validation patterns:
  - Route-level extraction and validation of query/body parameters
  - Existence checks and controlled error responses
  - Population of related documents for richer responses
- Error handling:
  - Centralized error middleware returning structured 500 responses
  - Controlled 4xx responses with descriptive messages in routes
  - Graceful handling of missing resources and permission errors

Example patterns:
- Parameter extraction and filtering: [products.js:8-66](file://routes/products.js#L8-L66)
- Stock and pricing calculations: [orders.js:58-165](file://routes/orders.js#L58-L165)
- Centralized error handler: [server.js:88](file://server.js#L88)

**Section sources**
- [products.js:8-66](file://routes/products.js#L8-L66)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [server.js:88](file://server.js#L88)

### Security Implementations
- Helmet for secure headers
- CORS enabled
- Rate limiting via express-rate-limit
- JWT-based sessionless authentication
- Admin-only routes protected by role middleware
- Socket.IO middleware validates JWT for authenticated rooms

Security references:
- Security middleware: [server.js:10-21](file://server.js#L10-L21)
- Socket.IO auth middleware: [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)

**Section sources**
- [server.js:10-21](file://server.js#L10-L21)
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)

### Real-Time Features and Integration
- Socket.IO server initialized alongside Express
- Socket middleware validates JWT and joins user/admin rooms
- Supported events: live support, WhatsApp orders, notifications, cart reminders, exit intent offers, product stock updates
- Global helpers exposed for emitting admin notifications and stock updates

Integration references:
- Socket.IO setup: [server.js:74-86](file://server.js#L74-L86)
- Socket middleware and rooms: [socketManager.js:4-31](file://utils/socketManager.js#L4-L31)
- Event handlers: [socketManager.js:33-116](file://utils/socketManager.js#L33-L116)
- Global helpers export: [socketManager.js:140-144](file://utils/socketManager.js#L140-L144)

**Section sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:4-31](file://utils/socketManager.js#L4-L31)
- [socketManager.js:33-116](file://utils/socketManager.js#L33-L116)
- [socketManager.js:140-144](file://utils/socketManager.js#L140-L144)

### Standalone Mode (Mock Implementation)
The standalone server demonstrates a no-MongoDB mode with in-memory data and simplified routes for quick testing and demos. It includes:
- Mock product, order, and user datasets
- Simplified auth endpoints returning mock tokens
- Demo endpoints for quick validation

References:
- Standalone server: [server-standalone.js:1-391](file://server-standalone.js#L1-L391)
- Mock products listing: [server-standalone.js:147-205](file://server-standalone.js#L147-L205)
- Mock auth endpoints: [server-standalone.js:216-277](file://server-standalone.js#L216-L277)
- Mock admin dashboard: [server-standalone.js:310-332](file://server-standalone.js#L310-L332)

**Section sources**
- [server-standalone.js:147-205](file://server-standalone.js#L147-L205)
- [server-standalone.js:216-277](file://server-standalone.js#L216-L277)
- [server-standalone.js:310-332](file://server-standalone.js#L310-L332)

## Dependency Analysis
External dependencies relevant to backend services:
- Express, Helmet, CORS, rate limiting, JWT, Mongoose, Multer, Cloudinary, Socket.IO, Joi, Nodemailer, Stripe, PDF generation, XML parsing

```mermaid
graph TB
P["package.json"]
E["express"]
H["helmet"]
C["cors"]
RL["express-rate-limit"]
J["jsonwebtoken"]
M["mongoose"]
MU["multer"]
CL["cloudinary"]
IO["socket.io"]
JOI["joi"]
NL["nodemailer"]
ST["stripe"]
PD["pdf-lib"]
SH["sharp"]
XM["xml2js"]
P --> E
P --> H
P --> C
P --> RL
P --> J
P --> M
P --> MU
P --> CL
P --> IO
P --> JOI
P --> NL
P --> ST
P --> PD
P --> SH
P --> XM
```

**Diagram sources**
- [package.json:14-36](file://package.json#L14-L36)

**Section sources**
- [package.json:14-36](file://package.json#L14-L36)

## Performance Considerations
- Use pagination and filtering in routes to avoid large payloads
- Populate only required fields to reduce round trips
- Apply rate limiting to protect endpoints from abuse
- Offload image processing and transformations with sharp/cloudinary
- Use indexes on frequently queried fields (e.g., text search on products)
- Minimize nested queries; batch operations where possible
- Cache static assets and leverage CDN for media

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures:
  - Ensure Authorization header includes Bearer token
  - Verify JWT secret matches server configuration
  - Confirm user isActive flag is true
- Admin access denied:
  - Confirm user role is admin
  - Ensure admin middleware is applied after auth middleware
- Resource not found:
  - Validate IDs and ensure documents exist
  - Check isActive flags for products
- Order creation errors:
  - Verify product stock availability
  - Confirm pricing and tax calculations align with business rules
- Socket.IO connection issues:
  - Ensure JWT token passed in handshake auth
  - Confirm rooms joined and helpers available globally

**Section sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

## Conclusion
The backend employs a modular, secure, and scalable Express architecture with clear separation of concerns. Authentication and admin authorization are enforced consistently across routes. Real-time features enhance user engagement. The design supports both production (MongoDB-backed) and development (standalone in-memory) modes, enabling rapid iteration and testing.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Usage Examples and Integration Patterns
- Authentication
  - Login: POST /api/auth/login with email and password
  - Register: POST /api/auth/register with user details
  - Profile: GET /api/auth/profile (requires auth)
  - Change Password: PUT /api/auth/change-password (requires auth)
- Products
  - List: GET /api/products with filters and pagination
  - Featured: GET /api/products/featured
  - Detail: GET /api/products/:id
  - Advanced Search: GET /api/products/search/advanced?q=...
- Orders
  - My Orders: GET /api/orders (requires auth)
  - Create Order: POST /api/orders (requires auth)
  - Cancel Order: PUT /api/orders/:id/cancel (requires auth)
  - Tracking: GET /api/orders/:id/tracking (requires auth)
  - Invoice: GET /api/orders/:id/invoice (requires auth)
  - Reorder: POST /api/orders/:id/reorder (requires auth)
- Admin
  - Dashboard: GET /api/admin/dashboard (admin-only)
  - Products: GET/POST/PUT/DELETE /api/admin/products
  - Orders: GET/PUT /api/admin/orders/:id/status
  - Users: GET/PUT /api/admin/users/:id
  - Analytics: GET /api/admin/analytics/sales, /api/admin/analytics/products

Integration tips:
- Frontend stores JWT in secure storage and attaches Authorization header for protected routes
- Socket.IO connects with JWT token for authenticated rooms
- Use environment variables for JWT secret and database URI
- Prefer HTTPS and restrict CORS origins in production

**Section sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [server.js:10-21](file://server.js#L10-L21)
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)