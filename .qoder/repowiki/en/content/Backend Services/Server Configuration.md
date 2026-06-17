# Server Configuration

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [server-standalone.js](file://server-standalone.js)
- [config.example.js](file://config.example.js)
- [package.json](file://package.json)
- [INSTALLATION.md](file://INSTALLATION.md)
- [utils/socketManager.js](file://utils/socketManager.js)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [routes/auth.js](file://routes/auth.js)
- [routes/admin.js](file://routes/admin.js)
- [utils/emailService.js](file://utils/emailService.js)
- [models/User.js](file://models/User.js)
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
This document provides comprehensive server configuration guidance for an Express.js-based e-commerce platform. It covers Express.js application setup, middleware implementation (security headers, CORS, rate limiting), MongoDB database connectivity, environment variable management, health check endpoints, server initialization, and Socket.IO integration for real-time features. It also includes practical examples for environment configuration, security header setup, performance optimization, production deployment considerations, and monitoring configurations.

## Project Structure
The server is organized around a modular Express application with dedicated middleware, routes, utilities, and configuration files. The primary server entry points are:
- server.js: Production server with MongoDB integration and Socket.IO
- server-standalone.js: Standalone server for development/testing without MongoDB
- config.example.js: Centralized configuration template for environment variables
- package.json: Dependencies and scripts for development and production

```mermaid
graph TB
subgraph "Server Entry Points"
S1["server.js"]
S2["server-standalone.js"]
end
subgraph "Middleware Layer"
M1["Helmet Security Headers"]
M2["CORS"]
M3["Rate Limiting"]
M4["Body Parsing"]
end
subgraph "Routes"
R1["/api/auth"]
R2["/api/products"]
R3["/api/orders"]
R4["/api/users"]
R5["/api/admin"]
R6["/api/analytics"]
R7["/api/marketing"]
R8["/api/integrations"]
R9["/api/seo"]
R10["/api/shipping"]
R11["/api/payments"]
end
subgraph "Real-time"
SO["Socket.IO Server"]
SM["socketManager.js"]
end
subgraph "Database"
DB["MongoDB"]
end
S1 --> M1
S1 --> M2
S1 --> M3
S1 --> M4
S1 --> R1
S1 --> R2
S1 --> R3
S1 --> R4
S1 --> R5
S1 --> R6
S1 --> R7
S1 --> R8
S1 --> R9
S1 --> R10
S1 --> R11
S1 --> SO
SO --> SM
S1 --> DB
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [server-standalone.js:1-391](file://server-standalone.js#L1-L391)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [server-standalone.js:1-391](file://server-standalone.js#L1-L391)
- [package.json:1-42](file://package.json#L1-L42)

## Core Components
This section outlines the essential server components and their roles in the application stack.

- Express Application Initialization
  - Creates an Express app instance and configures middleware globally.
  - Implements security middleware (Helmet, CORS), body parsing, and rate limiting.
  - Establishes MongoDB connection and defines health check endpoints.

- Security Middleware
  - Helmet: Adds security headers to responses.
  - CORS: Enables cross-origin requests with default settings.
  - Rate Limiting: Applies a configurable rate limiter to protect against abuse.

- Database Connectivity
  - Uses Mongoose to connect to MongoDB with environment-driven URI.
  - Provides health check endpoint exposing uptime, memory usage, and environment.

- Real-time Features with Socket.IO
  - Creates HTTP server and Socket.IO instance with CORS configuration.
  - Integrates socketManager for authentication, room management, and event handling.

- Route Registration
  - Mounts API routes under /api/* paths for authentication, products, orders, users, admin, analytics, marketing, integrations, SEO, shipping, and payments.

**Section sources**
- [server.js:10-21](file://server.js#L10-L21)
- [server.js:23-27](file://server.js#L23-L27)
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:74-86](file://server.js#L74-L86)
- [server.js:62-72](file://server.js#L62-L72)

## Architecture Overview
The server architecture combines Express routing, middleware layers, database connectivity, and real-time communication through Socket.IO. The design emphasizes modularity, security, and scalability.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Express as "Express App"
participant Security as "Security Middleware"
participant DB as "MongoDB"
participant Routes as "Route Handlers"
participant Socket as "Socket.IO"
Client->>Express : HTTP Request
Express->>Security : Apply Helmet, CORS, Rate Limiting
Security-->>Express : Processed Request
Express->>Routes : Route Dispatch
Routes->>DB : Database Operations
DB-->>Routes : Query Results
Routes-->>Client : JSON Response
Client->>Socket : WebSocket Connection
Socket->>Socket : Authentication & Room Join
Socket-->>Client : Real-time Events
```

**Diagram sources**
- [server.js:10-21](file://server.js#L10-L21)
- [server.js:23-27](file://server.js#L23-L27)
- [server.js:62-72](file://server.js#L62-L72)
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

## Detailed Component Analysis

### Express Application Setup and Middleware
The Express application initializes with security-first middleware and structured route registration. Key aspects include:
- Security headers via Helmet
- Cross-origin allowance via CORS
- Body parsing with size limits
- Rate limiting with configurable window and maximum requests
- MongoDB connection using environment variables
- Health check endpoint exposing runtime metrics

```mermaid
flowchart TD
Start(["Server Startup"]) --> InitApp["Initialize Express App"]
InitApp --> Security["Apply Security Middleware<br/>Helmet + CORS"]
Security --> BodyParse["Configure Body Parsing<br/>JSON + URL-encoded (50MB limit)"]
BodyParse --> RateLimit["Apply Rate Limiter<br/>15 minutes window, 1000 requests"]
RateLimit --> DBConnect["Connect to MongoDB<br/>Using MONGODB_URI env var"]
DBConnect --> Routes["Mount API Routes<br/>/api/*"]
Routes --> Health["Define Health Endpoint<br/>/health"]
Health --> SocketInit["Initialize Socket.IO<br/>HTTP server + CORS"]
SocketInit --> Listen["Listen on PORT<br/>Default 5000"]
Listen --> End(["Ready"])
```

**Diagram sources**
- [server.js:10-21](file://server.js#L10-L21)
- [server.js:23-27](file://server.js#L23-L27)
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:74-86](file://server.js#L74-L86)
- [server.js:88-91](file://server.js#L88-L91)

**Section sources**
- [server.js:10-21](file://server.js#L10-L21)
- [server.js:23-27](file://server.js#L23-L27)
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:74-86](file://server.js#L74-L86)
- [server.js:88-91](file://server.js#L88-L91)

### Security Middleware Configuration
Security middleware is configured early in the middleware chain to ensure all requests benefit from protection:
- Helmet: Adds security headers to responses.
- CORS: Allows cross-origin requests with default settings.
- Rate Limiting: Protects against brute force and abuse with a 15-minute window and 1000 request cap.

```mermaid
classDiagram
class SecurityMiddleware {
+applyHelmet()
+configureCORS()
+setupRateLimiting()
}
class Helmet {
+addSecurityHeaders()
}
class CORS {
+allowOrigins()
+allowMethods()
}
class RateLimit {
+windowMs : number
+max : number
+applyPolicy()
}
SecurityMiddleware --> Helmet : "uses"
SecurityMiddleware --> CORS : "uses"
SecurityMiddleware --> RateLimit : "uses"
```

**Diagram sources**
- [server.js:11](file://server.js#L11)
- [server.js:12](file://server.js#L12)
- [server.js:17-21](file://server.js#L17-L21)

**Section sources**
- [server.js:11](file://server.js#L11)
- [server.js:12](file://server.js#L12)
- [server.js:17-21](file://server.js#L17-L21)

### Database Connection Setup with MongoDB
MongoDB connectivity is established using Mongoose with an environment-driven URI. The connection is configured with modern options for compatibility and stability.

```mermaid
flowchart TD
Config["Load MONGODB_URI from env"] --> Connect["Mongoose.connect()"]
Connect --> Options["UseNewUrlParser=true<br/>useUnifiedTopology=true"]
Options --> Ready["Connected to MongoDB"]
```

**Diagram sources**
- [server.js:24-27](file://server.js#L24-L27)

**Section sources**
- [server.js:24-27](file://server.js#L24-L27)

### Environment Variable Management
Environment variables are managed through a centralized configuration approach:
- Dotenv loads environment variables from .env during development.
- config.example.js provides a template for production configuration.
- INSTALLATION.md documents environment variables and deployment steps.

```mermaid
flowchart TD
EnvFile[".env file"] --> Dotenv["dotenv.config()"]
Dotenv --> Express["Express App"]
Template["config.example.js"] --> RuntimeConfig["Runtime Config Values"]
Express --> RuntimeConfig
```

**Diagram sources**
- [server.js:6](file://server.js#L6)
- [config.example.js:1-152](file://config.example.js#L1-L152)
- [INSTALLATION.md:65-92](file://INSTALLATION.md#L65-L92)

**Section sources**
- [server.js:6](file://server.js#L6)
- [config.example.js:1-152](file://config.example.js#L1-L152)
- [INSTALLATION.md:65-92](file://INSTALLATION.md#L65-L92)

### Health Check Endpoints
Health checks provide operational insights and are essential for monitoring and load balancer health probes:
- Root endpoint (/): Returns application metadata and available endpoints.
- Health endpoint (/health): Returns status, uptime, memory usage, and environment.

```mermaid
sequenceDiagram
participant Client as "Client"
participant App as "Express App"
participant OS as "Process Metrics"
Client->>App : GET /
App-->>Client : JSON metadata
Client->>App : GET /health
App->>OS : Collect uptime/memory
OS-->>App : Metrics
App-->>Client : JSON health report
```

**Diagram sources**
- [server.js:30-49](file://server.js#L30-L49)
- [server.js:52-59](file://server.js#L52-L59)

**Section sources**
- [server.js:30-49](file://server.js#L30-L49)
- [server.js:52-59](file://server.js#L52-L59)

### Server Initialization and Port Configuration
The server listens on a configurable port with a default fallback:
- PORT environment variable or default 5000
- Console logging confirms startup and provides useful URLs

```mermaid
flowchart TD
Start(["Startup"]) --> LoadEnv["Load Environment Variables"]
LoadEnv --> DeterminePort["Determine Port<br/>process.env.PORT || 5000"]
DeterminePort --> CreateServer["Create HTTP Server"]
CreateServer --> Listen["Listen on Port"]
Listen --> Ready(["Server Ready"])
```

**Diagram sources**
- [server.js:88-91](file://server.js#L88-L91)

**Section sources**
- [server.js:88-91](file://server.js#L88-L91)

### Socket.IO Integration for Real-time Features
Socket.IO enables real-time communication for live support, notifications, cart reminders, exit intent offers, and stock updates:
- HTTP server wraps the Express app
- Socket.IO initialized with CORS configuration
- socketManager handles authentication, rooms, and events

```mermaid
sequenceDiagram
participant Client as "Client"
participant HTTP as "HTTP Server"
participant IO as "Socket.IO"
participant Manager as "socketManager"
Client->>HTTP : Upgrade to WebSocket
HTTP->>IO : Create Socket.IO instance
IO->>Manager : Initialize socket manager
Manager->>IO : Handle connections & events
IO-->>Client : Real-time messages
```

**Diagram sources**
- [server.js:75-86](file://server.js#L75-L86)
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

**Section sources**
- [server.js:75-86](file://server.js#L75-L86)
- [utils/socketManager.js:4-19](file://utils/socketManager.js#L4-L19)

### Authentication and Authorization Middleware
Authentication and authorization ensure secure access to protected routes:
- auth middleware validates JWT tokens and attaches user context
- adminAuth middleware restricts routes to admin users

```mermaid
flowchart TD
Request["Incoming Request"] --> ExtractToken["Extract Bearer Token"]
ExtractToken --> VerifyToken["Verify JWT with SECRET"]
VerifyToken --> LoadUser["Load User from DB"]
LoadUser --> IsActive{"User Active?"}
IsActive --> |No| Deny["401 Unauthorized"]
IsActive --> |Yes| AttachUser["Attach User to Request"]
AttachUser --> AdminCheck{"Admin Route?"}
AdminCheck --> |Yes| IsAdmin{"Role == admin?"}
IsAdmin --> |No| Forbidden["403 Forbidden"]
IsAdmin --> |Yes| Next["Proceed to Handler"]
AdminCheck --> |No| Next
```

**Diagram sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-15](file://middleware/adminAuth.js#L1-L15)

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-15](file://middleware/adminAuth.js#L1-L15)

### Route-Level Security and Examples
Protected routes demonstrate authentication and authorization patterns:
- Authentication: /api/auth endpoints use auth middleware
- Admin-only: /api/admin endpoints use both auth and adminAuth middleware

```mermaid
classDiagram
class AuthRoutes {
+POST /api/auth/register
+POST /api/auth/login
+GET /api/auth/profile
+PUT /api/auth/profile
+PUT /api/auth/change-password
+POST /api/auth/address
+PUT /api/auth/address/ : id
+DELETE /api/auth/address/ : id
+GET /api/auth/verify
}
class AdminRoutes {
+GET /api/admin/dashboard
+GET /api/admin/products
+POST /api/admin/products
+PUT /api/admin/products/ : id
+DELETE /api/admin/products/ : id
+POST /api/admin/products/bulk-import
+POST /api/admin/products/bulk-update
+GET /api/admin/orders
+PUT /api/admin/orders/ : id/status
+GET /api/admin/users
+PUT /api/admin/users/ : id
+GET /api/admin/categories
+POST /api/admin/categories
+GET /api/admin/campaigns
+POST /api/admin/campaigns
+GET /api/admin/banners
+POST /api/admin/banners
+GET /api/admin/analytics/sales
+GET /api/admin/analytics/products
}
AuthRoutes --> AuthMiddleware : "uses"
AdminRoutes --> AuthMiddleware : "uses"
AdminRoutes --> AdminAuthMiddleware : "uses"
```

**Diagram sources**
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

**Section sources**
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### Email Service Configuration
EmailService provides templated email delivery with Gmail and SMTP support:
- Transporter creation based on EMAIL_SERVICE
- Template loading and variable replacement
- Bulk email sending with rate limiting

```mermaid
flowchart TD
Init["Initialize EmailService"] --> Transporter["Create Transporter<br/>Gmail or SMTP"]
Transporter --> Templates["Load Templates"]
Templates --> Send["Send Emails"]
Send --> RateLimit["Short Delay Between Sends"]
```

**Diagram sources**
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/emailService.js:35-49](file://utils/emailService.js#L35-L49)
- [utils/emailService.js:296-343](file://utils/emailService.js#L296-L343)

**Section sources**
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/emailService.js:35-49](file://utils/emailService.js#L35-L49)
- [utils/emailService.js:296-343](file://utils/emailService.js#L296-L343)

## Dependency Analysis
The server relies on several key dependencies for functionality and security:
- Express: Web framework
- Helmet: Security headers
- CORS: Cross-origin policy
- express-rate-limit: Request throttling
- mongoose: MongoDB ODM
- socket.io: Real-time bidirectional communication
- dotenv: Environment variable loading
- jsonwebtoken: JWT authentication
- bcryptjs: Password hashing

```mermaid
graph TB
App["server.js"] --> Express["express"]
App --> Helmet["helmet"]
App --> CORS["cors"]
App --> RateLimit["express-rate-limit"]
App --> Mongoose["mongoose"]
App --> SocketIO["socket.io"]
App --> Dotenv["dotenv"]
App --> JWT["jsonwebtoken"]
App --> Bcrypt["bcryptjs"]
Auth["middleware/auth.js"] --> JWT
Auth --> User["models/User.js"]
AdminAuth["middleware/adminAuth.js"] --> Auth
AdminRoutes["routes/admin.js"] --> AdminAuth
AuthRoutes["routes/auth.js"] --> Auth
SocketMgr["utils/socketManager.js"] --> JWT
SocketMgr --> User
EmailSvc["utils/emailService.js"] --> Nodemailer["nodemailer"]
```

**Diagram sources**
- [package.json:14-36](file://package.json#L14-L36)
- [server.js:1-6](file://server.js#L1-L6)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/admin.js:1-17](file://routes/admin.js#L1-L17)
- [routes/auth.js:1-6](file://routes/auth.js#L1-L6)
- [utils/socketManager.js:1-2](file://utils/socketManager.js#L1-L2)
- [utils/emailService.js:1-4](file://utils/emailService.js#L1-L4)
- [models/User.js:1-2](file://models/User.js#L1-L2)

**Section sources**
- [package.json:14-36](file://package.json#L14-L36)
- [server.js:1-6](file://server.js#L1-L6)

## Performance Considerations
- Body parsing limits: JSON and URL-encoded bodies are limited to 50MB to prevent resource exhaustion.
- Rate limiting: Default 15-minute window with 1000 requests per IP to mitigate abuse.
- Socket.IO scaling: Consider clustering and Redis adapter for horizontal scaling.
- Caching: Integrate Redis for session and cache storage in production.
- Compression: Enable gzip compression for static assets and API responses.
- CDN: Use Cloudflare for caching and DDoS protection.
- Database indexing: Ensure proper indexes on frequently queried fields.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- MongoDB connection errors: Verify MONGODB_URI and database availability.
- Port conflicts: Check for processes using the configured port and change PORT if needed.
- CORS issues: Review CORS configuration and allowed origins.
- JWT verification failures: Confirm JWT_SECRET matches server configuration.
- Socket.IO connection problems: Ensure proper CORS settings and token handling.

**Section sources**
- [INSTALLATION.md:339-373](file://INSTALLATION.md#L339-L373)

## Conclusion
The server configuration establishes a robust, secure, and scalable foundation for an Express.js-based e-commerce platform. By leveraging Helmet, CORS, rate limiting, MongoDB connectivity, and Socket.IO, the system supports modern web application requirements. Proper environment management, route-level security, and monitoring practices ensure reliable operation in development and production environments.

## Appendices

### Environment Configuration Examples
- Basic settings: NODE_ENV, PORT, SITE_URL, SITE_NAME
- Database: MONGODB_URI, DB_NAME
- Security: JWT_SECRET, JWT_EXPIRE
- Email: EMAIL_SERVICE, EMAIL_USER, EMAIL_PASS, SMTP_HOST, SMTP_PORT

**Section sources**
- [INSTALLATION.md:67-92](file://INSTALLATION.md#L67-L92)
- [config.example.js:3-152](file://config.example.js#L3-L152)

### Production Deployment Checklist
- Use PM2 for process management and auto-restart
- Configure Nginx as reverse proxy with WebSocket support
- Obtain SSL certificate via Let's Encrypt
- Harden firewall and enable HTTPS
- Monitor logs and set up alerts

**Section sources**
- [INSTALLATION.md:236-287](file://INSTALLATION.md#L236-L287)

### Security Best Practices
- Use strong JWT secrets in production
- Enable HTTPS and enforce secure cookies
- Implement input validation and sanitization
- Regularly update dependencies and apply security patches
- Back up MongoDB regularly and test restore procedures

**Section sources**
- [INSTALLATION.md:297-315](file://INSTALLATION.md#L297-L315)