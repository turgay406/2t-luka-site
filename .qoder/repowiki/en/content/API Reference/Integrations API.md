# Integrations API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [config.example.js](file://config.example.js)
- [routes/integrations.js](file://routes/integrations.js)
- [routes/payments.js](file://routes/payments.js)
- [routes/orders.js](file://routes/orders.js)
- [utils/emailService.js](file://utils/emailService.js)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [models/Product.js](file://models/Product.js)
- [models/Order.js](file://models/Order.js)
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
This document provides comprehensive API documentation for third-party service integration endpoints. It covers payment gateway integrations (Stripe, Iyzico, PayTR), marketplace API connections (Trendyol, N11, Hepsiburada), email service configuration, and marketplace synchronization. The documentation details authentication requirements, data mapping patterns, error handling, and provides practical examples for payment processing, order synchronization, and inventory updates across platforms.

## Project Structure
The integrations API is organized under dedicated routes and utilities:
- Payment integrations: `/api/payments`
- Marketplace integrations: `/api/integrations`
- Order management: `/api/orders`
- Email service: `utils/emailService.js`
- Authentication middleware: `middleware/auth.js`, `middleware/adminAuth.js`
- Data models: `models/Product.js`, `models/Order.js`
- Server bootstrap and routing: `server.js`
- Environment configuration: `config.example.js`

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
R1["Routes: Payments<br/>routes/payments.js"]
R2["Routes: Integrations<br/>routes/integrations.js"]
R3["Routes: Orders<br/>routes/orders.js"]
end
subgraph "Utilities"
E["Email Service<br/>utils/emailService.js"]
end
subgraph "Models"
P["Product Model<br/>models/Product.js"]
O["Order Model<br/>models/Order.js"]
end
subgraph "Middleware"
A["Auth Middleware<br/>middleware/auth.js"]
AD["Admin Middleware<br/>middleware/adminAuth.js"]
end
S --> R1
S --> R2
S --> R3
R1 --> O
R2 --> P
R2 --> O
R3 --> P
R3 --> O
R1 --> A
R2 --> A
R2 --> AD
R3 --> A
E --> S
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [routes/payments.js:1-418](file://routes/payments.js#L1-L418)
- [routes/integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [routes/orders.js:1-356](file://routes/orders.js#L1-L356)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)
- [config.example.js:33-69](file://config.example.js#L33-L69)

## Core Components
- Payment Gateway Integration Endpoints: Stripe Payment Intent creation, Stripe Webhook, Iyzico payment creation, PayTR payment creation and callback, cash-on-delivery, bank transfer, installment options, and payment status checks.
- Marketplace Integration Endpoints: Product synchronization to Trendyol, N11, and Hepsiburada, marketplace order synchronization, and stock synchronization.
- Email Service: Nodemailer-based email service supporting Gmail/SMTP, template loading, bulk emails, and campaign emails.
- Authentication: JWT-based authentication and admin-only authorization for marketplace operations.

**Section sources**
- [routes/payments.js:10-418](file://routes/payments.js#L10-L418)
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)
- [utils/emailService.js:5-450](file://utils/emailService.js#L5-L450)
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Architecture Overview
The integrations API follows a layered architecture:
- HTTP Layer: Express routes handle requests and responses.
- Business Logic Layer: Route handlers orchestrate data mapping, external API calls, and model updates.
- Persistence Layer: Mongoose models manage product and order data.
- Utility Layer: Email service encapsulates email delivery and templating.
- Security Layer: Authentication and admin middleware enforce access control.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server"
participant Payments as "Payments Route"
participant Stripe as "Stripe API"
participant Orders as "Order Model"
Client->>Server : POST /api/payments/stripe/create-payment-intent
Server->>Payments : Authenticate & Validate
Payments->>Stripe : Create Payment Intent
Stripe-->>Payments : Payment Intent Response
Payments-->>Client : {clientSecret, paymentIntentId}
Client->>Server : POST /api/payments/stripe/webhook
Server->>Payments : Verify Signature
Payments->>Orders : Update Payment Status
Payments-->>Client : {received : true}
```

**Diagram sources**
- [routes/payments.js:11-89](file://routes/payments.js#L11-L89)
- [models/Order.js:18-33](file://models/Order.js#L18-L33)

## Detailed Component Analysis

### Payment Gateway Integration Endpoints

#### Stripe Integration
- Create Payment Intent: Requires authenticated user and order ID. Converts amount to smallest currency unit and attaches metadata for order/user tracking.
- Stripe Webhook: Validates webhook signature, handles payment success/failure events, and updates order payment status.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Payments as "Payments Route"
participant Stripe as "Stripe API"
participant Orders as "Order Model"
Client->>Payments : POST /api/payments/stripe/create-payment-intent
Payments->>Stripe : Create Payment Intent
Stripe-->>Payments : Payment Intent
Payments-->>Client : {clientSecret, paymentIntentId}
Client->>Payments : POST /api/payments/stripe/webhook
Payments->>Payments : Verify Signature
Payments->>Orders : Update Payment Status
Payments-->>Client : {received : true}
```

**Diagram sources**
- [routes/payments.js:11-89](file://routes/payments.js#L11-L89)
- [models/Order.js:18-33](file://models/Order.js#L18-L33)

**Section sources**
- [routes/payments.js:11-89](file://routes/payments.js#L11-L89)
- [config.example.js:34-38](file://config.example.js#L34-L38)

#### Iyzico Integration
- Create Payment: Builds Iyzico request payload from order and user data, simulates API call, and updates order upon success.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Payments as "Payments Route"
participant Orders as "Order Model"
Client->>Payments : POST /api/payments/iyzico/create-payment
Payments->>Payments : Build Iyzico Request
Payments->>Payments : Simulate API Call
Payments->>Orders : Update Payment Status
Payments-->>Client : {success, paymentId, status}
```

**Diagram sources**
- [routes/payments.js:92-204](file://routes/payments.js#L92-L204)
- [models/Order.js:18-33](file://models/Order.js#L18-L33)

**Section sources**
- [routes/payments.js:92-204](file://routes/payments.js#L92-L204)
- [config.example.js:39-43](file://config.example.js#L39-L43)

#### PayTR Integration
- Create Payment: Generates PayTR iframe parameters including HMAC token, basket items, and success/failure URLs.
- Callback: Processes PayTR callback, verifies status, and updates order payment status.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Payments as "Payments Route"
participant Orders as "Order Model"
Client->>Payments : POST /api/payments/paytr/create-payment
Payments->>Payments : Generate PayTR Params
Payments-->>Client : {success, paymentUrl, paytrParams}
Client->>Payments : POST /api/payments/paytr/callback
Payments->>Payments : Validate Status
Payments->>Orders : Update Payment Status
Payments-->>Client : OK
```

**Diagram sources**
- [routes/payments.js:207-280](file://routes/payments.js#L207-L280)
- [models/Order.js:18-33](file://models/Order.js#L18-L33)

**Section sources**
- [routes/payments.js:207-280](file://routes/payments.js#L207-L280)
- [config.example.js:44-48](file://config.example.js#L44-L48)

#### Additional Payment Methods
- Cash on Delivery: Confirms order with pending payment status.
- Bank Transfer: Provides bank details and sets order to pending.
- Installment Options: Returns calculated installment plans.
- Payment Status: Retrieves order payment status.

**Section sources**
- [routes/payments.js:283-409](file://routes/payments.js#L283-L409)

### Marketplace Integration Endpoints

#### Product Synchronization
- Trendyol Sync: Maps product data to Trendyol format, simulates API call, and updates marketplace identifiers.
- N11 Sync: Maps product data to N11 format, simulates API call, and updates marketplace identifiers.
- Hepsiburada Sync: Maps product data to Hepsiburada format, simulates API call, and updates marketplace identifiers.

```mermaid
flowchart TD
Start(["Start Sync"]) --> LoadProducts["Load Active Products"]
LoadProducts --> ForEach{"For Each Product"}
ForEach --> MapTrendyol["Map to Trendyol Format"]
MapTrendyol --> CallTrendyol["Simulate Trendyol API Call"]
CallTrendyol --> UpdateTrendyol["Update Product Marketplace Info"]
UpdateTrendyol --> NextProduct["Next Product"]
NextProduct --> ForEach
ForEach --> |Done| Results["Return Sync Results"]
Results --> End(["End"])
```

**Diagram sources**
- [routes/integrations.js:13-90](file://routes/integrations.js#L13-L90)
- [models/Product.js:41-57](file://models/Product.js#L41-L57)

**Section sources**
- [routes/integrations.js:13-235](file://routes/integrations.js#L13-L235)
- [config.example.js:52-69](file://config.example.js#L52-L69)

#### Marketplace Order Synchronization
- Sync Marketplace Orders: Aggregates simulated orders from Trendyol and N11, returning consolidated results.

**Section sources**
- [routes/integrations.js:404-447](file://routes/integrations.js#L404-L447)

#### Stock Synchronization
- Sync Stock: Iterates products with marketplace activation, simulates stock updates across platforms, and returns results.

**Section sources**
- [routes/integrations.js:449-513](file://routes/integrations.js#L449-L513)

### Email Service Configuration
- Transporter Setup: Supports Gmail service or custom SMTP configuration.
- Template Management: Loads HTML templates from filesystem with fallback to default templates.
- Email Operations: Sends welcome, order confirmation, shipping, password reset, cart abandonment, newsletter, campaign, dealer credentials, and test emails.
- Bulk Email Delivery: Sends emails to multiple recipients with rate limiting and detailed results.

**Section sources**
- [utils/emailService.js:5-450](file://utils/emailService.js#L5-L450)
- [config.example.js:24-31](file://config.example.js#L24-L31)

### Authentication and Authorization
- JWT Authentication: Extracts Bearer token, verifies JWT, loads user without password, and ensures active account.
- Admin Authorization: Ensures user role is admin for marketplace operations.

**Section sources**
- [middleware/auth.js:4-28](file://middleware/auth.js#L4-L28)
- [middleware/adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Dependency Analysis
- Payment routes depend on Stripe SDK and Order model.
- Marketplace routes depend on Product and Order models.
- Email service depends on Nodemailer and filesystem for templates.
- All integration routes use authentication middleware; marketplace routes additionally use admin middleware.

```mermaid
graph LR
Payments["Payments Route"] --> StripeSDK["Stripe SDK"]
Payments --> OrderModel["Order Model"]
Integrations["Integrations Route"] --> ProductModel["Product Model"]
Integrations --> OrderModel
EmailService["Email Service"] --> Nodemailer["Nodemailer"]
EmailService --> Templates["HTML Templates"]
AuthMW["Auth Middleware"] --> JWT["JWT"]
AdminMW["Admin Middleware"] --> RoleCheck["Role Check"]
```

**Diagram sources**
- [routes/payments.js:2-6](file://routes/payments.js#L2-L6)
- [routes/integrations.js:2-6](file://routes/integrations.js#L2-L6)
- [utils/emailService.js:1-4](file://utils/emailService.js#L1-L4)
- [middleware/auth.js:1-3](file://middleware/auth.js#L1-L3)
- [middleware/adminAuth.js:1-1](file://middleware/adminAuth.js#L1-L1)

**Section sources**
- [routes/payments.js:2-6](file://routes/payments.js#L2-L6)
- [routes/integrations.js:2-6](file://routes/integrations.js#L2-L6)
- [utils/emailService.js:1-4](file://utils/emailService.js#L1-L4)
- [middleware/auth.js:1-3](file://middleware/auth.js#L1-L3)
- [middleware/adminAuth.js:1-1](file://middleware/adminAuth.js#L1-L1)

## Performance Considerations
- Batch Processing: Marketplace sync endpoints iterate through products; consider pagination and batch updates for large datasets.
- External API Calls: Real-world integrations should implement retry logic, timeouts, and circuit breaker patterns.
- Email Delivery: Bulk email sending includes rate limiting; adjust delays and queue processing for higher throughput.
- Webhook Handling: Stripe webhook verification adds latency; ensure idempotent order updates to prevent duplicate processing.

## Troubleshooting Guide
- Authentication Failures: Ensure Authorization header contains a valid JWT and user is active.
- Admin Access Denied: Marketplace endpoints require admin role.
- Payment Webhook Issues: Verify Stripe webhook signature and endpoint URL configuration.
- PayTR Callback Validation: Implement token hash verification for security.
- Email Delivery Errors: Check SMTP/Gmail configuration and template availability.

**Section sources**
- [middleware/auth.js:8-27](file://middleware/auth.js#L8-L27)
- [middleware/adminAuth.js:7-14](file://middleware/adminAuth.js#L7-L14)
- [routes/payments.js:44-53](file://routes/payments.js#L44-L53)
- [routes/payments.js:253-279](file://routes/payments.js#L253-L279)
- [utils/emailService.js:13-33](file://utils/emailService.js#L13-L33)

## Conclusion
The integrations API provides a robust foundation for connecting with Stripe, Iyzico, PayTR, and major Turkish marketplace platforms. It includes comprehensive payment processing, order synchronization, stock updates, and email automation. Proper environment configuration, authentication, and error handling are essential for reliable third-party integrations.