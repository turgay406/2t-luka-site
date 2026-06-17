# Order Management

<cite>
**Referenced Files in This Document**
- [Order.js](file://models/Order.js)
- [orders.js](file://routes/orders.js)
- [analytics.js](file://routes/analytics.js)
- [shipping.js](file://routes/shipping.js)
- [payments.js](file://routes/payments.js)
- [emailService.js](file://utils/emailService.js)
- [socketManager.js](file://utils/socketManager.js)
- [server.js](file://server.js)
- [OrderManagement.js](file://client/src/pages/Admin/components/OrderManagement.js)
- [AdminPanel.js](file://client/src/pages/Admin/AdminPanel.js)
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
This document explains the order management system for a complete order lifecycle: creation, processing, tracking, fulfillment, and analytics. It covers workflows for order filtering, search, batch operations, customer order history, modifications, cancellations, shipping management, payment reconciliation, automation, notifications, and integration with shipping providers. The backend is implemented with Express and MongoDB/Mongoose, while the frontend provides administrative views for order oversight.

## Project Structure
The order management system spans backend routes, models, utilities, and frontend admin components:
- Backend routes define order APIs, analytics, shipping, and payments.
- The Order model defines the schema and pre-save hooks for order number generation.
- Utilities implement email notifications and real-time updates via Socket.IO.
- Frontend admin components present order lists and dashboards.

```mermaid
graph TB
subgraph "Backend"
S["server.js"]
R1["routes/orders.js"]
R2["routes/analytics.js"]
R3["routes/shipping.js"]
R4["routes/payments.js"]
M1["models/Order.js"]
U1["utils/emailService.js"]
U2["utils/socketManager.js"]
end
subgraph "Frontend Admin"
A1["client/src/pages/Admin/AdminPanel.js"]
A2["client/src/pages/Admin/components/OrderManagement.js"]
end
S --> R1
S --> R2
S --> R3
S --> R4
R1 --> M1
R3 --> M1
R4 --> M1
R1 --> U2
R3 --> U1
R4 --> U1
A1 --> A2
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)

## Core Components
- Order model: Defines order schema, status enums, payment status, shipping/billing addresses, and automatic order number generation.
- Orders route: Handles customer order history, single order retrieval, order creation with stock checks and pricing, cancellation, tracking timeline, invoice generation, and reordering.
- Analytics route: Provides overview statistics, sales trends, top products, category performance, and customer analysis.
- Payments route: Integrates Stripe, Iyzico, PayTR, cash-on-delivery, bank transfer, installment options, and payment status checks.
- Shipping route: Calculates shipping costs across multiple carriers, compares rates, creates shipments, and tracks packages.
- Email service: Sends order confirmation, shipping, and cart abandonment emails.
- Socket manager: Manages real-time notifications and admin alerts.

**Section sources**
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

## Architecture Overview
The system follows a layered architecture:
- Presentation: Admin panel renders order lists and dashboards.
- Application: Express routes orchestrate business logic.
- Domain: Mongoose models encapsulate order data and lifecycle.
- Infrastructure: Utilities handle email and real-time notifications.

```mermaid
graph TB
UI["Admin UI<br/>AdminPanel.js / OrderManagement.js"]
API["Express Routes<br/>orders.js / analytics.js / shipping.js / payments.js"]
MODEL["Mongoose Model<br/>Order.js"]
EMAIL["Email Service<br/>emailService.js"]
SOCKET["Socket Manager<br/>socketManager.js"]
UI --> API
API --> MODEL
API --> EMAIL
API --> SOCKET
```

**Diagram sources**
- [AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)

## Detailed Component Analysis

### Order Lifecycle and Workflows
- Creation: Validates products and stock, computes pricing with optional dealer discounts, persists order, updates inventory, increments user spending, and emits admin notifications.
- Status tracking: Returns a timeline of statuses with completion flags and timestamps.
- Cancellation: Allows only pending orders to be canceled; restocks items and decrements sold counts.
- Reorder: Allows customers to repeat past orders after availability checks.
- Invoice: Generates a structured invoice payload for PDF creation.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Orders as "orders.js"
participant Product as "Product Model"
participant User as "User Model"
participant Email as "emailService.js"
participant Socket as "socketManager.js"
Client->>Orders : POST /api/orders
Orders->>Product : Validate stock and prices
Orders->>Orders : Compute subtotal/tax/shipping/total
Orders->>Orders : Save order
Orders->>Product : Decrement stock and increment soldCount
Orders->>User : Increment totalSpent
Orders->>Socket : sendAdminNotification(new_order)
Orders-->>Client : {message, order}
Note over Orders,Email : On payment success, order is confirmed and shipped notifications are sent
```

**Diagram sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [emailService.js:174-233](file://utils/emailService.js#L174-L233)
- [socketManager.js:122-144](file://utils/socketManager.js#L122-L144)

**Section sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [orders.js:167-208](file://routes/orders.js#L167-L208)
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [orders.js:313-354](file://routes/orders.js#L313-L354)
- [orders.js:270-311](file://routes/orders.js#L270-L311)

### Order Filtering, Search, and Batch Operations
- Filtering: Retrieve current user’s orders with pagination and optional status filter.
- Search: Not implemented in the provided routes; consider adding text search on orderNumber or product names.
- Batch operations: Not implemented; could be added via bulk endpoints for status updates or exports.

```mermaid
flowchart TD
Start(["GET /api/orders"]) --> Parse["Parse query params<br/>page, limit, status"]
Parse --> Build["Build filter query<br/>user + optional status"]
Build --> Populate["Populate items/product and sort by createdAt desc"]
Populate --> Paginate["Apply limit/skip for pagination"]
Paginate --> Count["Count total matching documents"]
Count --> Respond["Return orders + pagination metadata"]
```

**Diagram sources**
- [orders.js:8-33](file://routes/orders.js#L8-L33)

**Section sources**
- [orders.js:8-33](file://routes/orders.js#L8-L33)

### Customer Order History and Modification Procedures
- History: Current user can list orders and view details; admins can view any order.
- Modification: Not implemented; would require controlled mutation endpoints with validation and audit logs.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Orders as "orders.js"
Client->>Orders : GET /api/orders
Orders-->>Client : Orders list (paginated)
Client->>Orders : GET /api/orders/ : id
Orders-->>Client : Order details (with population)
```

**Diagram sources**
- [orders.js:8-55](file://routes/orders.js#L8-L55)

**Section sources**
- [orders.js:8-55](file://routes/orders.js#L8-L55)

### Cancellation Workflow
- Validation: Only pending orders can be canceled.
- Effects: Restock items and adjust sold counts.

```mermaid
flowchart TD
Start(["PUT /api/orders/:id/cancel"]) --> Find["Find order by ID"]
Find --> Exists{"Order exists?"}
Exists -- No --> NotFound["404 Not Found"]
Exists -- Yes --> Owner{"Owner or Admin?"}
Owner -- No --> Forbidden["403 Forbidden"]
Owner -- Yes --> Status{"Status == pending?"}
Status -- No --> BadReq["400 Bad Request"]
Status -- Yes --> Cancel["Set status = cancelled"]
Cancel --> Restock["Restock items and decrement soldCount"]
Restock --> Done["200 OK with updated order"]
```

**Diagram sources**
- [orders.js:167-208](file://routes/orders.js#L167-L208)

**Section sources**
- [orders.js:167-208](file://routes/orders.js#L167-L208)

### Tracking Timeline and Fulfillment Coordination
- Timeline: Returns a structured timeline with labels and completion flags.
- Fulfillment: Shipment creation sets shipping company, tracking number, estimated delivery, and updates order status to shipped.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Orders as "orders.js"
participant Shipping as "shipping.js"
Client->>Orders : GET /api/orders/ : id/tracking
Orders-->>Client : Timeline with status and dates
Client->>Shipping : POST /api/shipping/create-shipment
Shipping->>Orders : Update shipping fields and status
Shipping-->>Client : {trackingNumber, estimatedDelivery}
```

**Diagram sources**
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)

**Section sources**
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)

### Payment Reconciliation and Methods
- Stripe: Creates PaymentIntent and handles webhooks to update paymentStatus and order status.
- Iyzico: Builds payment request and updates order on success.
- PayTR: Generates iframe URL and processes callbacks.
- Cash on delivery and bank transfer: Set appropriate statuses and payment methods.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Payments as "payments.js"
participant Stripe as "Stripe API"
participant Orders as "Order Model"
Client->>Payments : POST /api/payments/stripe/create-payment-intent
Payments->>Stripe : Create PaymentIntent
Stripe-->>Payments : clientSecret + paymentIntentId
Payments-->>Client : {clientSecret, paymentIntentId}
Stripe-->>Payments : Webhook (payment_intent.succeeded/failed)
Payments->>Orders : Update paymentStatus/status/paymentDetails
```

**Diagram sources**
- [payments.js:10-89](file://routes/payments.js#L10-L89)
- [Order.js:18-33](file://models/Order.js#L18-L33)

**Section sources**
- [payments.js:10-89](file://routes/payments.js#L10-L89)
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [payments.js:206-280](file://routes/payments.js#L206-L280)
- [payments.js:282-311](file://routes/payments.js#L282-L311)
- [payments.js:361-409](file://routes/payments.js#L361-L409)

### Shipping Management and Carrier Integration
- Cost calculation: Computes costs per carrier based on weight/value and destination.
- Comparison: Compares rates across carriers and recommends the cheapest.
- Creation: Generates tracking numbers and updates order and shipping fields.
- Tracking: Queries carrier-specific tracking endpoints and returns history.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Shipping as "shipping.js"
participant Orders as "Order Model"
Client->>Shipping : POST /api/shipping/calculate-shipping
Shipping-->>Client : Costs per carrier
Client->>Shipping : POST /api/shipping/compare-shipping
Shipping-->>Client : Sorted options with recommended
Client->>Shipping : POST /api/shipping/create-shipment
Shipping->>Orders : Update shipping fields and status
Shipping-->>Client : {trackingNumber, estimatedDelivery}
Client->>Shipping : GET /api/shipping/track/ : trackingNumber
Shipping-->>Client : Tracking history and status
```

**Diagram sources**
- [shipping.js:9-121](file://routes/shipping.js#L9-L121)
- [shipping.js:124-246](file://routes/shipping.js#L124-L246)

**Section sources**
- [shipping.js:9-121](file://routes/shipping.js#L9-L121)
- [shipping.js:124-246](file://routes/shipping.js#L124-L246)

### Order Analytics
- Overview: Revenue, orders, customers, products, growth metrics.
- Sales trends: Daily revenue and order counts over a period.
- Top products: Aggregated by quantity sold and revenue.
- Category performance: Revenue and units per category.
- Customer analysis: New vs returning customers, top spenders, city distribution.

```mermaid
flowchart TD
Start(["GET /api/analytics/*"]) --> Metrics["Compute aggregates via aggregation pipeline"]
Metrics --> Format["Format response with computed fields"]
Format --> Return["Return analytics data"]
```

**Diagram sources**
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [analytics.js:87-110](file://routes/analytics.js#L87-L110)
- [analytics.js:113-143](file://routes/analytics.js#L113-L143)
- [analytics.js:146-183](file://routes/analytics.js#L146-L183)
- [analytics.js:186-277](file://routes/analytics.js#L186-L277)

**Section sources**
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [analytics.js:87-110](file://routes/analytics.js#L87-L110)
- [analytics.js:113-143](file://routes/analytics.js#L113-L143)
- [analytics.js:146-183](file://routes/analytics.js#L146-L183)
- [analytics.js:186-277](file://routes/analytics.js#L186-L277)

### Automation, Notifications, and Admin Views
- Real-time notifications: Socket events for admin alerts and user notifications.
- Email automation: Order confirmation and shipping notifications.
- Admin UI: Navigation and placeholder order table; integrates with analytics and dashboard endpoints.

```mermaid
sequenceDiagram
participant Orders as "orders.js"
participant Socket as "socketManager.js"
participant Email as "emailService.js"
participant UI as "Admin UI"
Orders->>Socket : sendAdminNotification(new_order)
Socket-->>UI : Emit admin_notification
Orders->>Email : sendOrderConfirmationEmail(order, user)
Orders->>Email : sendShippingEmail(order, user)
```

**Diagram sources**
- [orders.js:152-160](file://routes/orders.js#L152-L160)
- [socketManager.js:122-129](file://utils/socketManager.js#L122-L129)
- [emailService.js:174-233](file://utils/emailService.js#L174-L233)
- [AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)

**Section sources**
- [orders.js:152-160](file://routes/orders.js#L152-L160)
- [socketManager.js:122-129](file://utils/socketManager.js#L122-L129)
- [emailService.js:174-233](file://utils/emailService.js#L174-L233)
- [AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)

## Dependency Analysis
- Orders route depends on Product and User models for validation and user stats.
- Shipping route depends on Order model for retrieving shipping context and updating fields.
- Payments route depends on Stripe SDK and Order model for reconciliation.
- Email and Socket utilities are consumed by routes to automate notifications.
- Frontend admin components depend on backend endpoints for data.

```mermaid
graph LR
Orders["routes/orders.js"] --> OrderModel["models/Order.js"]
Orders --> ProductModel["models/Product.js"]
Orders --> UserModel["models/User.js"]
Orders --> SocketUtil["utils/socketManager.js"]
Orders --> EmailUtil["utils/emailService.js"]
Shipping["routes/shipping.js"] --> OrderModel
Payments["routes/payments.js"] --> OrderModel
Payments --> StripeSDK["Stripe SDK"]
AdminUI["client/AdminPanel.js"] --> Orders
AdminUI --> Analytics["routes/analytics.js"]
```

**Diagram sources**
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [analytics.js:1-7](file://routes/analytics.js#L1-L7)

**Section sources**
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [AdminPanel.js:1-208](file://client/src/pages/Admin/AdminPanel.js#L1-L208)
- [analytics.js:1-7](file://routes/analytics.js#L1-L7)

## Performance Considerations
- Pagination: Use limit/skip for order listings to avoid large payloads.
- Population: Populate only necessary fields to reduce query overhead.
- Aggregation: Analytics rely on aggregation pipelines; ensure proper indexing on frequently filtered fields (createdAt, status, user).
- Email/Sockets: Batch notifications and throttle email sending to prevent rate limits.

## Troubleshooting Guide
- Authentication errors: Ensure JWT is passed for protected endpoints.
- Stock validation failures: Verify product existence and sufficient stock before order creation.
- Payment reconciliation: Confirm webhook signatures and handle retries for failed events.
- Shipping tracking: Validate tracking number lookup against stored carrier and order.

**Section sources**
- [orders.js:8-55](file://routes/orders.js#L8-L55)
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [shipping.js:184-246](file://routes/shipping.js#L184-L246)

## Conclusion
The order management system provides a robust foundation for order lifecycle administration with clear separation of concerns across backend routes, models, and utilities. It supports essential workflows such as order creation, tracking, cancellation, payment reconciliation, and shipping coordination. Extending the system with search, batch operations, and modification endpoints would further enhance operational efficiency. The integration of email and real-time notifications improves customer and admin experiences.