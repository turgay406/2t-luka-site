# Architecture Overview

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [package.json](file://package.json)
- [README.md](file://README.md)
- [INSTALLATION.md](file://INSTALLATION.md)
- [client/src/index.js](file://client/src/index.js)
- [client/src/App.js](file://client/src/App.js)
- [client/src/pages/Home.js](file://client/src/pages/Home.js)
- [client/src/contexts/AuthContext.js](file://client/src/contexts/AuthContext.js)
- [client/src/contexts/CartContext.js](file://client/src/contexts/CartContext.js)
- [client/src/contexts/SocketContext.js](file://client/src/contexts/SocketContext.js)
- [client/src/components/Layout/Header.js](file://client/src/components/Layout/Header.js)
- [client/src/components/Layout/Footer.js](file://client/src/components/Layout/Footer.js)
- [client/src/components/Layout/Navbar.js](file://client/src/components/Layout/Navbar.js)
- [client/src/components/LiveSupport/LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [client/src/components/Marketing/BannerShowcase.js](file://client/src/components/Marketing/BannerShowcase.js)
- [client/src/components/Marketing/CartReminderModal.js](file://client/src/components/Marketing/CartReminderModal.js)
- [client/src/components/Marketing/ExitIntentModal.js](file://client/src/components/Marketing/ExitIntentModal.js)
- [client/src/components/Notification/Notification.js](file://client/src/components/Notification/Notification.js)
- [client/src/components/WhatsApp/WhatsAppButton.js](file://client/src/components/WhatsApp/WhatsAppButton.js)
- [client/src/components/ProductCard.js](file://client/src/components/ProductCard.js)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [routes/auth.js](file://routes/auth.js)
- [routes/products.js](file://routes/products.js)
- [routes/orders.js](file://routes/orders.js)
- [routes/admin.js](file://routes/admin.js)
- [routes/analytics.js](file://routes/analytics.js)
- [routes/marketing.js](file://routes/marketing.js)
- [routes/integrations.js](file://routes/integrations.js)
- [routes/shipping.js](file://routes/shipping.js)
- [routes/payments.js](file://routes/payments.js)
- [routes/seo.js](file://routes/seo.js)
- [routes/users.js](file://routes/users.js)
- [models/User.js](file://models/User.js)
- [models/Product.js](file://models/Product.js)
- [models/Order.js](file://models/Order.js)
- [models/Category.js](file://models/Category.js)
- [models/Brand.js](file://models/Brand.js)
- [models/Banner.js](file://models/Banner.js)
- [models/Campaign.js](file://models/Campaign.js)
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
This document presents the architecture of the Ultimate E-commerce Platform, a full-stack system combining a React frontend and a Node.js/Express backend. The platform follows an MVC-like pattern:
- Models: Mongoose ODM schemas define domain entities and persistence.
- Views: React components render the user interface and consume application state via context providers.
- Controllers: Express routes encapsulate business logic and orchestrate data operations.

The system emphasizes:
- Clear separation between client and server.
- Centralized authentication and authorization middleware.
- Real-time capabilities powered by Socket.IO.
- Extensibility through modular route groups and reusable utilities.
- Integration points for payments, shipping, and marketplace APIs.

## Project Structure
The repository organizes code into distinct areas that reflect the MVC pattern and system boundaries:
- client/: React application with components, pages, and contexts.
- models/: Mongoose models for domain entities.
- routes/: Express route handlers grouped by feature area.
- middleware/: Authentication and authorization guards.
- utils/: Shared utilities for real-time communication, email, and media.

```mermaid
graph TB
subgraph "Client (React)"
CI["client/src/index.js"]
CA["client/src/App.js"]
CPages["client/src/pages/*"]
CComps["client/src/components/*"]
CContexts["client/src/contexts/*"]
end
subgraph "Server (Node.js/Express)"
SMain["server.js"]
SMW["middleware/*"]
SRoutes["routes/*"]
SModels["models/*"]
SUtils["utils/*"]
end
CI --> CA
CA --> CPages
CPages --> CComps
CPages --> CContexts
SMain --> SRoutes
SRoutes --> SModels
SMain --> SUtils
SMain --> SMW
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [client/src/index.js:1-9](file://client/src/index.js#L1-L9)
- [client/src/App.js:1-17](file://client/src/App.js#L1-L17)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:1-42](file://package.json#L1-L42)

## Core Components
- Frontend bootstrap and rendering:
  - React root renders the top-level App component.
  - App currently displays a placeholder page; pages and components are organized under client/src/pages and client/src/components.
- Backend initialization:
  - Express server configured with security middleware, CORS, rate limiting, and JSON parsing.
  - MongoDB connection established via Mongoose.
  - API routes mounted under /api with dedicated route modules.
  - Socket.IO integrated for live support, notifications, and real-time updates.

Key runtime behaviors:
- Authentication middleware validates JWT tokens and attaches user context to requests.
- Socket.IO middleware authenticates socket connections using JWT and organizes rooms by user and role.
- Email service supports templated emails for onboarding, order confirmations, shipping, password resets, and campaigns.

**Section sources**
- [client/src/index.js:1-9](file://client/src/index.js#L1-L9)
- [client/src/App.js:1-17](file://client/src/App.js#L1-L17)
- [server.js:1-91](file://server.js#L1-L91)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)

## Architecture Overview
The system architecture separates concerns across client and server while enabling real-time interactions and robust data flows.

```mermaid
graph TB
subgraph "Client (React)"
AProv["AuthContext Provider"]
SProv["SocketContext Provider"]
Ctxs["Other Contexts"]
Pages["Pages (e.g., Home)"]
Comps["Components (Header, Footer, ProductCard)"]
end
subgraph "Server (Node.js/Express)"
App["Express App"]
MWAuth["auth.js"]
Routes["Routes (/api/*)"]
Models["Mongoose Models"]
Utils["Utilities (socketManager, emailService)"]
end
subgraph "External Services"
Stripe["Stripe (Payments)"]
Cloud["Cloudinary (Media)"]
Email["SMTP/Gmail (Email)"]
Ship["Shipping Providers"]
MP["Marketplace APIs"]
end
AProv --> Pages
SProv --> Pages
Pages --> Comps
Comps --> App
App --> MWAuth
App --> Routes
Routes --> Models
Routes --> Utils
Utils --> Email
Routes --> Stripe
Routes --> Ship
Routes --> MP
Utils --> Cloud
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/products.js:1-275](file://routes/products.js#L1-L275)
- [routes/orders.js:1-356](file://routes/orders.js#L1-L356)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js](file://utils/cloudinary.js)

## Detailed Component Analysis

### Full-Stack MVC Pattern
- Model layer (MongoDB/Mongoose):
  - Entities: User, Product, Order, Category, Brand, Banner, Campaign.
  - Relationships: References between Product and Category/Brand; Order references User and Product; User has embedded addresses and preferences.
  - Indexing and virtuals: Text indexes on Product for search; slug generation for SEO-friendly URLs.
- View layer (React):
  - Pages (e.g., Home) compose components and consume context providers for auth, cart, and sockets.
  - Components (Header, Footer, Navbar, ProductCard) encapsulate UI and presentational logic.
- Controller layer (Express routes):
  - Feature-specific route modules handle CRUD and business logic (authentication, product catalog, orders, admin, integrations).
  - Middleware enforces authentication and authorization.

```mermaid
classDiagram
class User {
+string email
+string password
+string firstName
+string lastName
+string role
+address[] addresses
+preferences
+points
+totalSpent
}
class Product {
+string name
+number price
+number? salePrice
+number stock
+string sku
+string[] tags
+boolean isActive
+number rating
+marketplace
}
class Order {
+string orderNumber
+number total
+enum status
+shippingAddress
+billingAddress
+paymentMethod
}
class Category {
+string name
+string slug
}
class Brand {
+string name
+string slug
}
Product --> Category : "references"
Product --> Brand : "references"
Order --> User : "references"
Order --> Product : "references"
```

**Diagram sources**
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Category.js](file://models/Category.js)
- [models/Brand.js](file://models/Brand.js)

**Section sources**
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)

### Authentication Flow (JWT)
The authentication flow spans the client and server, ensuring secure access to protected resources.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant AuthPage as "Auth Page (React)"
participant API as "Express Route (/api/auth)"
participant MW as "Auth Middleware"
participant DB as "MongoDB (User)"
Browser->>AuthPage : Submit login form
AuthPage->>API : POST /api/auth/login
API->>DB : Find user by email
DB-->>API : User document
API->>API : Compare passwords
API->>API : Create JWT token
API-->>AuthPage : {token, user}
AuthPage->>AuthPage : Store token in context/localStorage
AuthPage->>API : GET /api/auth/verify (with Authorization header)
API->>MW : Verify JWT
MW->>DB : Load user (without password)
DB-->>MW : User
MW-->>API : Attach user to request
API-->>AuthPage : {valid : true, user}
```

**Diagram sources**
- [routes/auth.js:54-102](file://routes/auth.js#L54-L102)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [models/User.js:52-60](file://models/User.js#L52-L60)
- [client/src/contexts/AuthContext.js:102-124](file://client/src/contexts/AuthContext.js#L102-L124)

**Section sources**
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

### Real-Time Communication (Socket.IO)
Socket.IO enables live support, notifications, marketing prompts, and stock updates.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Socket as "Socket.IO Server"
participant Helper as "socketManager Helpers"
Client->>Socket : Connect with optional JWT token
Socket->>Socket : Authenticate via JWT (middleware)
Socket-->>Client : Connected (user context if authenticated)
Client->>Socket : Join rooms (user_*, admin_room, notifications_*)
Client->>Socket : Emit events (join_support, cart_abandoned, watch_product)
Socket->>Helper : Call helpers (sendNotificationToUser, sendAdminNotification, updateProductStock)
Helper-->>Socket : Broadcast to rooms
Socket-->>Client : Receive events (support_message, stock_update, cart_reminder, exit_offer)
```

**Diagram sources**
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [server.js:74-86](file://server.js#L74-L86)

**Section sources**
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [server.js:74-86](file://server.js#L74-L86)

### Component Hierarchy and Routing
The React application initializes at the root and navigates through pages and components. Context providers centralize state and enable cross-component communication.

```mermaid
graph TB
Root["client/src/index.js<br/>ReactDOM.render(App)"]
AppC["client/src/App.js"]
Header["client/src/components/Layout/Header.js"]
Footer["client/src/components/Layout/Footer.js"]
Navbar["client/src/components/Layout/Navbar.js"]
Home["client/src/pages/Home.js"]
ProductCard["client/src/components/ProductCard.js"]
AuthCtx["client/src/contexts/AuthContext.js"]
CartCtx["client/src/contexts/CartContext.js"]
SocketCtx["client/src/contexts/SocketContext.js"]
Root --> AppC
AppC --> Header
AppC --> Footer
AppC --> Navbar
AppC --> Home
Home --> ProductCard
Home --> AuthCtx
Home --> CartCtx
Home --> SocketCtx
```

**Diagram sources**
- [client/src/index.js:1-9](file://client/src/index.js#L1-L9)
- [client/src/App.js:1-17](file://client/src/App.js#L1-L17)
- [client/src/pages/Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

**Section sources**
- [client/src/index.js:1-9](file://client/src/index.js#L1-L9)
- [client/src/App.js:1-17](file://client/src/App.js#L1-L17)
- [client/src/pages/Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

### Data Flow: Orders Processing
The order creation flow demonstrates request handling, validation, stock updates, and real-time notifications.

```mermaid
flowchart TD
Start(["Client submits order"]) --> Validate["Validate items and stock"]
Validate --> Pricing["Compute pricing (dealer discounts, tax, shipping)"]
Pricing --> CreateOrder["Persist Order"]
CreateOrder --> UpdateStock["Decrement product stock and update sold counts"]
UpdateStock --> UpdateUser["Update user totalSpent"]
UpdateUser --> Notify["Send admin notification via Socket helpers"]
Notify --> Done(["Order created"])
```

**Diagram sources**
- [routes/orders.js:57-165](file://routes/orders.js#L57-L165)
- [utils/socketManager.js:122-144](file://utils/socketManager.js#L122-L144)

**Section sources**
- [routes/orders.js:1-356](file://routes/orders.js#L1-L356)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

### Integration Points
- Payments: Stripe SDK included for payment processing integrations.
- Media: Cloudinary utility for image/media storage.
- Email: Nodemailer-based EmailService supporting multiple templates and bulk sends.
- Shipping: Shipping route module indicates integration surface for logistics providers.
- Marketplace: Product model includes marketplace fields for Trendyol, N11, and HepsiBurada.

**Section sources**
- [package.json:14-36](file://package.json#L14-L36)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js](file://utils/cloudinary.js)
- [routes/shipping.js](file://routes/shipping.js)
- [routes/payments.js](file://routes/payments.js)
- [models/Product.js:41-57](file://models/Product.js#L41-L57)

## Dependency Analysis
The backend depends on Express, Mongoose, and middleware for security and rate limiting. The client consumes Axios for HTTP requests and integrates with context providers for state.

```mermaid
graph LR
Pkg["package.json"]
Express["express"]
Mongoose["mongoose"]
JWT["jsonwebtoken"]
Helmet["helmet"]
CORS["cors"]
Limiter["express-rate-limit"]
SocketIO["socket.io"]
Stripe["stripe"]
Cloudinary["cloudinary"]
Nodemailer["nodemailer"]
Pkg --> Express
Pkg --> Mongoose
Pkg --> JWT
Pkg --> Helmet
Pkg --> CORS
Pkg --> Limiter
Pkg --> SocketIO
Pkg --> Stripe
Pkg --> Cloudinary
Pkg --> Nodemailer
```

**Diagram sources**
- [package.json:14-36](file://package.json#L14-L36)

**Section sources**
- [package.json:1-42](file://package.json#L1-L42)

## Performance Considerations
- Request sizing: Express JSON and URL-encoded parsers configured with larger limits suitable for media-heavy content.
- Rate limiting: Global rate limiter applied to protect endpoints from abuse.
- Database queries: Populate and pagination patterns used in product listings; consider indexing and aggregation pipeline optimizations for advanced search.
- Real-time scaling: Socket.IO rooms and helpers enable targeted notifications; consider clustering and Redis for horizontal scaling.
- Client-side caching: Integrate React Query or SWR for efficient data fetching and caching in the frontend.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication failures:
  - Verify Authorization header presence and validity.
  - Confirm JWT secret configuration and user active status.
- Socket.IO connection issues:
  - Ensure token is passed during handshake and rooms are joined after authentication.
- Email delivery problems:
  - Validate SMTP/Gmail credentials and template availability.
- Order creation errors:
  - Check product existence, stock availability, and user permissions.

**Section sources**
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [routes/orders.js:57-165](file://routes/orders.js#L57-L165)

## Conclusion
The Ultimate E-commerce Platform employs a clean separation between React and Node.js/Express, implementing an MVC-like structure with Mongoose models, React components as views, and Express routes as controllers. Authentication and authorization are enforced centrally, while Socket.IO powers real-time experiences. The modular design of routes, models, middleware, and utilities supports scalability and maintainability. Integration points for payments, shipping, and marketplace APIs are evident and ready for extension.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices
- Installation and setup instructions are documented in INSTALLATION.md and README.md.
- Environment variables and secrets should be configured per deployment requirements.

**Section sources**
- [INSTALLATION.md](file://INSTALLATION.md)
- [README.md](file://README.md)