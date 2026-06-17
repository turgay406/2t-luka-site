# Order Processing API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [orders.js](file://routes/orders.js)
- [payments.js](file://routes/payments.js)
- [shipping.js](file://routes/shipping.js)
- [auth.js](file://middleware/auth.js)
- [adminAuth.js](file://middleware/adminAuth.js)
- [Order.js](file://models/Order.js)
- [Product.js](file://models/Product.js)
- [User.js](file://models/User.js)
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
This document provides comprehensive API documentation for order processing endpoints. It covers order creation, modification, cancellation, and status tracking. It also documents payment integration callbacks, shipping coordination, and fulfillment workflows. Request schemas for order placement, address management, payment processing, and order history retrieval are included. Examples demonstrate order status updates, refund processing, and customer notification triggers. The document addresses order validation, inventory deduction, and error handling patterns.

## Project Structure
The order processing system is implemented as a modular Express.js application with dedicated routes for orders, payments, and shipping, backed by Mongoose models. Authentication and authorization middleware protect endpoints and enforce role-based access.

```mermaid
graph TB
Client["Client Application"] --> API["Express Server"]
API --> OrdersRoute["/api/orders"]
API --> PaymentsRoute["/api/payments"]
API --> ShippingRoute["/api/shipping"]
OrdersRoute --> OrderModel["Order Model"]
PaymentsRoute --> OrderModel
ShippingRoute --> OrderModel
OrdersRoute --> ProductModel["Product Model"]
OrdersRoute --> UserModel["User Model"]
API --> AuthMW["Auth Middleware"]
API --> AdminAuthMW["Admin Auth Middleware"]
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)

## Core Components
- Orders route: Handles order lifecycle operations including creation, retrieval, cancellation, tracking, invoice generation, and reordering.
- Payments route: Integrates Stripe, Iyzico, PayTR, cash-on-delivery, and bank transfer methods, including webhooks and status checks.
- Shipping route: Provides shipping cost calculation, comparison across carriers, shipment creation, and tracking.
- Models: Define data structures for orders, products, and users, including enums for statuses and embedded address/payment details.
- Middleware: Enforces JWT-based authentication and admin-only access for administrative shipping operations.

**Section sources**
- [orders.js:8-356](file://routes/orders.js#L8-L356)
- [payments.js:10-418](file://routes/payments.js#L10-L418)
- [shipping.js:9-503](file://routes/shipping.js#L9-L503)
- [Order.js:3-74](file://models/Order.js#L3-L74)
- [Product.js:3-71](file://models/Product.js#L3-L71)
- [User.js:4-62](file://models/User.js#L4-L62)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Architecture Overview
The order processing architecture integrates three primary domains:
- Order Management: Creates orders, validates inventory, calculates pricing, and manages lifecycle states.
- Payment Processing: Supports multiple providers with provider-specific flows and webhooks for asynchronous status updates.
- Shipping Coordination: Calculates costs, compares carriers, creates shipments, and tracks packages.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Orders as "Orders Route"
participant Products as "Product Model"
participant Users as "User Model"
participant Payments as "Payments Route"
participant Shipping as "Shipping Route"
participant Stripe as "Stripe Provider"
participant Iyzico as "Iyzico Provider"
participant PayTR as "PayTR Provider"
Client->>Orders : POST /api/orders
Orders->>Products : Validate stock and prices
Orders->>Orders : Calculate totals and taxes
Orders->>Users : Update total spent
Orders-->>Client : Created order
Client->>Payments : Create Payment Intent (Stripe)
Payments->>Stripe : Create Payment Intent
Stripe-->>Payments : Client secret
Payments-->>Client : Payment intent details
Stripe-->>Payments : Webhook (payment_intent.succeeded/failed)
Payments->>Orders : Update paymentStatus/status
Client->>Orders : PUT /api/orders/ : id/cancel
Orders->>Products : Restore stock
Client->>Shipping : POST /api/shipping/create-shipment
Shipping->>Orders : Update tracking and status
Shipping-->>Client : Tracking info
```

**Diagram sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:11-89](file://routes/payments.js#L11-L89)
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)

## Detailed Component Analysis

### Orders API
Endpoints for order lifecycle management:
- GET /api/orders: Retrieve paginated orders for the authenticated user, filterable by status.
- GET /api/orders/:id: Fetch a single order with populated items and user details; enforces ownership or admin access.
- POST /api/orders: Create a new order with validation, pricing calculation, tax, shipping cost, and inventory deduction.
- PUT /api/orders/:id/cancel: Cancel an order if eligible; restores inventory.
- GET /api/orders/:id/tracking: Track order status with a timeline for the order lifecycle.
- GET /api/orders/:id/invoice: Generate an invoice payload for the order.
- POST /api/orders/:id/reorder: Prepare items for reordering with availability checks.

Request schema for order creation:
- items: Array of objects containing product identifier, quantity, and optional variant.
- shippingAddress: Full address details (first name, last name, company, address, city, district, postal code, country, phone).
- billingAddress: Full address details plus tax number and tax office.
- paymentMethod: Selected payment method identifier.
- shippingMethod: Chosen shipping method.
- notes: Optional order notes.

Validation and inventory logic:
- Validates product existence and stock availability before order creation.
- Applies dealer pricing rules if applicable.
- Deducts stock and increments sold count upon successful order creation.
- Updates user total spent.

Cancellation logic:
- Allows cancellation only for pending orders.
- Restores stock and adjusts sold counts.

Tracking timeline:
- Provides a structured timeline with completion flags and timestamps for each lifecycle stage.

Invoice payload:
- Includes order number, date, customer details, billing address, line items with totals, and financial breakdown.

Reorder preparation:
- Checks product availability and stock to determine which items can be reordered.

**Section sources**
- [orders.js:9-356](file://routes/orders.js#L9-L356)
- [Order.js:3-64](file://models/Order.js#L3-L64)
- [Product.js:3-40](file://models/Product.js#L3-L40)
- [User.js:4-48](file://models/User.js#L4-L48)

### Payments API
Endpoints for payment processing and status management:
- POST /api/payments/stripe/create-payment-intent: Create a Stripe PaymentIntent linked to an order.
- POST /api/payments/stripe/webhook: Handle Stripe webhook events to update payment and order status.
- POST /api/payments/iyzico/create-payment: Process Iyzico payment (simulation) and update order accordingly.
- POST /api/payments/paytr/create-payment: Generate PayTR iframe parameters and redirect URLs.
- POST /api/payments/paytr/callback: Handle PayTR callback to update payment status.
- POST /api/payments/cash-on-delivery: Confirm order with cash-on-delivery payment method.
- POST /api/payments/bank-transfer: Prepare bank transfer instructions and set order status to pending.
- GET /api/payments/installment-options/:amount: Retrieve installment options for a given amount.
- GET /api/payments/status/:orderId: Check current payment status for an order.

Stripe integration:
- Creates PaymentIntent with amount and currency, attaches metadata for orderId and userId.
- Webhook handles payment_intent.succeeded and payment_intent.payment_failed to update order paymentStatus and status.

Iyzico integration:
- Builds a payment request payload with buyer, shipping, billing, and basket items.
- Updates order paymentStatus and status upon successful payment simulation.

PayTR integration:
- Generates secure token for iframe usage and returns payment URL and parameters.
- Processes callback to update order paymentStatus based on success/failure.

Cash-on-delivery and bank transfer:
- Confirms order with appropriate status transitions and sets payment method.

Installment options:
- Returns fixed installment plans with rates and monthly amounts.

Payment status check:
- Returns current paymentStatus, method, and details for an order.

**Section sources**
- [payments.js:10-418](file://routes/payments.js#L10-L418)
- [Order.js:23-33](file://models/Order.js#L23-L33)

### Shipping API
Endpoints for shipping coordination:
- POST /api/shipping/calculate-shipping: Compute shipping cost for selected carrier with item weights, volumes, and values.
- POST /api/shipping/compare-shipping: Compare shipping costs across multiple carriers and recommend the cheapest option.
- POST /api/shipping/create-shipment: Create a shipment for an order via a chosen carrier; updates tracking number, estimated delivery, and status.
- GET /api/shipping/track/:trackingNumber: Track a shipment by tracking number across supported carriers.

Carrier-specific calculations and tracking:
- Implements carrier-specific pricing formulas and features.
- Generates tracking numbers and estimated delivery dates.
- Provides tracking history and current status for each carrier.

Administrative access:
- Requires admin authentication for shipment creation.

**Section sources**
- [shipping.js:9-503](file://routes/shipping.js#L9-L503)
- [Order.js:58-63](file://models/Order.js#L58-L63)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### Authentication and Authorization
- Auth middleware: Extracts Bearer token, verifies JWT, loads user without password, and blocks inactive accounts.
- Admin auth middleware: Ensures caller has admin role for privileged operations (e.g., creating shipments).

**Section sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

## Architecture Overview

```mermaid
classDiagram
class Order {
+string orderNumber
+ObjectId user
+Item[] items
+number subtotal
+number tax
+number shipping
+number discount
+number total
+string currency
+enum status
+enum paymentStatus
+string paymentMethod
+PaymentDetails paymentDetails
+Address shippingAddress
+Address billingAddress
+string shippingMethod
+string trackingNumber
+Date estimatedDelivery
+string notes
+Date createdAt
+Date updatedAt
}
class Item {
+ObjectId product
+number quantity
+number price
+string variant
}
class PaymentDetails {
+string transactionId
+string provider
+number installments
}
class Address {
+string firstName
+string lastName
+string company
+string address
+string city
+string district
+string postalCode
+string country
+string phone
+string taxNumber
+string taxOffice
}
class Product {
+string name
+string description
+number price
+number salePrice
+string sku
+number stock
+number minStock
+boolean isActive
+number soldCount
}
class User {
+string email
+string firstName
+string lastName
+string phone
+string role
+Address[] addresses
+DealerInfo dealerInfo
+number totalSpent
+boolean isActive
}
Order --> Item : "contains"
Order --> Product : "references"
Order --> User : "belongs to"
User --> Product : "dealer special prices"
```

**Diagram sources**
- [Order.js:3-64](file://models/Order.js#L3-L64)
- [Product.js:3-40](file://models/Product.js#L3-L40)
- [User.js:4-48](file://models/User.js#L4-L48)

## Detailed Component Analysis

### Order Creation Flow
```mermaid
sequenceDiagram
participant Client as "Client"
participant Orders as "Orders Route"
participant Products as "Product Model"
participant Users as "User Model"
participant OrdersDB as "Order Model"
Client->>Orders : POST /api/orders
Orders->>Products : Validate stock and fetch product details
Orders->>Orders : Compute subtotal, tax, shipping, total
Orders->>OrdersDB : Save order with calculated totals
Orders->>Products : Deduct stock and increment soldCount
Orders->>Users : Increment totalSpent
Orders-->>Client : 201 Created with order
```

**Diagram sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [Order.js:67-72](file://models/Order.js#L67-L72)

**Section sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [Order.js:67-72](file://models/Order.js#L67-L72)

### Payment Status Update Flow (Stripe)
```mermaid
sequenceDiagram
participant Client as "Client"
participant Payments as "Payments Route"
participant Stripe as "Stripe"
participant Orders as "Orders Route"
Client->>Payments : POST /api/payments/stripe/create-payment-intent
Payments->>Stripe : Create PaymentIntent
Stripe-->>Payments : client_secret
Payments-->>Client : Payment intent details
Stripe-->>Payments : Webhook event
Payments->>Orders : Update order paymentStatus/status
Orders-->>Payments : Updated order
Payments-->>Stripe : Acknowledge
```

**Diagram sources**
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [payments.js:44-89](file://routes/payments.js#L44-L89)

**Section sources**
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [payments.js:44-89](file://routes/payments.js#L44-L89)

### Shipment Creation Flow
```mermaid
sequenceDiagram
participant Admin as "Admin"
participant Shipping as "Shipping Route"
participant Orders as "Orders Route"
participant OrdersDB as "Order Model"
Admin->>Shipping : POST /api/shipping/create-shipment
Shipping->>OrdersDB : Find order by ID
Shipping->>Shipping : Generate tracking number and estimate delivery
Shipping->>OrdersDB : Update shipping fields and status
OrdersDB-->>Shipping : Updated order
Shipping-->>Admin : Tracking info and message
```

**Diagram sources**
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)

**Section sources**
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)

### Order Cancellation Flow
```mermaid
flowchart TD
Start(["Cancel Order Request"]) --> LoadOrder["Load Order by ID"]
LoadOrder --> Exists{"Order exists?"}
Exists --> |No| NotFound["Return 404 Not Found"]
Exists --> |Yes| CheckOwner{"Is requester owner or admin?"}
CheckOwner --> |No| Forbidden["Return 403 Forbidden"]
CheckOwner --> |Yes| CheckStatus{"Status is pending?"}
CheckStatus --> |No| BadReq["Return 400 Bad Request"]
CheckStatus --> |Yes| SetCancelled["Set status to cancelled"]
SetCancelled --> RestoreStock["Restore stock and adjust soldCount"]
RestoreStock --> Done(["Return success"])
```

**Diagram sources**
- [orders.js:168-208](file://routes/orders.js#L168-L208)

**Section sources**
- [orders.js:168-208](file://routes/orders.js#L168-L208)

## Dependency Analysis
- Orders route depends on Product and User models for validation and user metrics, and emits notifications via socket helpers.
- Payments route depends on Order model for status updates and integrates external providers via SDKs and HTTP requests.
- Shipping route depends on Order model for shipment updates and uses carrier-specific helper functions.

```mermaid
graph TB
OrdersRoute["routes/orders.js"] --> OrderModel["models/Order.js"]
OrdersRoute --> ProductModel["models/Product.js"]
OrdersRoute --> UserModel["models/User.js"]
PaymentsRoute["routes/payments.js"] --> OrderModel
PaymentsRoute --> UserModel
ShippingRoute["routes/shipping.js"] --> OrderModel
ShippingRoute --> AdminAuthMW["middleware/adminAuth.js"]
```

**Diagram sources**
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)

**Section sources**
- [orders.js:1-6](file://routes/orders.js#L1-L6)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)

## Performance Considerations
- Bulk operations: Inventory updates and order population use batch operations to minimize database round-trips.
- Currency handling: Payment amounts are rounded to provider units (e.g., cents) to avoid precision errors.
- Rate limiting: Global rate limiter applied at the server level to prevent abuse.
- Payload limits: Increased JSON and URL-encoded payload sizes to support larger requests.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common error scenarios and handling patterns:
- Authentication failures: Missing or invalid tokens result in 401 Unauthorized responses.
- Authorization failures: Non-admin attempts to create shipments receive 403 Forbidden.
- Resource not found: Attempts to access non-existent orders return 404 Not Found.
- Business rule violations: Cancellation of non-pending orders returns 400 Bad Request.
- Validation errors: Insufficient stock or invalid product identifiers during order creation return 400 Bad Request with error details.
- Payment webhooks: Signature verification failures return 400; ensure webhook secrets are configured correctly.
- Shipping tracking: Unknown tracking numbers return 404 Not Found; ensure tracking number belongs to a valid order.

**Section sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [orders.js:168-208](file://routes/orders.js#L168-L208)
- [payments.js:44-53](file://routes/payments.js#L44-L53)
- [shipping.js:184-246](file://routes/shipping.js#L184-L246)

## Conclusion
The order processing API provides a robust foundation for managing orders, integrating multiple payment providers, coordinating shipping, and maintaining accurate inventory. The modular design, strong validation, and clear separation of concerns enable scalable enhancements while preserving reliability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Reference Summary
- Orders
  - GET /api/orders
  - GET /api/orders/:id
  - POST /api/orders
  - PUT /api/orders/:id/cancel
  - GET /api/orders/:id/tracking
  - GET /api/orders/:id/invoice
  - POST /api/orders/:id/reorder

- Payments
  - POST /api/payments/stripe/create-payment-intent
  - POST /api/payments/stripe/webhook
  - POST /api/payments/iyzico/create-payment
  - POST /api/payments/paytr/create-payment
  - POST /api/payments/paytr/callback
  - POST /api/payments/cash-on-delivery
  - POST /api/payments/bank-transfer
  - GET /api/payments/installment-options/:amount
  - GET /api/payments/status/:orderId

- Shipping
  - POST /api/shipping/calculate-shipping
  - POST /api/shipping/compare-shipping
  - POST /api/shipping/create-shipment
  - GET /api/shipping/track/:trackingNumber

**Section sources**
- [orders.js:9-356](file://routes/orders.js#L9-L356)
- [payments.js:11-418](file://routes/payments.js#L11-L418)
- [shipping.js:10-503](file://routes/shipping.js#L10-L503)