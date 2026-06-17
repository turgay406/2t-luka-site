# Shopping Cart & Checkout

<cite>
**Referenced Files in This Document**
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [Cart.js](file://client/src/pages/Cart.js)
- [Checkout.js](file://client/src/pages/Checkout.js)
- [Order.js](file://models/Order.js)
- [orders.js](file://routes/orders.js)
- [payments.js](file://routes/payments.js)
- [shipping.js](file://routes/shipping.js)
- [PaymentIntegrations.js](file://client/src/pages/PaymentIntegrations.js)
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
This document explains the shopping cart and checkout system, covering cart state management, item operations, totals calculation, persistence, and the end-to-end checkout workflow. It details order creation, payment integration, order status tracking, and fulfillment. Implementation specifics include the cart context provider, checkout form structure, order model schema, and integration with Stripe, Iyzico, PayTR, and local payment methods. Additional topics include cart expiration, guest checkout behavior, and order modification capabilities.

## Project Structure
The system spans client-side React components and server-side Node.js/Express routes with MongoDB models:
- Client-side cart and checkout UI live under client/src/pages and client/src/contexts
- Server-side cart logic and checkout flows are implemented via routes and models
- Payment providers are integrated through dedicated payment routes
- Shipping integrations are handled in separate shipping routes

```mermaid
graph TB
subgraph "Client"
CC["CartContext<br/>Cart Provider"]
CartPage["Cart Page"]
CheckoutPage["Checkout Page"]
PaymentPage["Payment Integrations"]
end
subgraph "Server"
OrdersRoute["Orders Routes"]
PaymentsRoute["Payments Routes"]
ShippingRoute["Shipping Routes"]
OrderModel["Order Model"]
end
CC --> CartPage
CC --> CheckoutPage
PaymentPage --> PaymentsRoute
CartPage --> OrdersRoute
CheckoutPage --> OrdersRoute
OrdersRoute --> OrderModel
PaymentsRoute --> OrderModel
ShippingRoute --> OrderModel
```

**Diagram sources**
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [shipping.js:10-64](file://routes/shipping.js#L10-L64)
- [Order.js:3-74](file://models/Order.js#L3-L74)

**Section sources**
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [shipping.js:10-64](file://routes/shipping.js#L10-L64)
- [Order.js:3-74](file://models/Order.js#L3-L74)

## Core Components
- Cart Context Provider: Centralized state management for cart items, totals, coupons, and persistence
- Cart Page: Displays cart contents and total summary
- Checkout Page: Placeholder for shipping/payment form scaffolding
- Orders Routes: Validates inventory, calculates prices, creates orders, updates stock, and notifies admins
- Payments Routes: Handles Stripe, Iyzico, PayTR, cash-on-delivery, and bank transfer integrations
- Shipping Routes: Calculates shipping costs, compares carriers, and manages tracking
- Order Model: Defines order schema, statuses, and auto-generated order numbers

**Section sources**
- [CartContext.js:6-15](file://client/src/contexts/CartContext.js#L6-L15)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [shipping.js:10-64](file://routes/shipping.js#L10-L64)
- [Order.js:3-74](file://models/Order.js#L3-L74)

## Architecture Overview
The checkout pipeline integrates client-side cart actions with server-side order creation and payment processing. The cart context persists state locally and triggers totals recalculation. The checkout flow posts cart contents to the orders route, which validates inventory and computes pricing. Payment routes handle provider-specific flows and update order payment status accordingly.

```mermaid
sequenceDiagram
participant U as "User"
participant CC as "CartContext"
participant OP as "Orders Route"
participant PM as "Payments Route"
participant OM as "Order Model"
U->>CC : Add/Update Items
CC->>CC : Persist to localStorage
U->>OP : POST /orders (items, addresses, method)
OP->>OM : Create Order (subtotal, tax, shipping)
OP->>OM : Update Stock & Sold Count
OP-->>U : Order Created
U->>PM : Initiate Payment (provider-specific)
PM->>OM : Update Payment Status
PM-->>U : Payment Result
```

**Diagram sources**
- [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [Order.js:3-74](file://models/Order.js#L3-L74)

## Detailed Component Analysis

### Cart Context Provider
The cart context manages:
- State initialization with items, totals, taxes, shipping, discounts, and coupons
- Item addition with stock checks and variant-aware merging
- Quantity updates with validation against stock limits
- Item removal and cart clearing
- Coupon application/removal with backend validation
- Totals recalculation (subtotal, tax, shipping, total)
- Local storage persistence and loading
- Abandoned cart notifications via socket after inactivity

```mermaid
flowchart TD
Start(["Cart Action Triggered"]) --> CheckStock["Validate Stock Availability"]
CheckStock --> StockOk{"Stock Sufficient?"}
StockOk --> |No| ReturnError["Return Error Message"]
StockOk --> |Yes| CalcPrice["Apply Dealer Pricing if Applicable"]
CalcPrice --> Dispatch["Dispatch Reducer Action"]
Dispatch --> Persist["Persist to localStorage"]
Persist --> Recalc["Recalculate Totals"]
Recalc --> UpdateState["Update Context State"]
UpdateState --> End(["Ready"])
ReturnError --> End
```

**Diagram sources**
- [CartContext.js:152-192](file://client/src/contexts/CartContext.js#L152-L192)
- [CartContext.js:195-215](file://client/src/contexts/CartContext.js#L195-L215)
- [CartContext.js:231-269](file://client/src/contexts/CartContext.js#L231-L269)
- [CartContext.js:135-149](file://client/src/contexts/CartContext.js#L135-L149)
- [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)

**Section sources**
- [CartContext.js:6-15](file://client/src/contexts/CartContext.js#L6-L15)
- [CartContext.js:17-109](file://client/src/contexts/CartContext.js#L17-L109)
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)

### Cart Page
Displays cart items, quantities, unit prices, line totals, and a summary with the total. Includes a button linking to the checkout page.

**Section sources**
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)

### Checkout Page
Provides a basic form scaffold for customer and payment details. Validation and submission logic are not implemented in this file; they would integrate with the orders and payments routes.

**Section sources**
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

### Orders Routes
Handles order lifecycle:
- Fetch orders and single order details with ownership/admin checks
- Create orders with inventory and pricing validation, dealer pricing, tax, and shipping calculations
- Cancel orders (only pending) with stock reversion
- Track order status and timeline
- Generate invoices
- Reorder functionality with availability checks

```mermaid
sequenceDiagram
participant C as "Client"
participant OR as "Orders Route"
participant P as "Products"
participant U as "User"
participant O as "Order Model"
C->>OR : POST / (order payload)
OR->>P : Validate stock per item
OR->>OR : Compute pricing (dealer pricing, tax, shipping)
OR->>O : Save order
OR->>P : Decrement stock, increment sold count
OR->>U : Increment user total spent
OR-->>C : Order created
```

**Diagram sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [Order.js:3-74](file://models/Order.js#L3-L74)

**Section sources**
- [orders.js:8-33](file://routes/orders.js#L8-L33)
- [orders.js:35-55](file://routes/orders.js#L35-L55)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [orders.js:167-208](file://routes/orders.js#L167-L208)
- [orders.js:210-268](file://routes/orders.js#L210-L268)
- [orders.js:270-311](file://routes/orders.js#L270-L311)
- [orders.js:313-354](file://routes/orders.js#L313-L354)

### Payments Routes
Supports multiple payment methods:
- Stripe: Create Payment Intent and process webhooks to update payment status
- Iyzico: Build request payload and simulate response to confirm payment
- PayTR: Generate secure token and iframe URL; handle callback to update status
- Cash on delivery: Confirm order with pending payment status
- Bank transfer: Prepare bank details and set pending status
- Installment options: Retrieve installment plans
- Payment status check: Query order payment status

```mermaid
sequenceDiagram
participant C as "Client"
participant PR as "Payments Route"
participant SI as "Stripe"
participant O as "Order Model"
C->>PR : POST /stripe/create-payment-intent
PR->>SI : Create Payment Intent
SI-->>PR : client_secret
PR-->>C : client_secret
SI-->>PR : Webhook (payment_intent.succeeded/failed)
PR->>O : Update paymentStatus/status
```

**Diagram sources**
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [payments.js:44-89](file://routes/payments.js#L44-L89)
- [payments.js:92-204](file://routes/payments.js#L92-L204)
- [payments.js:207-280](file://routes/payments.js#L207-L280)
- [payments.js:283-311](file://routes/payments.js#L283-L311)
- [payments.js:314-359](file://routes/payments.js#L314-L359)
- [payments.js:362-409](file://routes/payments.js#L362-L409)

**Section sources**
- [payments.js:8-89](file://routes/payments.js#L8-L89)
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [payments.js:206-280](file://routes/payments.js#L206-L280)
- [payments.js:282-359](file://routes/payments.js#L282-L359)
- [payments.js:361-409](file://routes/payments.js#L361-L409)

### Shipping Routes
Provides shipping cost estimation and carrier comparison, and manages shipment creation and tracking:
- Calculate shipping costs per carrier (Yurtiçi, MNG, UPS, Aras, Jetizz)
- Compare carriers and recommend the cheapest option
- Create shipments and update order with tracking number and status
- Track shipments across carriers

```mermaid
flowchart TD
Start(["Request Shipping Quote"]) --> Parse["Parse Items & Address"]
Parse --> Carrier{"Carrier Selected?"}
Carrier --> |Yes| Cost["Compute Cost & ETA"]
Carrier --> |No| Compare["Compare All Carriers"]
Compare --> Recommend["Sort & Recommend Cheapest"]
Cost --> Return["Return Costs"]
Recommend --> Return
Return --> End(["Done"])
```

**Diagram sources**
- [shipping.js:10-64](file://routes/shipping.js#L10-L64)
- [shipping.js:67-121](file://routes/shipping.js#L67-L121)
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)
- [shipping.js:184-246](file://routes/shipping.js#L184-L246)

**Section sources**
- [shipping.js:9-64](file://routes/shipping.js#L9-L64)
- [shipping.js:67-121](file://routes/shipping.js#L67-L121)
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)
- [shipping.js:184-246](file://routes/shipping.js#L184-L246)

### Order Model Schema
Defines order structure, including items, pricing, addresses, payment metadata, shipping info, status tracking, and timestamps. Auto-generates unique order numbers before save.

```mermaid
erDiagram
ORDER {
string orderNumber
ObjectId user
number subtotal
number tax
number shipping
number discount
number total
string currency
string status
string paymentStatus
string paymentMethod
string trackingNumber
date estimatedDelivery
date createdAt
date updatedAt
}
ORDER ||--o{ ITEM : "contains"
ITEM {
ObjectId product
number quantity
number price
string variant
}
ORDER ||--o{ ADDRESS : "shippingAddress"
ADDRESS {
string firstName
string lastName
string company
string address
string city
string district
string postalCode
string country
string phone
}
ORDER ||--o{ ADDRESS : "billingAddress"
ADDRESS {
string firstName
string lastName
string company
string address
string city
string district
string postalCode
string country
string phone
string taxNumber
string taxOffice
}
```

**Diagram sources**
- [Order.js:3-74](file://models/Order.js#L3-L74)

**Section sources**
- [Order.js:3-74](file://models/Order.js#L3-L74)

### Payment Integrations Page
Displays payment provider statuses (placeholder UI for managing integrations).

**Section sources**
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)

## Dependency Analysis
- CartContext depends on AuthContext for user role and pricing logic
- Orders route depends on Product and User models for stock and pricing
- Payments route depends on external provider SDKs and Order model
- Shipping route depends on Order model and provider APIs
- Client pages depend on CartContext for state and totals

```mermaid
graph LR
CC["CartContext"] --> ORD["Orders Route"]
CC --> PAY["Payments Route"]
CC --> SHIP["Shipping Route"]
ORD --> OM["Order Model"]
PAY --> OM
SHIP --> OM
CART["Cart Page"] --> CC
CHECK["Checkout Page"] --> ORD
```

**Diagram sources**
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [shipping.js:10-64](file://routes/shipping.js#L10-L64)
- [Order.js:3-74](file://models/Order.js#L3-L74)

**Section sources**
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [shipping.js:10-64](file://routes/shipping.js#L10-L64)
- [Order.js:3-74](file://models/Order.js#L3-L74)

## Performance Considerations
- Cart totals recalculation occurs on item and coupon changes; keep item lists concise
- Use batch operations for stock updates during order creation
- Debounce shipping quote requests to reduce API calls
- Cache shipping options where appropriate
- Minimize localStorage writes by batching state updates

## Troubleshooting Guide
Common issues and resolutions:
- Cart does not persist across sessions: Verify localStorage availability and parsing logic
- Totals mismatch: Ensure reducer updates totals after item changes and coupon actions
- Payment failures: Check provider webhooks and signatures; confirm order ownership before updates
- Inventory errors: Validate stock preconditions before order creation
- Shipping discrepancies: Confirm item weights/volumes and carrier-specific rules

**Section sources**
- [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)
- [CartContext.js:135-149](file://client/src/contexts/CartContext.js#L135-L149)
- [payments.js:44-89](file://routes/payments.js#L44-L89)
- [orders.js:69-81](file://routes/orders.js#L69-L81)
- [shipping.js:10-64](file://routes/shipping.js#L10-L64)

## Conclusion
The cart and checkout system combines a robust client-side cart context with server-side order and payment processing. It supports multiple payment providers, comprehensive order lifecycle management, and shipping integrations. Extending the checkout UI and adding form validation will complete the end-to-end experience, while maintaining strong separation of concerns between client state and server-side business logic.