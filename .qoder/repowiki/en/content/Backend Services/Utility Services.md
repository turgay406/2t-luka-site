# Utility Services

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [socketManager.js](file://utils/socketManager.js)
- [emailService.js](file://utils/emailService.js)
- [cloudinary.js](file://utils/cloudinary.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [integrations.js](file://routes/integrations.js)
- [payments.js](file://routes/payments.js)
- [config.example.js](file://config.example.js)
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

## Introduction
This document explains the utility services that power real-time communication, email notifications, and image management in the platform. It covers the Socket.IO implementation for live support, marketing automation, and product stock updates; the email service configuration and templating system; and the Cloudinary integration for scalable image uploads. It also documents service architecture, configuration options, error handling strategies, monitoring approaches, and performance optimization techniques.

## Project Structure
The utility services are implemented as modular utilities and integrated into the Express server with Socket.IO. The frontend connects via a React context that wraps socket interactions.

```mermaid
graph TB
subgraph "Server"
A["Express App<br/>server.js"]
B["Socket.IO Manager<br/>utils/socketManager.js"]
C["Email Service<br/>utils/emailService.js"]
D["Cloudinary Service<br/>utils/cloudinary.js"]
E["Routes<br/>routes/integrations.js"]
F["Routes<br/>routes/payments.js"]
end
subgraph "Client"
G["SocketContext<br/>client/src/contexts/SocketContext.js"]
end
A --> B
A --> C
A --> D
A --> E
A --> F
G --> B
```

**Diagram sources**
- [server.js:74-87](file://server.js#L74-L87)
- [socketManager.js:4-147](file://utils/socketManager.js#L4-L147)
- [emailService.js:5-450](file://utils/emailService.js#L5-L450)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [payments.js:44-89](file://routes/payments.js#L44-L89)
- [SocketContext.js:8-199](file://client/src/contexts/SocketContext.js#L8-L199)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:14-36](file://package.json#L14-L36)

## Core Components
- Socket.IO manager orchestrates authentication, room-based messaging, live support, marketing automation events, and product stock updates. It exposes helper functions for broadcasting notifications and stock changes.
- Email service supports Gmail and SMTP configurations, dynamic HTML templates, and multiple email types (welcome, order confirmation, shipping, password reset, cart abandonment, newsletters, campaigns, dealer credentials).
- Cloudinary service integrates with Multer for image uploads, provides helpers for single/multiple uploads, deletions, and transformation URLs, with a local fallback for development.

**Section sources**
- [socketManager.js:4-147](file://utils/socketManager.js#L4-L147)
- [emailService.js:5-450](file://utils/emailService.js#L5-L450)
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

## Architecture Overview
The server initializes Express, applies security and rate-limiting middleware, sets up Socket.IO, and mounts routes. The Socket.IO manager authenticates users via JWT, organizes rooms by user/admin roles, and emits targeted events. The client connects via a React context, subscribes to personal notifications, participates in live support, and receives marketing-driven prompts.

```mermaid
sequenceDiagram
participant Client as "Client App<br/>SocketContext.js"
participant Server as "Express Server<br/>server.js"
participant IO as "Socket.IO Manager<br/>socketManager.js"
participant Email as "Email Service<br/>emailService.js"
Client->>Server : HTTP request (optional)
Server-->>Client : API response
Client->>IO : Connect with auth token
IO->>IO : Verify JWT and attach user
IO-->>Client : Connected
Client->>IO : Subscribe to notifications
IO-->>Client : Receive notifications
Client->>IO : Join support room
IO-->>Client : Support messages
Client->>IO : Emit marketing events (cart reminder, exit intent)
IO-->>Client : Promotions and reminders
Client->>IO : Watch product stock
IO-->>Client : Stock update broadcasts
Note over Client,IO : Real-time communication established
Client->>Email : Trigger email actions (e.g., welcome)
Email-->>Client : Confirmation logs
```

**Diagram sources**
- [server.js:74-87](file://server.js#L74-L87)
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [socketManager.js:21-120](file://utils/socketManager.js#L21-L120)
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)
- [emailService.js:148-172](file://utils/emailService.js#L148-L172)

## Detailed Component Analysis

### Socket.IO Implementation
- Authentication middleware verifies JWT from handshake auth and attaches user info to the socket. Guests are allowed to connect if token verification fails.
- Room management:
  - Users join a private room derived from their ID.
  - Admins join a dedicated admin room.
  - Live support rooms are dynamically created per user or socket ID.
- Event-driven features:
  - Live support: clients join a support room and exchange messages; admins receive new request notifications.
  - WhatsApp integration: clients emit order events; server responds with order status.
  - Notifications: clients subscribe to personal notification rooms; server emits targeted notifications.
  - Cart abandonment: clients notify abandonment with cart data; server emits a reminder after a delay.
  - Exit intent: clients signal exit intent; server responds with a promotional offer.
  - Product tracking: clients join product-specific rooms; server emits stock updates.
- Broadcast helpers:
  - sendNotificationToUser: targeted user notifications.
  - sendAdminNotification: admin dashboard alerts.
  - updateProductStock: stock change broadcasts to watchers.

```mermaid
flowchart TD
Start(["Client Connect"]) --> Auth["Verify JWT in handshake"]
Auth --> AttachUser{"User attached?"}
AttachUser --> |Yes| JoinUserRoom["Join user_<id> room"]
AttachUser --> |Yes| CheckRole{"Is admin?"}
CheckRole --> |Yes| JoinAdminRoom["Join admin_room"]
CheckRole --> |No| Continue["Continue"]
AttachUser --> |No| Continue
JoinUserRoom --> Continue
JoinAdminRoom --> Continue
Continue --> Events{"Socket Event"}
Events --> |join_support| SupportRoom["Join support_<userId or socket.id>"]
Events --> |whatsapp_order| HandleWA["Handle order and emit status"]
Events --> |subscribe_notifications| SubNotify["Join notifications_<id>"]
Events --> |cart_abandoned| DelayRemind["Schedule cart reminder"]
Events --> |page_exit_intent| Offer["Emit exit offer"]
Events --> |watch_product(productId)| JoinProd["Join product_<id>"]
Events --> |unwatch_product(productId)| LeaveProd["Leave product_<id>"]
SupportRoom --> AdminNotify["Notify admins of new request"]
DelayRemind --> NotifyUser["Emit cart_reminder to user"]
Offer --> ShowUI["Client displays modal"]
JoinProd --> StockUpdate["Admin triggers stock update"]
StockUpdate --> Broadcast["Broadcast stock_update to room"]
Broadcast --> Clients["Clients update UI"]
```

**Diagram sources**
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [socketManager.js:21-120](file://utils/socketManager.js#L21-L120)
- [socketManager.js:123-137](file://utils/socketManager.js#L123-L137)

**Section sources**
- [socketManager.js:4-147](file://utils/socketManager.js#L4-L147)
- [SocketContext.js:8-199](file://client/src/contexts/SocketContext.js#L8-L199)

### Email Service Configuration and Templates
- Transport configuration:
  - Gmail service mode or generic SMTP with host/port credentials.
- Template engine:
  - Loads HTML templates from disk and caches them.
  - Provides default templates for common use cases.
  - Replaces placeholders with provided variables.
- Email types:
  - Welcome, order confirmation, shipping, password reset, cart abandonment, newsletter, campaign emails, dealer credentials, and a test email.
- Bulk sending:
  - Iterates recipients, applies template variables, and sends with a small delay between emails for rate limiting.
- Error handling:
  - Logs failures and propagates errors for upstream handling.

```mermaid
flowchart TD
Start(["Send Email Request"]) --> LoadTpl["Load template from cache or disk"]
LoadTpl --> HasTpl{"Template found?"}
HasTpl --> |No| DefaultTpl["Use default template"]
HasTpl --> |Yes| ReplaceVars["Replace placeholders with variables"]
DefaultTpl --> ReplaceVars
ReplaceVars --> Compose["Compose mail options (from, to, subject, html)"]
Compose --> Send["Transporter.sendMail()"]
Send --> Result{"Success?"}
Result --> |Yes| LogOk["Log success"]
Result --> |No| LogErr["Log error and throw"]
LogOk --> End(["Done"])
LogErr --> End
```

**Diagram sources**
- [emailService.js:35-49](file://utils/emailService.js#L35-L49)
- [emailService.js:138-145](file://utils/emailService.js#L138-L145)
- [emailService.js:148-172](file://utils/emailService.js#L148-L172)

**Section sources**
- [emailService.js:5-450](file://utils/emailService.js#L5-L450)
- [config.example.js:24-31](file://config.example.js#L24-L31)

### Cloudinary Integration for Image Management
- Cloudinary configuration:
  - Uses environment variables for cloud credentials.
  - Multer storage configured to upload to Cloudinary with allowed formats and transformations.
- Upload pipeline:
  - Single image upload with automatic quality/format selection.
  - Multiple images uploaded concurrently with Promise.all.
  - Deletion by public_id.
  - Transformation URL builder for responsive images.
- Local fallback:
  - In non-production environments without Cloudinary, uploads go to a local destination.

```mermaid
flowchart TD
Start(["Upload Request"]) --> CheckEnv["Check production and Cloudinary env"]
CheckEnv --> UseCloud{"Cloudinary configured?"}
UseCloud --> |Yes| MulterCloud["Multer -> CloudinaryStorage"]
UseCloud --> |No| MulterLocal["Multer -> Local dest"]
MulterCloud --> Upload["Upload to Cloudinary"]
MulterLocal --> SaveLocal["Save to uploads/"]
Upload --> Result{"Success?"}
Result --> |Yes| ReturnMeta["Return {url, public_id, dimensions}"]
Result --> |No| ThrowErr["Throw upload error"]
SaveLocal --> ReturnMeta
```

**Diagram sources**
- [cloudinary.js:6-10](file://utils/cloudinary.js#L6-L10)
- [cloudinary.js:13-37](file://utils/cloudinary.js#L13-L37)
- [cloudinary.js:40-79](file://utils/cloudinary.js#L40-L79)
- [cloudinary.js:101-113](file://utils/cloudinary.js#L101-L113)

**Section sources**
- [cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [config.example.js:122-129](file://config.example.js#L122-L129)

### Third-Party Integrations
- Marketplace integrations:
  - Endpoints to synchronize products to Trendyol, N11, and Hepsiburada, returning structured results and counts.
  - Endpoints to generate XML feeds for price comparison sites and catalogs for Google Merchant Center and Facebook Shop.
  - Endpoints to synchronize marketplace orders and stock levels across platforms.
- Payment webhooks:
  - Stripe webhook endpoint validates signatures and updates order statuses accordingly.
  - Iyzico and PayTR integrations simulate requests/responses and update orders upon success/failure.

```mermaid
sequenceDiagram
participant Admin as "Admin Panel"
participant Server as "Express Server"
participant Market as "Marketplace API"
participant DB as "MongoDB"
Admin->>Server : POST /api/integrations/{trendyol,n11,hepsiburada}/products/sync
Server->>DB : Find active products
loop For each product
Server->>Market : Sync product (simulated)
Market-->>Server : Marketplace product ID
Server->>DB : Update marketplace metadata
end
Server-->>Admin : Results summary
```

**Diagram sources**
- [integrations.js:13-90](file://routes/integrations.js#L13-L90)
- [integrations.js:93-167](file://routes/integrations.js#L93-L167)
- [integrations.js:170-235](file://routes/integrations.js#L170-L235)

**Section sources**
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [payments.js:44-89](file://routes/payments.js#L44-L89)

## Dependency Analysis
- Runtime dependencies include Express, Socket.IO, Nodemailer, Cloudinary, Multer, JWT, and others.
- The server composes middleware, security headers, CORS, rate limiting, and mounts routes before initializing Socket.IO.
- The Socket.IO manager depends on JWT verification and the User model to enrich sockets with user data.

```mermaid
graph LR
Pkg["package.json deps"] --> Express["express"]
Pkg --> SocketIO["socket.io"]
Pkg --> Nodemailer["nodemailer"]
Pkg --> Cloudinary["cloudinary"]
Pkg --> Multer["multer"]
Pkg --> JWT["jsonwebtoken"]
Server["server.js"] --> Express
Server --> SocketIO
Server --> Nodemailer
Server --> Cloudinary
Server --> Multer
Server --> JWT
```

**Diagram sources**
- [package.json:14-36](file://package.json#L14-L36)
- [server.js:10-21](file://server.js#L10-L21)

**Section sources**
- [package.json:14-36](file://package.json#L14-L36)
- [server.js:10-21](file://server.js#L10-L21)

## Performance Considerations
- Socket.IO
  - Use room-based broadcasting to minimize unnecessary emissions.
  - Offload heavy computations from socket handlers to background jobs.
  - Monitor connection counts and prune idle connections periodically.
- Email service
  - Apply rate limiting between bulk sends to avoid throttling.
  - Cache templates to reduce filesystem reads.
  - Use asynchronous sending to prevent blocking the event loop.
- Cloudinary
  - Enable automatic quality/format selection and transformations to optimize delivery.
  - Use CDN caching and appropriate image sizes for different devices.
  - Batch multiple uploads using Promise.all for concurrency.
- General
  - Apply rate limiting at the gateway level.
  - Use environment-specific configurations (e.g., local fallback for uploads).
  - Monitor memory usage and restart unhealthy processes.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Socket.IO authentication
  - If users cannot connect, verify JWT secret and token validity. Guest connections are permitted when tokens are missing or invalid.
- Socket events
  - Ensure clients emit events in the correct sequence (e.g., subscribe before expecting notifications).
  - Confirm room names match expectations (user_<id>, admin_room, support_<id>).
- Email service
  - Validate transport configuration (service vs SMTP) and credentials.
  - Check template existence and variable substitution.
  - Review rate-limiting behavior during bulk sends.
- Cloudinary
  - Verify Cloudinary credentials and environment variables.
  - Confirm file filters and size limits.
  - Use local fallback in development when Cloudinary is unavailable.
- Webhooks
  - For Stripe, ensure webhook secret matches and payload signature verification passes.
  - For PayTR, implement proper hash verification in callbacks.

**Section sources**
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [cloudinary.js:6-10](file://utils/cloudinary.js#L6-L10)
- [payments.js:44-89](file://routes/payments.js#L44-L89)

## Conclusion
The utility services provide a robust foundation for real-time engagement, reliable email communications, and scalable image management. By leveraging Socket.IO rooms, a flexible email templating system, and Cloudinary-backed uploads, the platform supports live support, marketing automation, and third-party integrations. Proper configuration, error handling, and performance tuning ensure smooth operations across environments.