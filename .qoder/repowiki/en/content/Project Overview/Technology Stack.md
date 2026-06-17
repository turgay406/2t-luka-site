# Technology Stack

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [client/package.json](file://client/package.json)
- [server.js](file://server.js)
- [config.example.js](file://config.example.js)
- [utils/emailService.js](file://utils/emailService.js)
- [utils/socketManager.js](file://utils/socketManager.js)
- [utils/cloudinary.js](file://utils/cloudinary.js)
- [models/User.js](file://models/User.js)
- [routes/auth.js](file://routes/auth.js)
- [middleware/auth.js](file://middleware/auth.js)
- [client/src/App.js](file://client/src/App.js)
- [client/src/contexts/AuthContext.js](file://client/src/contexts/AuthContext.js)
- [client/src/contexts/CartContext.js](file://client/src/contexts/CartContext.js)
- [client/src/contexts/SocketContext.js](file://client/src/contexts/SocketContext.js)
- [client/src/pages/Home.js](file://client/src/pages/Home.js)
- [README.md](file://README.md)
- [INSTALLATION.md](file://INSTALLATION.md)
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
This document provides a comprehensive technology stack overview for the Ultimate E-commerce Platform. It covers both backend and frontend technologies, explains version requirements, and details integration patterns between frontend and backend components. The platform emphasizes scalability, real-time capabilities, robust authentication, and a modern React-based user interface with Material-UI.

## Project Structure
The project follows a split monorepo structure:
- Backend: Node.js + Express.js server with MongoDB via Mongoose, Socket.IO for real-time features, JWT for authentication, Bcrypt for password hashing, Multer/Nodemailer for file uploads and email services.
- Frontend: React 18 with Material-UI, React Router for navigation, Axios for HTTP requests, Socket.IO Client for real-time communication, React Query for data fetching, and UI libraries such as Framer Motion, Swiper, and Recharts.

```mermaid
graph TB
subgraph "Backend"
S["server.js"]
R_AUTH["routes/auth.js"]
M_AUTH["middleware/auth.js"]
U_EMAIL["utils/emailService.js"]
U_SOCKET["utils/socketManager.js"]
U_CLOUD["utils/cloudinary.js"]
MODEL_USER["models/User.js"]
end
subgraph "Frontend"
C_APP["client/src/App.js"]
C_AUTH["client/src/contexts/AuthContext.js"]
C_CART["client/src/contexts/CartContext.js"]
C_SOCKET["client/src/contexts/SocketContext.js"]
C_HOME["client/src/pages/Home.js"]
end
C_APP --> C_AUTH
C_APP --> C_CART
C_APP --> C_SOCKET
C_AUTH --> R_AUTH
C_CART --> R_AUTH
C_SOCKET --> U_SOCKET
R_AUTH --> MODEL_USER
R_AUTH --> U_EMAIL
R_AUTH --> U_CLOUD
S --> R_AUTH
S --> U_SOCKET
S --> U_EMAIL
S --> U_CLOUD
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [client/src/App.js:1-17](file://client/src/App.js#L1-L17)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [client/src/contexts/CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [client/src/contexts/SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [client/src/pages/Home.js:1-135](file://client/src/pages/Home.js#L1-L135)

**Section sources**
- [README.md:166-200](file://README.md#L166-L200)
- [INSTALLATION.md:18-61](file://INSTALLATION.md#L18-L61)

## Core Components
- Backend runtime and framework
  - Node.js runtime and Express.js web framework form the foundation of the API server.
  - Security middleware includes Helmet, CORS, and rate limiting.
  - MongoDB connection via Mongoose with environment-driven configuration.
- Real-time features
  - Socket.IO enables live support, notifications, stock updates, exit-intent offers, and cart reminders.
- Authentication and security
  - JWT-based authentication with Bcrypt for password hashing.
  - Authorization middleware validates tokens and user activity.
- File handling and email
  - Multer integrates with Cloudinary for optimized image uploads; fallback to local storage exists.
  - Nodemailer supports Gmail and SMTP configurations with templated HTML emails.
- Frontend stack
  - React 18 with Material-UI for UI components and theming.
  - React Router for navigation.
  - Axios for HTTP requests; Socket.IO Client for real-time events.
  - Context providers manage authentication, cart, and socket connections.
  - UI libraries: Framer Motion for animations, Swiper for carousels, Recharts for data visualization.

**Section sources**
- [package.json:14-40](file://package.json#L14-L40)
- [client/package.json:5-35](file://client/package.json#L5-L35)
- [server.js:10-27](file://server.js#L10-L27)
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/cloudinary.js:6-37](file://utils/cloudinary.js#L6-L37)
- [models/User.js:52-60](file://models/User.js#L52-L60)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

## Architecture Overview
The backend exposes REST endpoints and real-time channels via Socket.IO. The frontend consumes REST APIs and subscribes to Socket.IO events. Authentication tokens are passed via Authorization headers for protected routes.

```mermaid
sequenceDiagram
participant Browser as "Browser (React)"
participant AuthCtx as "AuthContext"
participant API as "Express Server (/api/*)"
participant AuthMW as "Auth Middleware"
participant UserDB as "User Model (Mongoose)"
participant Email as "EmailService"
Browser->>AuthCtx : login(email, password)
AuthCtx->>API : POST /api/auth/login
API->>UserDB : findOne({ email })
UserDB-->>API : User doc
API->>AuthMW : verify password
AuthMW-->>API : verified user
API-->>AuthCtx : { token, user }
AuthCtx->>AuthCtx : store token in localStorage
AuthCtx->>API : GET /api/auth/verify (with Bearer token)
API->>AuthMW : validate token
AuthMW->>UserDB : findById(decoded.id)
UserDB-->>AuthMW : User doc (without password)
AuthMW-->>API : user object
API-->>AuthCtx : { user }
AuthCtx-->>Browser : authenticated state
API->>Email : send welcome/order confirmation emails
```

**Diagram sources**
- [client/src/contexts/AuthContext.js:103-124](file://client/src/contexts/AuthContext.js#L103-L124)
- [routes/auth.js:54-102](file://routes/auth.js#L54-L102)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [models/User.js:58-60](file://models/User.js#L58-L60)
- [utils/emailService.js:148-172](file://utils/emailService.js#L148-L172)

## Detailed Component Analysis

### Backend Authentication Flow
- Registration and login endpoints create JWT tokens upon successful validation.
- Protected routes use middleware to decode tokens and attach user context.
- Passwords are hashed with Bcrypt before persistence.

```mermaid
flowchart TD
Start(["Client submits credentials"]) --> Validate["Validate input"]
Validate --> FindUser["Find user by email"]
FindUser --> Found{"User found?"}
Found --> |No| Error["Return invalid credentials"]
Found --> |Yes| Compare["Compare passwords (bcrypt)"]
Compare --> Match{"Passwords match?"}
Match --> |No| Error
Match --> |Yes| IsActive{"User is active?"}
IsActive --> |No| Inactive["Return inactive account"]
IsActive --> |Yes| IssueToken["Issue JWT token"]
IssueToken --> Done(["Authenticated"])
```

**Diagram sources**
- [routes/auth.js:8-51](file://routes/auth.js#L8-L51)
- [routes/auth.js:54-102](file://routes/auth.js#L54-L102)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [models/User.js:52-60](file://models/User.js#L52-L60)

**Section sources**
- [routes/auth.js:8-102](file://routes/auth.js#L8-L102)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [models/User.js:52-60](file://models/User.js#L52-L60)

### Real-Time Communication with Socket.IO
- Socket.IO middleware authenticates clients using JWT.
- Rooms are used for user-specific and admin notifications.
- Events include live support messaging, stock updates, cart reminders, exit offers, and WhatsApp order status.

```mermaid
sequenceDiagram
participant FE as "Frontend (SocketContext)"
participant IO as "SocketManager"
participant Admin as "Admin Room"
participant UserRoom as "User Room"
FE->>IO : connect with { auth : token }
IO->>IO : verify JWT and attach user
IO-->>FE : connected
FE->>IO : subscribe_notifications
IO->>UserRoom : join notifications_{userId}
FE->>IO : join_support({ userId })
IO->>Admin : emit new_support_request
IO-->>FE : support_message
IO-->>FE : stock_update
IO-->>FE : cart_reminder
IO-->>FE : exit_offer
```

**Diagram sources**
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [utils/socketManager.js:21-120](file://utils/socketManager.js#L21-L120)
- [client/src/contexts/SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)

**Section sources**
- [utils/socketManager.js:4-147](file://utils/socketManager.js#L4-L147)
- [client/src/contexts/SocketContext.js:16-199](file://client/src/contexts/SocketContext.js#L16-L199)

### Email Service with Nodemailer
- Supports Gmail and generic SMTP configurations.
- Loads HTML templates and replaces placeholders dynamically.
- Provides methods for welcome, order confirmation, shipping, password reset, cart abandonment, bulk newsletters, campaigns, dealer credentials, and test emails.

```mermaid
flowchart TD
Init["Initialize transporter (Gmail or SMTP)"] --> Load["Load template by name"]
Load --> Replace["Replace placeholders with variables"]
Replace --> Send["Send email via transporter"]
Send --> Done["Email sent"]
```

**Diagram sources**
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/emailService.js:35-49](file://utils/emailService.js#L35-L49)
- [utils/emailService.js:138-145](file://utils/emailService.js#L138-L145)

**Section sources**
- [utils/emailService.js:11-450](file://utils/emailService.js#L11-L450)

### File Uploads with Multer and Cloudinary
- Multer storage configured to use Cloudinary with automatic transformations and limits.
- Fallback to local filesystem when Cloudinary credentials are unavailable.
- Utility functions support single/multiple uploads and image deletion/transformation URL generation.

```mermaid
flowchart TD
Req["Incoming image upload"] --> CheckCloud["Check Cloudinary env vars"]
CheckCloud --> |Available| Cloud["Use Cloudinary storage"]
CheckCloud --> |Missing| Local["Use local multer storage"]
Cloud --> Transform["Apply transformations (size, quality)"]
Local --> SaveLocal["Save to uploads/"]
Transform --> Upload["Upload to Cloudinary"]
SaveLocal --> Result["Return file info"]
Upload --> Result
```

**Diagram sources**
- [utils/cloudinary.js:6-37](file://utils/cloudinary.js#L6-L37)
- [utils/cloudinary.js:101-113](file://utils/cloudinary.js#L101-L113)
- [utils/cloudinary.js:40-57](file://utils/cloudinary.js#L40-L57)

**Section sources**
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

### Frontend Authentication Context
- Centralized authentication state using React useReducer.
- Automatically attaches JWT to Axios defaults for protected API calls.
- Provides registration, login, logout, profile update, password change, and address management.

```mermaid
classDiagram
class AuthContext {
+object state
+register(userData)
+login(email, password)
+logout()
+updateProfile(profileData)
+changePassword(current, new)
+addAddress(addressData)
+loadUser()
}
class Axios {
+defaults.headers.common.Authorization
}
AuthContext --> Axios : "sets Bearer token"
```

**Diagram sources**
- [client/src/contexts/AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)

**Section sources**
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

### Frontend Cart Context
- Manages cart items, totals, coupons, and stock checks.
- Persists cart to localStorage and calculates totals (subtotal, tax, shipping, discount).
- Integrates with Socket.IO to notify abandoned carts.

```mermaid
flowchart TD
Add["addToCart(product, qty, variant)"] --> Stock["Check stock availability"]
Stock --> |OK| Price["Compute final price (dealer/discount)"]
Price --> Update["Dispatch ADD_ITEM"]
Update --> Persist["Persist to localStorage"]
Persist --> Recalc["Recalculate totals"]
Recalc --> Done["Cart updated"]
```

**Diagram sources**
- [client/src/contexts/CartContext.js:151-192](file://client/src/contexts/CartContext.js#L151-L192)
- [client/src/contexts/CartContext.js:135-149](file://client/src/contexts/CartContext.js#L135-L149)
- [client/src/contexts/CartContext.js:295-310](file://client/src/contexts/CartContext.js#L295-L310)

**Section sources**
- [client/src/contexts/CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)

### Frontend Socket Context
- Establishes Socket.IO connection with JWT-based authentication.
- Subscribes to notifications, live support, stock updates, cart reminders, exit offers, and admin alerts.
- Exposes actions to join support, send messages, watch products, and trigger exit intent.

```mermaid
sequenceDiagram
participant C as "CartContext"
participant S as "SocketContext"
participant IO as "SocketManager"
C->>S : notifyCartAbandoned(cartData)
S->>IO : emit('cart_abandoned', cartData)
IO-->>S : on('cart_reminder', reminder)
S-->>C : toast cart reminder
```

**Diagram sources**
- [client/src/contexts/CartContext.js:295-310](file://client/src/contexts/CartContext.js#L295-L310)
- [client/src/contexts/SocketContext.js:147-151](file://client/src/contexts/SocketContext.js#L147-L151)
- [utils/socketManager.js:86-96](file://utils/socketManager.js#L86-L96)

**Section sources**
- [client/src/contexts/SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

### Frontend UI Composition Example
- Home page demonstrates Material-UI components, Swiper carousel, Framer Motion animations, and integration with Cart and Socket contexts.

```mermaid
graph LR
Home["Home Page"] --> MUI["@mui/material components"]
Home --> Swiper["Swiper carousel"]
Home --> Motion["Framer Motion"]
Home --> ProductCard["ProductCard"]
Home --> CartCtx["CartContext"]
Home --> SocketCtx["SocketContext"]
```

**Diagram sources**
- [client/src/pages/Home.js:18-41](file://client/src/pages/Home.js#L18-L41)
- [client/src/pages/Home.js:103-131](file://client/src/pages/Home.js#L103-L131)

**Section sources**
- [client/src/pages/Home.js:1-135](file://client/src/pages/Home.js#L1-L135)

## Dependency Analysis
- Backend dependencies include Express, Mongoose, Socket.IO, JWT, Bcrypt, Multer, Nodemailer, and others for security and rate limiting.
- Frontend dependencies include React 18, Material-UI, React Router, Axios, Socket.IO Client, and UI libraries.

```mermaid
graph TB
subgraph "Backend Dependencies"
BE_EXP["express"]
BE_MONGO["mongoose"]
BE_IO["socket.io"]
BE_JWT["jsonwebtoken"]
BE_BCRYPT["bcryptjs"]
BE_MUL["multer"]
BE_NODMAIL["nodemailer"]
BE_CLOUD["cloudinary"]
end
subgraph "Frontend Dependencies"
FE_REACT["react"]
FE_MUI["@mui/material"]
FE_ROUTER["react-router-dom"]
FE_AXIOS["axios"]
FE_SOCK["socket.io-client"]
FE_FRAM["framer-motion"]
FE_SWIP["swiper"]
FE_RECH["recharts"]
end
```

**Diagram sources**
- [package.json:14-40](file://package.json#L14-L40)
- [client/package.json:5-35](file://client/package.json#L5-L35)

**Section sources**
- [package.json:14-40](file://package.json#L14-L40)
- [client/package.json:5-35](file://client/package.json#L5-L35)

## Performance Considerations
- Real-time scaling: Socket.IO rooms and targeted emits reduce unnecessary broadcasts.
- Image optimization: Cloudinary transformations automatically optimize image size and format.
- Caching: Consider Redis for session caching and rate limiting.
- CDN: Serve static assets via CDN for reduced latency.
- Database indexing: Ensure proper indexes on frequently queried fields (e.g., user email, product categories).
- Gzip compression: Enable compression at the reverse proxy level.

## Troubleshooting Guide
- Authentication failures
  - Verify JWT secret and expiration settings.
  - Confirm token presence in Authorization header and that the user is active.
- Email delivery issues
  - Check Gmail app password or SMTP configuration.
  - Validate template loading and variable replacement.
- File upload errors
  - Ensure Cloudinary credentials are set; otherwise, local storage fallback is used.
  - Confirm MIME type filtering and size limits.
- Socket.IO connection problems
  - Confirm JWT token is passed during handshake.
  - Check room subscriptions and event listeners.

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/cloudinary.js:6-37](file://utils/cloudinary.js#L6-L37)
- [utils/socketManager.js:6-19](file://utils/socketManager.js#L6-L19)

## Conclusion
The Ultimate E-commerce Platform leverages a modern, scalable stack combining Node.js/Express with MongoDB and Mongoose for data persistence, Socket.IO for real-time engagement, JWT for secure authentication, and Nodemailer/Multer for communications and media handling. The frontend utilizes React 18 with Material-UI, supporting a responsive, interactive shopping experience with integrated real-time features. The documented integration patterns and troubleshooting guidance facilitate reliable development and deployment.