# Order Processing

<cite>
**Referenced Files in This Document**
- [Order.js](file://models/Order.js)
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [orders.js](file://routes/orders.js)
- [payments.js](file://routes/payments.js)
- [shipping.js](file://routes/shipping.js)
- [admin.js](file://routes/admin.js)
- [emailService.js](file://utils/emailService.js)
- [socketManager.js](file://utils/socketManager.js)
- [auth.js](file://middleware/auth.js)
- [adminAuth.js](file://middleware/adminAuth.js)
- [OrderManagement.js](file://client/src/pages/Admin/components/OrderManagement.js)
- [Checkout.js](file://client/src/pages/Checkout.js)
- [README.md](file://README.md)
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
This document describes the order processing system with a focus on order lifecycle management, tracking, and fulfillment workflows. It covers order creation, status transitions, payment processing, shipping coordination, order history management, customer tracking, modification capabilities, and administrative workflows. It also documents the order model schema, implementation patterns for CRUD operations, email notifications, and integrations with payment providers and shipping carriers.

## Project Structure
The order processing system spans backend APIs, models, middleware, utilities, and basic frontend components:
- Models define the domain entities (Order, User, Product).
- Routes implement order lifecycle endpoints, payment processing, and shipping integrations.
- Utilities handle email notifications and real-time events.
- Middleware enforces authentication and admin authorization.
- Frontend pages demonstrate checkout and admin order listing.

```mermaid
graph TB
subgraph "Models"
M_Order["Order.js"]
M_User["User.js"]
M_Product["Product.js"]
end
subgraph "Routes"
R_Orders["routes/orders.js"]
R_Payments["routes/payments.js"]
R_Shipping["routes/shipping.js"]
R_Admin["routes/admin.js"]
end
subgraph "Utilities"
U_Email["utils/emailService.js"]
U_Socket["utils/socketManager.js"]
end
subgraph "Middleware"
MW_Auth["middleware/auth.js"]
MW_Admin["middleware/adminAuth.js"]
end
subgraph "Client"
C_Checkout["client/Checkout.js"]
C_OrderMgmt["client/Admin/OrderManagement.js"]
end
R_Orders --> M_Order
R_Orders --> M_User
R_Orders --> M_Product
R_Payments --> M_Order
R_Shipping --> M_Order
R_Admin --> M_Order
R_Orders --> U_Email
R_Orders --> U_Socket
R_Payments --> U_Email
R_Shipping --> U_Email
R_Orders --> MW_Auth
R_Payments --> MW_Auth
R_Shipping --> MW_Auth
R_Admin --> MW_Auth
R_Admin --> MW_Admin
C_Checkout --> R_Payments
C_OrderMgmt --> R_Admin
```

**Diagram sources**
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)

**Section sources**
- [README.md:166-200](file://README.md#L166-L200)

## Core Components
- Order model: central entity capturing items, pricing, taxes, shipping, addresses, status, and payment metadata.
- Order routes: customer and admin endpoints for listing, viewing, creating, canceling, tracking, invoicing, and reordering.
- Payment routes: Stripe, Iyzico, PayTR, cash-on-delivery, bank transfer, and installment options.
- Shipping routes: shipping cost calculation, carrier comparison, shipment creation, and tracking.
- Email service: order confirmation, shipping notification, and other marketing emails.
- Socket manager: real-time notifications to admins and users.
- Middleware: JWT-based auth and admin-only routes.

**Section sources**
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [socketManager.js:1-147](file://utils/socketManager.js#L1-L147)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Architecture Overview
The order lifecycle integrates customer actions, payment processing, inventory updates, and shipping coordination, with notifications and admin oversight.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Orders as "orders.js"
participant Products as "Product.js"
participant Users as "User.js"
participant Payments as "payments.js"
participant Shipping as "shipping.js"
participant Email as "emailService.js"
participant Socket as "socketManager.js"
Client->>Orders : POST /api/orders (items, addresses, method)
Orders->>Products : Validate stock and prices
Orders->>Orders : Compute totals (subtotal, tax, shipping)
Orders->>Orders : Save order (status=pending)
Orders->>Products : Deduct stock and increment soldCount
Orders->>Users : Increment totalSpent
Orders->>Socket : Emit new_order notification
Orders-->>Client : Order created
Client->>Payments : Create Payment Intent / Provider
Payments-->>Orders : Webhook/Payment callback updates paymentStatus/status
Orders->>Email : Send order confirmation
Orders->>Client : Track status
Admin->>Shipping : Compare shipping rates
Admin->>Shipping : Create shipment (tracking number)
Shipping-->>Orders : Update status=shipped
Orders->>Email : Send shipping notification
Orders->>Client : Track shipment
```

**Diagram sources**
- [orders.js:57-165](file://routes/orders.js#L57-L165)
- [payments.js:10-89](file://routes/payments.js#L10-L89)
- [shipping.js:66-181](file://routes/shipping.js#L66-L181)
- [emailService.js:174-233](file://utils/emailService.js#L174-L233)
- [socketManager.js:140-144](file://utils/socketManager.js#L140-L144)

## Detailed Component Analysis

### Order Model Schema
The Order model defines the complete order record, including identifiers, customer reference, items, pricing breakdown, addresses, payment metadata, shipping details, and timestamps.

```mermaid
erDiagram
ORDER {
string orderNumber
objectid user
array items
number subtotal
number tax
number shipping
number discount
number total
string currency
enum status
enum paymentStatus
string paymentMethod
string paymentDetails_transactionId
string paymentDetails_provider
number paymentDetails_installments
string shippingAddress_firstName
string shippingAddress_lastName
string shippingAddress_company
string shippingAddress_address
string shippingAddress_city
string shippingAddress_district
string shippingAddress_postalCode
string shippingAddress_country
string shippingAddress_phone
string billingAddress_firstName
string billingAddress_lastName
string billingAddress_company
string billingAddress_address
string billingAddress_city
string billingAddress_district
string billingAddress_postalCode
string billingAddress_country
string billingAddress_phone
string billingAddress_taxNumber
string billingAddress_taxOffice
string shippingMethod
string trackingNumber
datetime estimatedDelivery
string notes
datetime createdAt
datetime updatedAt
}
PRODUCT ||--o{ ORDER_ITEMS : "contains"
USER ||--o{ ORDER : "places"
```

**Diagram sources**
- [Order.js:3-64](file://models/Order.js#L3-L64)

Key behaviors:
- Auto-generates orderNumber before save.
- Status defaults to pending; paymentStatus defaults to pending.
- Items include product reference, quantity, unit price, and variant.
- Addresses support separate shipping and billing with tax fields.

**Section sources**
- [Order.js:1-74](file://models/Order.js#L1-L74)

### Order Lifecycle and Workflows
- Creation: Validates products and stock, computes pricing with optional dealer discounts, persists order, updates inventory, and notifies admins.
- Tracking: Returns orderNumber, status, trackingNumber, estimatedDelivery, and a timeline of status steps.
- Invoice: Generates a structured invoice payload for the order.
- Reorder: Checks availability and returns items eligible for reordering.
- Cancellation: Allows customers to cancel pending orders, restoring stock.

```mermaid
flowchart TD
Start(["Customer submits order"]) --> Validate["Validate products and stock"]
Validate --> Pricing["Compute subtotal, tax, shipping, total"]
Pricing --> Persist["Persist order (status=pending)"]
Persist --> Inventory["Deduct stock and increment soldCount"]
Inventory --> Spend["Increment user totalSpent"]
Spend --> Notify["Send admin notification via socket"]
Notify --> Payment["Proceed to payment"]
Payment --> Paid{"Payment succeeded?"}
Paid --> |Yes| Confirm["Set paymentStatus=paid, status=confirmed"]
Paid --> |No| Fail["Set paymentStatus=failed"]
Confirm --> EmailConfirm["Send order confirmation email"]
Confirm --> Shipment["Admin creates shipment"]
Shipment --> Ship["Update status=shipped, set tracking"]
Ship --> EmailShip["Send shipping email"]
Ship --> Track["Customer tracks order"]
Fail --> End
Track --> End(["End"])
```

**Diagram sources**
- [orders.js:57-165](file://routes/orders.js#L57-L165)
- [payments.js:55-86](file://routes/payments.js#L55-L86)
- [shipping.js:123-181](file://routes/shipping.js#L123-L181)
- [emailService.js:174-233](file://utils/emailService.js#L174-L233)
- [socketManager.js:140-144](file://utils/socketManager.js#L140-L144)

**Section sources**
- [orders.js:8-33](file://routes/orders.js#L8-L33)
- [orders.js:35-55](file://routes/orders.js#L35-L55)
- [orders.js:57-165](file://routes/orders.js#L57-L165)
- [orders.js:167-208](file://routes/orders.js#L167-L208)
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [orders.js:270-311](file://routes/orders.js#L270-L311)
- [orders.js:313-354](file://routes/orders.js#L313-L354)

### Payment Processing Integrations
- Stripe: Creates PaymentIntent, listens to webhooks to update paymentStatus and order status.
- Iyzico: Builds a payment request payload and simulates a response to confirm payment.
- PayTR: Generates a secure tokenized payment URL and handles callbacks to update status.
- Cash on Delivery: Confirms order with pending paymentStatus.
- Bank Transfer: Sets pending status and returns bank details for manual completion.
- Installment Options: Returns interest-based installment plans for a given amount.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Payments as "payments.js"
participant Stripe as "Stripe API"
participant Orders as "Order.js"
participant Email as "emailService.js"
Client->>Payments : POST /api/payments/stripe/create-payment-intent
Payments->>Stripe : Create PaymentIntent
Stripe-->>Payments : client_secret
Payments-->>Client : {clientSecret, paymentIntentId}
Stripe-->>Payments : Webhook payment_intent.succeeded
Payments->>Orders : Update paymentStatus=paid, status=confirmed
Payments->>Email : Send order confirmation
Payments-->>Stripe : Acknowledge
```

**Diagram sources**
- [payments.js:10-41](file://routes/payments.js#L10-L41)
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [emailService.js:174-201](file://utils/emailService.js#L174-L201)

Additional payment flows:
- Iyzico: Builds basket and buyer info, simulates response, updates order.
- PayTR: Generates tokenized URL and callback handler.
- COD and Bank Transfer: Set appropriate statuses and provide instructions.

**Section sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [payments.js:206-280](file://routes/payments.js#L206-L280)
- [payments.js:282-311](file://routes/payments.js#L282-L311)
- [payments.js:313-359](file://routes/payments.js#L313-L359)
- [payments.js:361-409](file://routes/payments.js#L361-L409)

### Shipping Coordination and Tracking
- Cost Calculation: Computes shipping costs per carrier based on weight/volume/value and destination.
- Carrier Comparison: Compares multiple carriers and recommends the cheapest option.
- Shipment Creation: Generates tracking numbers and sets order status to shipped.
- Tracking Lookup: Retrieves live tracking data for a given tracking number.

```mermaid
sequenceDiagram
participant Admin as "Admin"
participant Shipping as "shipping.js"
participant Orders as "Order.js"
participant Email as "emailService.js"
Admin->>Shipping : POST /api/shipping/create-shipment {orderId, cargoCompany}
Shipping->>Orders : Find order
Shipping->>Shipping : Generate trackingNumber and estimate delivery
Shipping->>Orders : Update shipping fields and status=shipped
Orders-->>Admin : Success response
Orders->>Email : Send shipping notification
```

**Diagram sources**
- [shipping.js:123-181](file://routes/shipping.js#L123-L181)
- [emailService.js:203-233](file://utils/emailService.js#L203-L233)

**Section sources**
- [shipping.js:9-121](file://routes/shipping.js#L9-L121)
- [shipping.js:183-246](file://routes/shipping.js#L183-L246)

### Order History Management and Customer Tracking
- Customer order listing with pagination and optional status filtering.
- Individual order retrieval with populated product and user details.
- Order tracking timeline with localized status labels and dates.
- Invoice generation endpoint returning structured invoice data.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Orders as "orders.js"
Client->>Orders : GET /api/orders?page&limit&status
Orders-->>Client : Paginated orders with items and user
Client->>Orders : GET /api/orders/ : id
Orders-->>Client : Populated order details
Client->>Orders : GET /api/orders/ : id/tracking
Orders-->>Client : Timeline with status steps
Client->>Orders : GET /api/orders/ : id/invoice
Orders-->>Client : Invoice payload
```

**Diagram sources**
- [orders.js:8-33](file://routes/orders.js#L8-L33)
- [orders.js:35-55](file://routes/orders.js#L35-L55)
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [orders.js:270-311](file://routes/orders.js#L270-L311)

**Section sources**
- [orders.js:8-33](file://routes/orders.js#L8-L33)
- [orders.js:35-55](file://routes/orders.js#L35-L55)
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [orders.js:270-311](file://routes/orders.js#L270-L311)

### Admin Order Management
- Admin dashboard statistics and recent orders aggregation.
- Admin order listing with filters by status, date range, and search.
- Admin updates order status, tracking number, and notes.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant AdminRoute as "admin.js"
participant Orders as "Order.js"
Admin->>AdminRoute : GET /api/admin/orders?page&status&dateFrom&dateTo&search
AdminRoute->>Orders : Query with filters and populate
AdminRoute-->>Admin : Orders list with pagination
Admin->>AdminRoute : PUT /api/admin/orders/ : id/status {status, trackingNumber, notes}
AdminRoute->>Orders : Update order fields
AdminRoute-->>Admin : Updated order
```

**Diagram sources**
- [admin.js:165-223](file://routes/admin.js#L165-L223)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [admin.js:19-73](file://routes/admin.js#L19-L73)
- [admin.js:165-223](file://routes/admin.js#L165-L223)

### Implementation Patterns
- Order CRUD:
  - Create: Validate items, compute totals, persist order, update inventory and user spending, emit notifications.
  - Read: Paginated listing, single order detail, tracking, invoice.
  - Update: Admin updates status/tracking/notes; customer cancel pending order.
- Email Notifications:
  - Order confirmation and shipping notifications use templated HTML with variable substitution.
- Real-time Notifications:
  - Socket helpers broadcast admin notifications and stock/product updates.
- Security:
  - JWT auth middleware validates tokens and user activity; admin middleware restricts sensitive routes.

**Section sources**
- [orders.js:57-165](file://routes/orders.js#L57-L165)
- [orders.js:167-208](file://routes/orders.js#L167-L208)
- [emailService.js:174-233](file://utils/emailService.js#L174-L233)
- [socketManager.js:140-144](file://utils/socketManager.js#L140-L144)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### Frontend Integration Notes
- Checkout page demonstrates a payment form layout.
- Admin order listing page shows a table of orders with status and actions.

**Section sources**
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)

## Dependency Analysis
The order system exhibits clear separation of concerns:
- Routes depend on models for persistence and on utilities for notifications.
- Payment and shipping routes depend on external provider integrations.
- Admin routes depend on order aggregation and population.
- Middleware ensures proper authorization for protected endpoints.

```mermaid
graph LR
Orders["routes/orders.js"] --> OrderModel["models/Order.js"]
Orders --> UserModel["models/User.js"]
Orders --> ProductModel["models/Product.js"]
Orders --> Email["utils/emailService.js"]
Orders --> Socket["utils/socketManager.js"]
Payments["routes/payments.js"] --> OrderModel
Payments --> Email
Shipping["routes/shipping.js"] --> OrderModel
Shipping --> Email
Admin["routes/admin.js"] --> OrderModel
Admin --> UserModel
Auth["middleware/auth.js"] --> Orders
Auth --> Payments
Auth --> Shipping
AdminMW["middleware/adminAuth.js"] --> Admin
```

**Diagram sources**
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)
- [admin.js:1-11](file://routes/admin.js#L1-L11)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

**Section sources**
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)
- [admin.js:1-11](file://routes/admin.js#L1-L11)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Performance Considerations
- Populate queries: Using populate on items.product and user can increase response size; consider lazy loading or pagination to reduce payload.
- Bulk operations: Admin bulk import/update endpoints leverage batch inserts and updates; ensure proper indexing on frequently queried fields.
- Webhooks: Stripe webhook handling should be idempotent and resilient to retries; cache order IDs to avoid duplicate updates.
- Shipping calculations: Carrier comparisons compute totals for multiple providers; consider caching results for repeated requests.
- Email throughput: Bulk email sending includes rate limiting; adjust delays for higher throughput environments.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures: Ensure Authorization header contains a valid JWT; inactive accounts are rejected.
- Order not found: Verify order ID and ownership; admin access required for cross-user operations.
- Payment webhook errors: Confirm webhook secret and signature verification; inspect event types handled.
- Shipping tracking not found: Confirm tracking number exists and belongs to a known carrier; fallback tracking data is simulated.
- Email delivery failures: Review SMTP configuration and template loading; check rate limits and error logs.

**Section sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [orders.js:35-55](file://routes/orders.js#L35-L55)
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [shipping.js:183-246](file://routes/shipping.js#L183-L246)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)

## Conclusion
The order processing system provides a robust foundation for managing the complete order lifecycle, integrating payment providers and shipping carriers while maintaining clear audit trails and customer/admin visibility. The modular design enables straightforward extension for additional payment methods, shipping providers, and notification channels.

## Appendices

### Order Status and Payment Status Enumerations
- Order status: pending, confirmed, processing, shipped, delivered, cancelled, refunded.
- Payment status: pending, paid, failed, refunded.

**Section sources**
- [Order.js:18-27](file://models/Order.js#L18-L27)

### Email Templates Overview
- Order confirmation and shipping notification templates are loaded dynamically with variable substitution.

**Section sources**
- [emailService.js:174-233](file://utils/emailService.js#L174-L233)