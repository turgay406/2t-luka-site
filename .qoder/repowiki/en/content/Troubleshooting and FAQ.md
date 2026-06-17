# Troubleshooting and FAQ

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [INSTALLATION.md](file://INSTALLATION.md)
- [package.json](file://package.json)
- [config.example.js](file://config.example.js)
- [server.js](file://server.js)
- [utils/emailService.js](file://utils/emailService.js)
- [utils/cloudinary.js](file://utils/cloudinary.js)
- [utils/socketManager.js](file://utils/socketManager.js)
- [routes/payments.js](file://routes/payments.js)
- [routes/shipping.js](file://routes/shipping.js)
- [client/src/contexts/AuthContext.js](file://client/src/contexts/AuthContext.js)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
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
This document provides comprehensive troubleshooting guidance for the e-commerce platform. It covers installation and environment setup issues, dependency conflicts, runtime problems (database connectivity, authentication, API endpoints), performance and optimization strategies, debugging and log analysis, integration issues with payment providers, shipping services, and marketing platforms, as well as browser and mobile compatibility concerns. It also outlines escalation procedures and support resources.

## Project Structure
The platform follows a layered architecture:
- Backend: Node.js + Express with modular routes, middleware, and utilities
- Frontend: React 18 with Material-UI, routing, and context-based authentication
- Data: MongoDB via Mongoose
- Real-time: Socket.IO for live support and notifications
- Integrations: Payments (Stripe, Iyzico, PayTR), shipping (Yurtiçi, MNG, UPS, Aras, Jetizz), email, Cloudinary, and more

```mermaid
graph TB
subgraph "Frontend (React)"
FE_Auth["AuthContext<br/>client/src/contexts/AuthContext.js"]
FE_Pages["Pages<br/>client/src/pages/*"]
end
subgraph "Backend (Node.js/Express)"
BE_Server["Server<br/>server.js"]
BE_Routes["Routes<br/>routes/*"]
BE_MW["Middleware<br/>middleware/*"]
BE_Utils["Utils<br/>utils/*"]
BE_DB["MongoDB"]
end
FE_Auth --> |HTTP| BE_Server
FE_Pages --> |HTTP| BE_Server
BE_Server --> |Routes| BE_Routes
BE_Server --> |Middleware| BE_MW
BE_Server --> |Socket.IO| BE_Utils
BE_Routes --> |Mongoose| BE_DB
BE_Utils --> |Email/Storage| ExternalServices["External Services"]
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [client/src/contexts/AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [routes/payments.js:1-418](file://routes/payments.js#L1-L418)
- [routes/shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

**Section sources**
- [README.md:166-200](file://README.md#L166-L200)
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:1-42](file://package.json#L1-L42)

## Core Components
- Authentication and Authorization: JWT-based, with middleware enforcing protected routes and admin-only routes
- Payments: Stripe Payment Intents, Iyzico (localized), PayTR (iframe + callback), cash on delivery, bank transfer
- Shipping: Multi-carrier cost calculation, shipment creation, tracking simulation
- Email: Nodemailer transport (Gmail/SMTP), templating, bulk and campaign emails
- Media: Cloudinary integration with fallback to local uploads
- Real-time: Socket.IO for live support, notifications, exit-intent offers, and product stock updates
- Environment configuration: Centralized config loader with environment variable overrides

**Section sources**
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [routes/payments.js:1-418](file://routes/payments.js#L1-L418)
- [routes/shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [utils/socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [config.example.js:1-152](file://config.example.js#L1-L152)

## Architecture Overview
High-level runtime flow for a typical request (authentication and API):

```mermaid
sequenceDiagram
participant Client as "Browser (React)"
participant AuthCtx as "AuthContext<br/>client/src/contexts/AuthContext.js"
participant Server as "Express Server<br/>server.js"
participant MW as "Auth Middleware<br/>middleware/auth.js"
participant Routes as "Route Handler<br/>routes/*"
participant DB as "MongoDB"
Client->>AuthCtx : "login()"
AuthCtx->>Server : "POST /api/auth/login"
Server->>MW : "verify token header"
MW->>DB : "find user by decoded ID"
DB-->>MW : "user record"
MW-->>Server : "attach user to req"
Server->>Routes : "delegate to route"
Routes-->>Client : "{token,user}"
```

**Diagram sources**
- [client/src/contexts/AuthContext.js:102-124](file://client/src/contexts/AuthContext.js#L102-L124)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [server.js:62-72](file://server.js#L62-L72)
- [routes/payments.js:11-41](file://routes/payments.js#L11-L41)

## Detailed Component Analysis

### Authentication and Authorization
Common issues:
- Missing or invalid Authorization header
- Expired or malformed JWT
- User inactive or not found
- Admin-only route access denied

Resolution steps:
- Verify Authorization header format: Bearer <token>
- Confirm JWT_SECRET matches backend configuration
- Ensure user exists and isActive flag is true
- Check admin role assignment

```mermaid
flowchart TD
Start(["Auth Request"]) --> CheckHeader["Check Authorization header"]
CheckHeader --> HasToken{"Token present?"}
HasToken --> |No| Err401a["401 Unauthorized"]
HasToken --> |Yes| VerifyToken["Verify JWT"]
VerifyToken --> ValidToken{"Valid?"}
ValidToken --> |No| Err401b["401 Invalid token"]
ValidToken --> |Yes| LoadUser["Load user from DB"]
LoadUser --> Found{"User found?"}
Found --> |No| Err401c["401 Invalid token"]
Found --> |Yes| Active{"User active?"}
Active --> |No| Err401d["401 Account disabled"]
Active --> |Yes| Next["Proceed to route"]
```

**Diagram sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)

**Section sources**
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [client/src/contexts/AuthContext.js:102-124](file://client/src/contexts/AuthContext.js#L102-L124)

### Payments Integration
Common issues:
- Stripe signature verification failure
- Missing or incorrect webhook secret
- PayTR token mismatch or missing merchant keys
- Iyzico sandbox/localized flow differences

Resolution steps:
- Regenerate webhook secrets and update environment variables
- Validate PayTR token generation with merchant salt/key
- Use correct sandbox/base URLs for Iyzico
- Ensure order ownership checks before payment intent creation

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Payments Route<br/>routes/payments.js"
participant Stripe as "Stripe API"
participant DB as "Orders Model"
FE->>API : "POST /payments/stripe/create-payment-intent"
API->>DB : "validate order ownership"
API->>Stripe : "create PaymentIntent"
Stripe-->>API : "clientSecret"
API-->>FE : "{clientSecret}"
FE->>API : "POST /payments/stripe/webhook"
API->>Stripe : "verify webhook signature"
Stripe-->>API : "event"
API->>DB : "update payment status"
```

**Diagram sources**
- [routes/payments.js:11-89](file://routes/payments.js#L11-L89)

**Section sources**
- [routes/payments.js:1-418](file://routes/payments.js#L1-L418)
- [config.example.js:33-48](file://config.example.js#L33-L48)

### Shipping Integration
Common issues:
- Incorrect carrier selection or missing API keys
- Tracking number lookup fails due to wrong carrier detection
- Cost calculation assumptions mismatch (weight/volume/value)

Resolution steps:
- Verify carrier-specific API keys and endpoints
- Ensure tracking number belongs to the stored carrier
- Adjust default weight/volume assumptions per product data

```mermaid
flowchart TD
Start(["Calculate Shipping"]) --> Gather["Gather items, address, carrier"]
Gather --> Compute["Compute total weight/volume/value"]
Compute --> Carrier{"Carrier selected?"}
Carrier --> |Yurtici| YC["Yurtiçi calc"]
Carrier --> |MNG| MC["MNG calc"]
Carrier --> |UPS| UC["UPS calc"]
Carrier --> |Aras| AC["Aras calc"]
Carrier --> |Jetizz| JC["Jetizz calc"]
YC --> Result["Return costs & delivery time"]
MC --> Result
UC --> Result
AC --> Result
JC --> Result
```

**Diagram sources**
- [routes/shipping.js:10-64](file://routes/shipping.js#L10-L64)

**Section sources**
- [routes/shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [config.example.js:96-113](file://config.example.js#L96-L113)

### Email Service
Common issues:
- Incorrect SMTP credentials or app password
- Gmail requiring app-specific passwords
- Template file not found causing fallback
- Bulk sending rate limiting

Resolution steps:
- Use EMAIL_SERVICE=google with EMAIL_USER and EMAIL_PASS (app password)
- For custom SMTP, set SMTP_HOST and SMTP_PORT
- Ensure template HTML files exist under templates/email
- Respect built-in delays between emails

**Section sources**
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/emailService.js:35-49](file://utils/emailService.js#L35-L49)
- [config.example.js:24-31](file://config.example.js#L24-L31)

### Media Uploads (Cloudinary)
Common issues:
- Missing Cloudinary credentials in production
- File type or size restrictions
- Local fallback not configured properly

Resolution steps:
- Set CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET for production
- Ensure allowed formats and size limits match requirements
- Confirm local uploads destination and permissions

**Section sources**
- [utils/cloudinary.js:6-10](file://utils/cloudinary.js#L6-L10)
- [utils/cloudinary.js:24-37](file://utils/cloudinary.js#L24-L37)
- [utils/cloudinary.js:101-113](file://utils/cloudinary.js#L101-L113)
- [config.example.js:122-129](file://config.example.js#L122-L129)

### Real-time Features (Socket.IO)
Common issues:
- JWT token not passed during socket connection
- Rooms not joined or messages not emitted to correct rooms
- Admin notifications not reaching admins

Resolution steps:
- Pass JWT token in socket handshake auth
- Join user-specific and admin rooms appropriately
- Emit notifications to targeted room IDs

**Section sources**
- [utils/socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [utils/socketManager.js:21-120](file://utils/socketManager.js#L21-L120)

## Dependency Analysis
Runtime dependencies and their roles:
- Express: web server and routing
- Mongoose: MongoDB ODM
- Socket.IO: real-time bidirectional communication
- Nodemailer: email delivery
- Cloudinary: image storage and transformation
- Stripe: payment processing
- Helmet/CORS/Rate Limiter: security and traffic control
- Dotenv: environment configuration loading

Potential conflicts:
- Port 5000 already in use by another process
- Node.js version below minimum requirement
- Missing native dependencies for Sharp (image processing)

```mermaid
graph LR
Express["express"] --> Server["server.js"]
Mongoose["mongoose"] --> Server
SocketIO["socket.io"] --> Server
Nodemailer["nodemailer"] --> Email["utils/emailService.js"]
Cloudinary["cloudinary"] --> Media["utils/cloudinary.js"]
Stripe["stripe"] --> Payments["routes/payments.js"]
Helmet["helmet"] --> Security["server.js"]
Cors["cors"] --> Security
RateLimit["express-rate-limit"] --> Security
Dotenv["dotenv"] --> Config["config.example.js"]
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:14-36](file://package.json#L14-L36)
- [config.example.js:1-152](file://config.example.js#L1-L152)

**Section sources**
- [package.json:14-36](file://package.json#L14-L36)
- [server.js:1-91](file://server.js#L1-L91)

## Performance Considerations
- Enable gzip compression and caching at the reverse proxy (Nginx)
- Use CDN for static assets and transformed images
- Add Redis cache for session/state-heavy features
- Optimize database queries and add appropriate indexes
- Minimize image sizes and leverage Cloudinary transformations
- Monitor memory usage and restart long-running processes periodically

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Installation and Environment Setup
Symptoms:
- npm install fails in root or client
- Port 5000 already in use
- MongoDB connection refused
- Environment variables not applied

Resolutions:
- Clear caches and reinstall dependencies
  - Remove node_modules and package-lock.json, then reinstall
  - Use force cache clean if permission-related
- Change PORT in environment or terminate conflicting process
- Start MongoDB service and verify connectivity URI
- Rename config.example.js to config.js and populate values
- For production, set NODE_ENV=production and configure SSL paths

**Section sources**
- [INSTALLATION.md:359-372](file://INSTALLATION.md#L359-L372)
- [INSTALLATION.md:341-348](file://INSTALLATION.md#L341-L348)
- [INSTALLATION.md:45-51](file://INSTALLATION.md#L45-L51)
- [config.example.js:1-10](file://config.example.js#L1-L10)

### Database Connectivity
Symptoms:
- Application starts but routes fail with connection errors
- Health check endpoint reports connection issues

Resolutions:
- Ensure MongoDB is running locally or Atlas is reachable
- Verify MONGODB_URI in environment variables
- Check firewall and network ACLs (Atlas IP whitelist)
- Confirm database name and collections exist

**Section sources**
- [server.js:24-27](file://server.js#L24-L27)
- [INSTALLATION.md:341-348](file://INSTALLATION.md#L341-L348)
- [config.example.js:12-16](file://config.example.js#L12-L16)

### Authentication Failures
Symptoms:
- 401 Unauthorized on protected routes
- “Invalid token” or “Account disabled” responses
- Login/Register forms not persisting tokens

Resolutions:
- Confirm Authorization header includes Bearer token
- Verify JWT_SECRET matches backend configuration
- Ensure user.isActive is true and user exists
- Check AuthContext persists token and attaches header automatically

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [client/src/contexts/AuthContext.js:56-63](file://client/src/contexts/AuthContext.js#L56-L63)

### API Endpoint Problems
Symptoms:
- 404 Not Found for routes
- CORS errors in browser console
- Rate limit exceeded

Resolutions:
- Verify route prefixes (/api/*) and method correctness
- Confirm CORS is enabled and origins are configured
- Increase rate limit window or max values if legitimate burst required

**Section sources**
- [server.js:62-72](file://server.js#L62-L72)
- [server.js:11-21](file://server.js#L11-L21)

### Payment Provider Issues
Symptoms:
- Stripe webhook signature verification failed
- PayTR token mismatch or callback not updating order
- Iyzico requests failing in sandbox

Resolutions:
- Regenerate webhook secrets and update environment variables
- Recreate PayTR token using merchant ID, order amount, and salt
- Use correct sandbox base URL and verify API keys
- Ensure order ownership checks before payment intent creation

**Section sources**
- [routes/payments.js:44-89](file://routes/payments.js#L44-L89)
- [routes/payments.js:253-280](file://routes/payments.js#L253-L280)
- [routes/payments.js:92-204](file://routes/payments.js#L92-L204)
- [config.example.js:33-48](file://config.example.js#L33-L48)

### Shipping Integration Problems
Symptoms:
- Tracking number not found or wrong carrier detected
- Cost calculation yields unexpected results
- Shipment creation fails silently

Resolutions:
- Verify tracking number belongs to the stored carrier
- Adjust default weight/volume assumptions to match products
- Confirm carrier API keys and endpoints are set
- Check admin-only route protections for shipment creation

**Section sources**
- [routes/shipping.js:184-246](file://routes/shipping.js#L184-L246)
- [routes/shipping.js:124-181](file://routes/shipping.js#L124-L181)
- [config.example.js:96-113](file://config.example.js#L96-L113)

### Email Delivery Issues
Symptoms:
- Emails not sent or bouncebacks
- Templates not rendering correctly
- Bulk sends rate limited

Resolutions:
- Use Gmail app password or configure SMTP_HOST/PORT
- Ensure template HTML files exist under templates/email
- Respect internal delay between emails to avoid throttling

**Section sources**
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [utils/emailService.js:35-49](file://utils/emailService.js#L35-L49)
- [config.example.js:24-31](file://config.example.js#L24-L31)

### Media Upload Problems
Symptoms:
- Images not uploading in production
- File type rejected
- Local fallback not working

Resolutions:
- Set CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET for production
- Allow supported formats and enforce size limits
- Ensure uploads directory exists and is writable

**Section sources**
- [utils/cloudinary.js:6-10](file://utils/cloudinary.js#L6-L10)
- [utils/cloudinary.js:24-37](file://utils/cloudinary.js#L24-L37)
- [utils/cloudinary.js:101-113](file://utils/cloudinary.js#L101-L113)
- [config.example.js:122-129](file://config.example.js#L122-L129)

### Real-time Features (Live Support)
Symptoms:
- Users cannot join support rooms
- Notifications not received
- Stock updates not broadcasted

Resolutions:
- Ensure JWT token is passed in socket handshake auth
- Join user-specific and admin rooms after auth
- Emit events to correct room IDs (user/admin/product)

**Section sources**
- [utils/socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [utils/socketManager.js:21-120](file://utils/socketManager.js#L21-L120)

### Browser Compatibility and Mobile Responsiveness
Symptoms:
- UI broken on older browsers
- Navigation issues on mobile devices
- Fonts or icons not rendering

Resolutions:
- Use polyfills for unsupported APIs if needed
- Ensure viewport meta tag and responsive breakpoints are configured
- Test on target devices and adjust Material-UI theme as needed

[No sources needed since this section provides general guidance]

### Cross-Platform Deployment Challenges
Symptoms:
- Processes crash after restart
- Reverse proxy not forwarding WebSocket upgrades
- SSL certificate not applied

Resolutions:
- Use PM2 for process management with auto-restart
- Configure Nginx to proxy WebSocket upgrades
- Install and enable SSL certificates

**Section sources**
- [INSTALLATION.md:236-247](file://INSTALLATION.md#L236-L247)
- [INSTALLATION.md:249-273](file://INSTALLATION.md#L249-L273)
- [INSTALLATION.md:275-279](file://INSTALLATION.md#L275-L279)

### Debugging Techniques and Log Analysis
Techniques:
- Start with DEBUG=* to capture verbose logs
- Tail PM2 logs for backend runtime
- Inspect Nginx access/error logs for proxy issues
- Use browser DevTools Network tab to trace API calls

**Section sources**
- [INSTALLATION.md:380-387](file://INSTALLATION.md#L380-L387)
- [INSTALLATION.md:327-335](file://INSTALLATION.md#L327-L335)

### Escalation Procedures and Support Resources
Escalation:
- Document environment, Node.js version, and OS
- Attach logs and screenshots
- Provide exact steps to reproduce the issue

Support:
- Email: support@example.com
- WhatsApp: +90 XXX XXX XX XX
- Website: https://example.com

**Section sources**
- [README.md:327-331](file://README.md#L327-L331)

## Conclusion
This guide consolidates actionable steps to diagnose and resolve common issues across installation, environment configuration, runtime operations, integrations, and deployment. By following the structured troubleshooting sections and leveraging the provided debugging techniques, most problems can be resolved quickly. For persistent issues, escalate with detailed logs and environment information.

## Appendices

### Quick Fix Checklist
- [ ] MongoDB running and accessible
- [ ] Environment variables loaded (config.js/.env)
- [ ] Ports free (5000 for backend, 3000 for frontend)
- [ ] JWT_SECRET consistent across services
- [ ] Stripe webhook secrets updated
- [ ] Carrier API keys configured
- [ ] Email service credentials valid
- [ ] Cloudinary credentials set for production
- [ ] PM2/Nginx configured for production

[No sources needed since this section provides general guidance]