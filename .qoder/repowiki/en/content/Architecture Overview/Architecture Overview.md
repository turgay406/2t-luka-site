# Architecture Overview

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [package.json](file://package.json)
- [config.example.js](file://config.example.js)
- [README.md](file://README.md)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [utils/socketManager.js](file://utils/socketManager.js)
- [models/User.js](file://models/User.js)
- [routes/auth.js](file://routes/auth.js)
- [client/src/App.js](file://client/src/App.js)
- [client/src/contexts/AuthContext.js](file://client/src/contexts/AuthContext.js)
- [client/src/contexts/CartContext.js](file://client/src/contexts/CartContext.js)
- [client/src/contexts/SocketContext.js](file://client/src/contexts/SocketContext.js)
- [client/src/pages/Home.js](file://client/src/pages/Home.js)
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
This document presents the architecture of a modern e-commerce platform built with a React frontend, Express backend, MongoDB database, and Socket.IO for real-time features. It explains how components interact, how data flows between frontend and backend, and how cross-cutting concerns such as authentication, real-time updates, and data persistence are integrated. The backend follows an MVC-like separation of concerns via routes, middleware, models, and utilities. The frontend uses React Context providers to manage authentication, shopping cart, and real-time connections.

## Project Structure
The repository is organized into a backend server, shared configuration, middleware, models, routes, utilities, and a React client. The backend initializes Express, applies security and rate-limiting middleware, connects to MongoDB, mounts API routes, and sets up Socket.IO for real-time features. The client is a React application bootstrapped with Vite, using Material-UI for UI components and React Context for state management.

```mermaid
graph TB
subgraph "Backend"
A["Express Server<br/>server.js"]
B["Routes<br/>routes/*"]
C["Middleware<br/>middleware/*"]
D["Models (Mongoose)<br/>models/*"]
E["Utilities<br/>utils/*"]
F["Config<br/>config.example.js"]
end
subgraph "Frontend"
X["React App<br/>client/src/App.js"]
Y["Context Providers<br/>client/src/contexts/*"]
Z["Pages & Components<br/>client/src/pages/*"]
end
subgraph "External Services"
DB["MongoDB"]
IO["Socket.IO Server"]
PAY["Payment Providers"]
MSG["Email/SMS"]
end
X --> |"HTTP API"| A
A --> B
A --> C
A --> D
A --> E
A --> DB
A --> IO
A --> PAY
A --> MSG
Y --> X
Z --> X
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [config.example.js:1-152](file://config.example.js#L1-L152)
- [client/src/App.js:1-17](file://client/src/App.js#L1-L17)

**Section sources**
- [README.md:166-200](file://README.md#L166-L200)
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:1-42](file://package.json#L1-L42)

## Core Components
- Express server: Initializes middleware, routes, health checks, and Socket.IO integration.
- Authentication middleware: Validates JWT tokens and attaches user to requests.
- Admin middleware: Enforces admin-only access.
- Socket manager: Implements Socket.IO authentication, rooms, and real-time events.
- User model: Defines user schema, hashing, and helpers.
- Auth routes: Registration, login, profile, password change, and address management.
- Frontend contexts: AuthContext, CartContext, SocketContext encapsulate state and API interactions.
- Home page: Demonstrates integration of cart and socket features.

**Section sources**
- [server.js:10-91](file://server.js#L10-L91)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [client/src/contexts/CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [client/src/contexts/SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [client/src/pages/Home.js:1-135](file://client/src/pages/Home.js#L1-L135)

## Architecture Overview
The system follows a layered architecture:
- Presentation Layer: React SPA with pages and components.
- Application Layer: Express routes and middleware.
- Domain Layer: Mongoose models and business logic.
- Infrastructure Layer: MongoDB, Socket.IO, payment/email integrations, and external APIs.

```mermaid
graph TB
subgraph "Clients"
U["Customer"]
A["Admin"]
end
subgraph "Frontend"
RP["React Pages<br/>client/src/pages/*"]
RC["React Components<br/>client/src/components/*"]
CTX["Context Providers<br/>Auth/Cart/Socket"]
end
subgraph "Backend"
EX["Express App"]
RT["Routes"]
MW["Middleware"]
MD["Models"]
UT["Utils"]
end
subgraph "Infrastructure"
DB["MongoDB"]
WS["Socket.IO"]
PM["Payments"]
EM["Email/SMS"]
end
U --> RP
A --> RP
RP --> CTX
CTX --> EX
EX --> RT
EX --> MW
EX --> MD
EX --> UT
EX --> DB
EX --> WS
EX --> PM
EX --> EM
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [client/src/contexts/CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [client/src/contexts/SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

## Detailed Component Analysis

### Authentication Flow (JWT-based)
The authentication flow uses JWT tokens passed via Authorization header. The backend verifies tokens and attaches user data to requests. The frontend stores tokens in localStorage and injects Authorization headers automatically.

```mermaid
sequenceDiagram
participant C as "Client (React)"
participant A as "Auth Route (/api/auth)"
participant M as "Auth Middleware"
participant DB as "MongoDB"
C->>A : POST /api/auth/register
A->>DB : Save hashed password
DB-->>A : User saved
A-->>C : {token, user}
C->>A : POST /api/auth/login
A->>DB : Find user by email
DB-->>A : User record
A->>A : Compare password
A-->>C : {token, user}
C->>A : GET /api/auth/profile (with Bearer token)
A->>M : Verify JWT
M->>DB : Find user by ID
DB-->>M : User without password
M-->>A : Attach user to req
A-->>C : User profile
```

**Diagram sources**
- [routes/auth.js:8-129](file://routes/auth.js#L8-L129)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [models/User.js:52-60](file://models/User.js#L52-L60)

**Section sources**
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [client/src/contexts/AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)

### Admin Access Control
Admin-only endpoints are protected by a dedicated middleware that checks the user’s role after successful JWT verification.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> HasToken{"Has Bearer token?"}
HasToken --> |No| Deny401["401 Unauthorized"]
HasToken --> |Yes| Verify["Verify JWT"]
Verify --> ValidUser{"User exists and active?"}
ValidUser --> |No| Deny401
ValidUser --> |Yes| CheckRole{"Role == admin?"}
CheckRole --> |No| Deny403["403 Forbidden"]
CheckRole --> |Yes| Allow["Proceed to route handler"]
```

**Diagram sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

**Section sources**
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### Real-Time Communication with Socket.IO
Socket.IO enables live support, notifications, stock updates, exit-intent offers, and cart abandonment reminders. The server authenticates sockets via JWT and organizes users into rooms (user-specific, admin, support).

```mermaid
sequenceDiagram
participant FE as "Frontend (SocketContext)"
participant SO as "Socket.IO Client"
participant SE as "Socket Manager (server)"
participant AD as "Admin Room"
participant US as "User Room"
FE->>SO : Connect with auth token
SO->>SE : Handshake with token
SE->>SE : Verify JWT and attach user
SE-->>SO : Connected
FE->>SO : emit("join_support", {userId})
SO->>SE : join support room
SE->>AD : emit("new_support_request", ...)
FE->>SO : emit("support_message", {msg})
SO->>SE : forward message
SE-->>US : broadcast to support room
FE->>SO : emit("cart_abandoned", cart)
SO->>SE : schedule reminder
SE-->>FE : emit("cart_reminder", ...)
FE->>SO : emit("page_exit_intent")
SO->>SE : emit event
SE-->>FE : emit("exit_offer", ...)
```

**Diagram sources**
- [utils/socketManager.js:4-120](file://utils/socketManager.js#L4-L120)
- [client/src/contexts/SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)

**Section sources**
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [client/src/contexts/SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

### Shopping Cart Management (Client-Side)
The cart context manages items, totals, coupons, and persistence in localStorage. It integrates with Socket.IO to report cart abandonment and supports dealer pricing logic.

```mermaid
flowchart TD
Start(["User adds item"]) --> StockCheck["Check product stock"]
StockCheck --> Enough{"Enough stock?"}
Enough --> |No| Error["Return error: insufficient stock"]
Enough --> |Yes| DealerPrice{"Is user dealer?"}
DealerPrice --> |Yes| ApplyDealer["Apply dealer price/discount"]
DealerPrice --> |No| UsePublic["Use public price"]
ApplyDealer --> AddItem["Add to cart state"]
UsePublic --> AddItem
AddItem --> Persist["Persist to localStorage"]
Persist --> Recalc["Recalculate totals (subtotal, tax, shipping, discount)"]
Recalc --> Ready["Cart ready for checkout"]
```

**Diagram sources**
- [client/src/contexts/CartContext.js:151-192](file://client/src/contexts/CartContext.js#L151-L192)
- [client/src/contexts/CartContext.js:294-310](file://client/src/contexts/CartContext.js#L294-L310)

**Section sources**
- [client/src/contexts/CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)

### Data Persistence Model (User)
The User model defines fields, embedded addresses, optional dealer info, preferences, and lifecycle fields. Pre-save hooks hash passwords, and a helper compares passwords.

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
+DealerInfo dealerInfo
+Preferences preferences
+number points
+number totalSpent
+date lastLogin
+boolean isActive
+boolean emailVerified
+boolean phoneVerified
+date createdAt
+comparePassword(password) bool
}
class Address {
+string title
+string firstName
+string lastName
+string company
+string address
+string city
+string district
+string postalCode
+string country
+string phone
+boolean isDefault
}
class DealerInfo {
+string companyName
+string taxNumber
+string taxOffice
+number discountRate
+SpecialPrice[] specialPrices
}
class SpecialPrice {
+Product product
+number price
}
class Preferences {
+string language
+string currency
+Notifications notifications
}
class Notifications {
+boolean email
+boolean sms
+boolean push
}
User --> Address : "contains"
User --> DealerInfo : "optional"
DealerInfo --> SpecialPrice : "contains"
User --> Preferences : "has"
Preferences --> Notifications : "has"
```

**Diagram sources**
- [models/User.js:4-50](file://models/User.js#L4-L50)

**Section sources**
- [models/User.js:1-62](file://models/User.js#L1-L62)

### Frontend Integration Examples
- Home page integrates cart and socket contexts to render banners, categories, and featured products, and to add items to cart.
- Context providers centralize HTTP client configuration, authentication state, cart state, and Socket.IO connection.

**Section sources**
- [client/src/pages/Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [client/src/contexts/CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [client/src/contexts/SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

## Dependency Analysis
- Backend dependencies include Express, Helmet, CORS, rate limiting, Mongoose, Socket.IO, JWT, Bcrypt, Nodemailer, Multer, and payment libraries.
- Frontend depends on Axios, Socket.IO client, Material-UI, React Router, and UI libraries.

```mermaid
graph LR
subgraph "Backend"
EX["express"]
HM["helmet"]
CR["cors"]
RL["express-rate-limit"]
MG["mongoose"]
JO["jsonwebtoken"]
BC["bcryptjs"]
IO["socket.io"]
AX["axios"]
NL["nodemailer"]
MU["multer"]
ST["stripe"]
end
subgraph "Frontend"
AXF["axios"]
IOC["socket.io-client"]
MUI["@mui/material"]
RR["react-router-dom"]
RM["react"]
end
EX --> MG
EX --> IO
EX --> JO
EX --> BC
EX --> NL
EX --> MU
EX --> ST
RM --> AXF
RM --> IOC
RM --> MUI
RM --> RR
```

**Diagram sources**
- [package.json:14-36](file://package.json#L14-L36)
- [client/src/contexts/AuthContext.js:1-5](file://client/src/contexts/AuthContext.js#L1-L5)
- [client/src/contexts/SocketContext.js:1-5](file://client/src/contexts/SocketContext.js#L1-L5)

**Section sources**
- [package.json:1-42](file://package.json#L1-L42)

## Performance Considerations
- Rate limiting: Protects against abuse at the HTTP level.
- Payload limits: JSON and URL-encoded bodies are configured with higher limits suitable for media-heavy e-commerce.
- Caching: Consider adding in-memory caching (e.g., Redis) for frequently accessed product/category data.
- Database indexing: Ensure compound indexes on user email, product category, and order lookup fields.
- CDN: Serve static assets and media via CDN; integrate Cloudinary for optimized image delivery.
- Horizontal scaling: Run multiple backend instances behind a load balancer; persist sessions/state externally if needed.
- Real-time scaling: Use a dedicated Socket.IO cluster or external broker for pub/sub.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication failures: Verify JWT_SECRET, token presence, and user activity status.
- Socket.IO connection issues: Confirm handshake auth, CORS configuration, and server port exposure.
- MongoDB connectivity: Validate MONGODB_URI and network/firewall rules.
- Environment variables: Use config.example.js as a template and populate .env for development.

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [utils/socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [server.js:24-27](file://server.js#L24-L27)
- [config.example.js:1-152](file://config.example.js#L1-L152)

## Conclusion
The platform employs a clean separation of concerns with Express routes and middleware, Mongoose models, and React Context providers. Security is enforced via JWT and middleware, while Socket.IO delivers real-time capabilities for support, notifications, and dynamic updates. The architecture supports extensibility for payments, shipping, and marketplace integrations, and can be scaled horizontally with proper infrastructure choices.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### System Context Diagrams
- Users and Admins interact with the frontend, which communicates with backend routes and Socket.IO. Backend persists data in MongoDB and integrates with external services for payments, email/SMS, and third-party APIs.

```mermaid
graph TB
CU["Customer User"]
AU["Admin User"]
FE["Frontend (React SPA)"]
BE["Backend (Express)"]
DB["MongoDB"]
SI["Socket.IO"]
PY["Payment Providers"]
EM["Email/SMS"]
CU --> FE
AU --> FE
FE --> BE
BE --> DB
BE --> SI
BE --> PY
BE --> EM
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

### Infrastructure Requirements
- Backend: Node.js runtime, MongoDB, Redis (recommended), SSL/TLS termination, reverse proxy.
- Frontend: Static hosting or SSR/SSG with CDN.
- Networking: Open ports for HTTP/HTTPS, WebSocket upgrade, and database access.

**Section sources**
- [README.md:88-92](file://README.md#L88-L92)
- [README.md:292-310](file://README.md#L292-L310)