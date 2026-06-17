# Order Model

<cite>
**Referenced Files in This Document**
- [Order.js](file://models/Order.js)
- [orders.js](file://routes/orders.js)
- [payments.js](file://routes/payments.js)
- [shipping.js](file://routes/shipping.js)
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [server.js](file://server.js)
- [Checkout.js](file://client/src/pages/Checkout.js)
- [OrderManagement.js](file://client/src/pages/Admin/components/OrderManagement.js)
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
This document provides comprehensive data model documentation for the Order entity in the e-commerce platform. It covers the complete order schema including customer references, order items with product variants and quantities, pricing calculations (item prices, discounts, taxes, shipping costs), order status management, shipping information, payment processing, order timeline, and order metadata. Additionally, it documents order item structure with variant relationships, status workflow transitions, payment integration patterns, fulfillment tracking, validation rules, indexing strategies for order queries, and audit trail considerations.

## Project Structure
The order system spans multiple layers of the application architecture:

```mermaid
graph TB
subgraph "Client Layer"
Checkout[Checkout Page]
OrderAdmin[Order Management UI]
PaymentUI[Payment Integrations UI]
end
subgraph "API Layer"
OrdersRoute[Orders Route Handler]
PaymentsRoute[Payments Route Handler]
ShippingRoute[Shipping Route Handler]
end
subgraph "Data Layer"
OrderModel[Order Model]
UserModel[User Model]
ProductModel[Product Model]
end
subgraph "External Services"
Stripe[Stripe Payment]
Iyzico[Iyzico Payment]
PayTR[PayTR Payment]
CargoServices[Cargo Companies]
end
Checkout --> OrdersRoute
OrderAdmin --> OrdersRoute
PaymentUI --> PaymentsRoute
OrdersRoute --> OrderModel
OrdersRoute --> UserModel
OrdersRoute --> ProductModel
PaymentsRoute --> OrderModel
PaymentsRoute --> UserModel
PaymentsRoute --> Stripe
PaymentsRoute --> Iyzico
PaymentsRoute --> PayTR
ShippingRoute --> OrderModel
ShippingRoute --> CargoServices
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)
- [Order.js:1-74](file://models/Order.js#L1-L74)

## Core Components
The Order entity serves as the central data structure representing customer purchases within the e-commerce platform. It encapsulates all aspects of an order lifecycle from creation to fulfillment.

### Order Schema Definition
The Order model defines the complete data structure with comprehensive field definitions:

```mermaid
classDiagram
class Order {
+string orderNumber
+ObjectId user
+OrderItem[] items
+Number subtotal
+Number tax
+Number shipping
+Number discount
+Number total
+string currency
+string status
+string paymentStatus
+string paymentMethod
+PaymentDetails paymentDetails
+ShippingAddress shippingAddress
+BillingAddress billingAddress
+string shippingMethod
+string trackingNumber
+Date estimatedDelivery
+string notes
+Date createdAt
+Date updatedAt
}
class OrderItem {
+ObjectId product
+Number quantity
+Number price
+string variant
}
class PaymentDetails {
+string transactionId
+string provider
+Number installments
}
class ShippingAddress {
+string firstName
+string lastName
+string company
+string address
+string city
+string district
+string postalCode
+string country
+string phone
}
class BillingAddress {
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
Order --> OrderItem : "contains multiple"
Order --> PaymentDetails : "has"
Order --> ShippingAddress : "has"
Order --> BillingAddress : "has"
```

**Diagram sources**
- [Order.js:3-64](file://models/Order.js#L3-L64)

**Section sources**
- [Order.js:3-64](file://models/Order.js#L3-L64)

## Architecture Overview
The order system follows a layered architecture with clear separation of concerns across different functional domains.

```mermaid
sequenceDiagram
participant Client as "Client Application"
participant Orders as "Orders Route"
participant Payments as "Payments Route"
participant Shipping as "Shipping Route"
participant DB as "MongoDB"
participant External as "External Services"
Client->>Orders : POST /api/orders
Orders->>Orders : Validate Items & Stock
Orders->>Orders : Calculate Pricing
Orders->>DB : Create Order Document
Orders->>DB : Update Product Stock
Orders->>DB : Update User Spending
Orders->>External : Send Admin Notification
Client->>Payments : Create Payment Intent
Payments->>External : Stripe/Iyzico/PayTR
External-->>Payments : Payment Confirmation
Payments->>DB : Update Order Status/Payment
Client->>Shipping : Create Shipment
Shipping->>External : Cargo Company API
External-->>Shipping : Tracking Info
Shipping->>DB : Update Tracking Details
Shipping->>DB : Update Order Status
```

**Diagram sources**
- [orders.js:58-165](file://routes/orders.js#L58-L165)
- [payments.js:10-89](file://routes/payments.js#L10-L89)
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)

## Detailed Component Analysis

### Order Entity Data Model
The Order entity represents a complete purchase transaction with comprehensive field definitions:

#### Core Identity Fields
- **orderNumber**: Unique identifier automatically generated in format "ORD-{timestamp}-{random}"
- **user**: Reference to the customer who placed the order
- **createdAt/updatedAt**: Audit timestamps for tracking order lifecycle

#### Pricing and Financial Calculations
The system implements sophisticated pricing logic with multiple calculation steps:

```mermaid
flowchart TD
Start([Order Creation]) --> ValidateItems["Validate Items & Stock"]
ValidateItems --> CalcBasePrice["Calculate Base Price"]
CalcBasePrice --> CheckDealer{"Is Dealer User?"}
CheckDealer --> |Yes| ApplyDealerDiscount["Apply Dealer Discount/Special Price"]
CheckDealer --> |No| UseRegularPrice["Use Regular Product Price"]
ApplyDealerDiscount --> CalcSubtotal["Calculate Subtotal"]
UseRegularPrice --> CalcSubtotal
CalcSubtotal --> CalcTax["Calculate 18% Tax"]
CalcTax --> CalcShipping["Calculate Shipping Cost"]
CalcShipping --> CheckFreeShipping{"Subtotal > 250?"}
CheckFreeShipping --> |Yes| FreeShipping["Free Shipping"]
CheckFreeShipping --> |No| PaidShipping["29.99 TL Shipping"]
FreeShipping --> CalcTotal["Calculate Total"]
PaidShipping --> CalcTotal
CalcTotal --> CreateOrder["Create Order Document"]
CreateOrder --> UpdateStock["Update Product Stock"]
UpdateStock --> UpdateUser["Update User Spending"]
UpdateUser --> End([Order Complete])
```

**Diagram sources**
- [orders.js:85-133](file://routes/orders.js#L85-L133)

#### Order Item Structure
Each order item contains detailed product information with variant support:

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| product | ObjectId | Reference to Product entity | Required, must exist |
| quantity | Number | Quantity purchased | Required, positive integer |
| price | Number | Final price per unit | Required, numeric |
| variant | String | Variant identifier | Optional |

#### Address Information
The system maintains separate shipping and billing addresses with comprehensive fields:

**Shipping Address Fields:**
- firstName, lastName, company, address, city, district, postalCode, country, phone

**Billing Address Fields:**
- All shipping address fields plus taxNumber, taxOffice for business customers

#### Payment Integration
Multiple payment methods are supported with unified payment processing:

| Payment Method | Status Values | Provider Integration |
|----------------|---------------|---------------------|
| Credit Card | pending, paid, failed, refunded | Stripe, Iyzico, PayTR |
| Cash on Delivery | pending, confirmed | Manual processing |
| Bank Transfer | pending, confirmed | Reference code generation |
| Installments | Variable | Provider-specific |

#### Status Management Workflow
The order lifecycle follows a structured workflow with clear state transitions:

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> Confirmed : Payment Success
Pending --> Cancelled : Customer Request
Confirmed --> Processing : Order Prepared
Processing --> Shipped : Cargo Created
Shipped --> Delivered : Package Received
Cancelled --> Refunded : Payment Refund
Processing --> Cancelled : System Decision
Shipped --> Cancelled : Return Process
Delivered --> [*]
```

**Diagram sources**
- [Order.js:18-22](file://models/Order.js#L18-L22)
- [orders.js:168-208](file://routes/orders.js#L168-L208)

**Section sources**
- [orders.js:85-133](file://routes/orders.js#L85-L133)
- [Order.js:18-27](file://models/Order.js#L18-L27)

### Payment Processing Integration
The payment system integrates with multiple providers through standardized interfaces:

#### Stripe Integration
- Payment Intent creation with amount and currency
- Webhook handling for payment status updates
- Automatic order status synchronization

#### Iyzico Integration (Turkey)
- Comprehensive payment request with buyer/billing/shipping addresses
- Basket item mapping with product details
- Transaction ID and card information capture

#### PayTR Integration
- Secure token generation for iframe payments
- Callback handling for payment completion
- Bank transfer option with reference codes

#### Cash on Delivery
- Manual order confirmation process
- Payment status remains pending until delivery

#### Bank Transfer
- Reference code generation for bank transfers
- Bank account information display
- Payment status tracking

**Section sources**
- [payments.js:10-89](file://routes/payments.js#L10-L89)
- [payments.js:92-204](file://routes/payments.js#L92-L204)
- [payments.js:207-280](file://routes/payments.js#L207-L280)

### Shipping and Fulfillment Management
The shipping system provides comprehensive fulfillment tracking:

#### Multi-Cargo Company Support
- Yurtiçi Kargo, MNG Kargo, UPS, Aras Kargo, Jetizz
- Real-time shipping cost calculation based on weight/volume/value
- Delivery time estimation and tracking availability

#### Shipment Creation Process
```mermaid
sequenceDiagram
participant Admin as "Admin"
participant Shipping as "Shipping Route"
participant Cargo as "Cargo Company"
participant DB as "Database"
Admin->>Shipping : POST /api/shipping/create-shipment
Shipping->>Cargo : Create Shipment Request
Cargo-->>Shipping : Tracking Number + ETA
Shipping->>DB : Update Order with Tracking
Shipping->>DB : Set Status to Shipped
Shipping-->>Admin : Success Response
```

**Diagram sources**
- [shipping.js:124-181](file://routes/shipping.js#L124-L181)

#### Tracking Integration
- Unified tracking interface across all cargo companies
- Historical tracking events with timestamps
- Current location and estimated delivery information

**Section sources**
- [shipping.js:10-121](file://routes/shipping.js#L10-L121)
- [shipping.js:184-246](file://routes/shipping.js#L184-L246)

### Client-Side Integration
The frontend provides comprehensive order management capabilities:

#### Checkout Experience
The checkout page demonstrates payment form integration with secure card processing.

#### Order Management UI
Administrative interface for order monitoring and status updates.

#### Payment Integration Dashboard
Visual representation of payment provider status and configuration.

**Section sources**
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)

## Dependency Analysis
The order system exhibits well-defined dependencies across the application architecture:

```mermaid
graph LR
subgraph "Order Dependencies"
OrderModel[Order Model]
UserModel[User Model]
ProductModel[Product Model]
end
subgraph "Route Handlers"
OrdersRoute[Orders Route]
PaymentsRoute[Payments Route]
ShippingRoute[Shipping Route]
end
subgraph "External Dependencies"
Stripe[Stripe SDK]
Iyzico[Iyzico SDK]
PayTR[PayTR API]
CargoAPI[Cargo Company APIs]
end
OrdersRoute --> OrderModel
OrdersRoute --> UserModel
OrdersRoute --> ProductModel
PaymentsRoute --> OrderModel
PaymentsRoute --> UserModel
PaymentsRoute --> Stripe
PaymentsRoute --> Iyzico
PaymentsRoute --> PayTR
ShippingRoute --> OrderModel
ShippingRoute --> CargoAPI
```

**Diagram sources**
- [orders.js:2-4](file://routes/orders.js#L2-L4)
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [shipping.js:1-5](file://routes/shipping.js#L1-L5)

### Component Coupling Analysis
- **High Cohesion**: Order-related functionality is centralized in dedicated models and routes
- **Low Coupling**: External service integrations are isolated in separate modules
- **Clear Interfaces**: Well-defined API endpoints with consistent request/response patterns

**Section sources**
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [shipping.js:1-503](file://routes/shipping.js#L1-L503)

## Performance Considerations
The order system implements several performance optimization strategies:

### Database Indexing Strategy
- **Order Number**: Unique index for fast lookup by order reference
- **User Reference**: Index on user field for customer order queries
- **Status Queries**: Indexes on status fields for filtering by order state
- **Date Range Queries**: Composite indexes for time-based order filtering

### Query Optimization
- **Population Strategies**: Selective population of related documents to minimize query overhead
- **Pagination Implementation**: Efficient pagination with skip/limit for large order lists
- **Aggregation Pipelines**: Optimized aggregation for analytics and reporting

### Caching Considerations
- **Product Data**: Cache frequently accessed product information
- **User Preferences**: Store user preferences to reduce repeated queries
- **Payment Status**: Cache recent payment status for real-time updates

## Troubleshooting Guide

### Common Order Creation Issues
- **Stock Validation Failures**: Ensure product stock checks occur before order creation
- **Price Calculation Errors**: Verify dealer discount logic and special pricing
- **Address Validation**: Implement comprehensive address field validation

### Payment Integration Problems
- **Webhook Verification**: Ensure Stripe webhook signature verification
- **Payment Status Synchronization**: Monitor payment status updates from external providers
- **Transaction ID Tracking**: Maintain consistent transaction ID logging

### Shipping and Fulfillment Challenges
- **Tracking Number Generation**: Implement robust tracking number generation
- **Cargo Company API Limits**: Handle rate limiting and API failures gracefully
- **Delivery Estimation Accuracy**: Validate estimated delivery calculations

**Section sources**
- [orders.js:168-208](file://routes/orders.js#L168-L208)
- [payments.js:44-89](file://routes/payments.js#L44-L89)
- [shipping.js:184-246](file://routes/shipping.js#L184-L246)

## Conclusion
The Order entity provides a comprehensive foundation for e-commerce order management with robust payment integration, shipping tracking, and administrative capabilities. The modular architecture ensures scalability while maintaining clear separation of concerns across different functional domains. The implementation demonstrates best practices in data modeling, API design, and external service integration, providing a solid foundation for e-commerce operations.

The system's strength lies in its comprehensive coverage of the order lifecycle, from initial creation through fulfillment and post-sale management. The integration with multiple payment providers and shipping companies ensures flexibility for diverse business requirements while maintaining consistent user experiences across all touchpoints.

Future enhancements could include advanced order analytics, automated order routing, and expanded international shipping support, building upon the solid foundation established by the current implementation.