# Iyzico Integration

<cite>
**Referenced Files in This Document**
- [payments.js](file://routes/payments.js)
- [config.example.js](file://config.example.js)
- [PaymentIntegrations.js](file://client/src/pages/PaymentIntegrations.js)
- [Checkout.js](file://client/src/pages/Checkout.js)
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
This document provides a comprehensive guide to integrating Iyzico (formerly known as Iyzipay) into the e-commerce platform. It covers credential setup, merchant configuration, payment processing workflows, buyer protection features, installment options, security measures (including 3D Secure, CVV verification, and fraud prevention), webhook configuration for payment notifications, refund processing, and dispute resolution. It also addresses Turkish market requirements, local currency handling, regulatory compliance, mobile payment support, wallet integrations, and customer service workflows.

## Project Structure
The Iyzico integration is implemented as part of the backend payment routing module and exposed via frontend pages for demonstration and testing. The key areas involved are:
- Backend payment routes handling Iyzico requests and responses
- Configuration management for Iyzico credentials
- Frontend pages showcasing payment integrations and checkout forms

```mermaid
graph TB
subgraph "Backend"
R["routes/payments.js<br/>Iyzico payment endpoint"]
C["config.example.js<br/>Iyzico credentials"]
end
subgraph "Frontend"
PI["client/src/pages/PaymentIntegrations.js<br/>Integration dashboard"]
CK["client/src/pages/Checkout.js<br/>Checkout form"]
end
PI --> R
CK --> R
C --> R
```

**Diagram sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [config.example.js:39-43](file://config.example.js#L39-L43)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

**Section sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [config.example.js:39-43](file://config.example.js#L39-L43)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

## Core Components
- Iyzico payment creation endpoint: Handles order-based payment initiation with card details and buyer/billing/shipping information.
- Configuration loader: Provides Iyzico API keys and base URL for sandbox or production environments.
- Frontend integration dashboard: Demonstrates active payment providers including Iyzico.
- Checkout form: Collects cardholder name, card number, expiry date, and CVV for payment submission.

Key implementation references:
- Iyzico payment route: [payments.js:91-204](file://routes/payments.js#L91-L204)
- Configuration entries: [config.example.js:39-43](file://config.example.js#L39-L43)
- Integration dashboard: [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- Checkout form: [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

**Section sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [config.example.js:39-43](file://config.example.js#L39-L43)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

## Architecture Overview
The Iyzico integration follows a request-response pattern:
- The client submits a payment request containing order ID, card details, and billing address.
- The server validates the order, constructs an Iyzico request payload, and simulates a response.
- On successful simulation, the order is updated with payment status and provider details.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Routes as "routes/payments.js"
participant Order as "Order Model"
Client->>Routes : POST "/iyzico/create-payment"<br/>orderId, paymentCard, billingAddress
Routes->>Order : findById(orderId)<br/>populate user/items
Order-->>Routes : Order document
Routes->>Routes : Build Iyzico request payload<br/>locale, conversationId, price, currency, basketId
Routes->>Routes : Simulate Iyzico response
Routes->>Order : Update order paymentStatus/status/paymentDetails
Routes-->>Client : {success, paymentId, status}
```

**Diagram sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)

**Section sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)

## Detailed Component Analysis

### Iyzico Payment Creation Endpoint
- Purpose: Initiate a credit card payment using Iyzico for a given order.
- Request body:
  - orderId: Identifier of the order to pay
  - paymentCard: Cardholder details (holder name, number, expiry month/year, CVV)
  - billingAddress: Billing address fields (address, city, postal code)
- Workflow:
  - Fetch and validate the order
  - Construct Iyzico request with locale set to Turkish, TRY currency, WEB channel, PRODUCT group, and installment defaults
  - Populate buyer, shipping, and billing addresses with Turkish context
  - Build basket items from order items
  - Simulate Iyzico response and update order accordingly
- Response:
  - Returns success flag, paymentId, and status

```mermaid
flowchart TD
Start(["POST /iyzico/create-payment"]) --> ValidateOrder["Load order by orderId"]
ValidateOrder --> OrderFound{"Order exists?"}
OrderFound --> |No| ReturnNotFound["Return 404 Not Found"]
OrderFound --> |Yes| BuildPayload["Build Iyzico request payload<br/>locale=tr, currency=TRY,<br/>paymentChannel=WEB, paymentGroup=PRODUCT,<br/>installment=1"]
BuildPayload --> SimulateResponse["Simulate Iyzico response"]
SimulateResponse --> UpdateOrder["Update order:<br/>paymentStatus=paid, status=confirmed,<br/>paymentDetails with provider and card info"]
UpdateOrder --> ReturnSuccess["Return {success, paymentId, status}"]
```

**Diagram sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)

**Section sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)

### Configuration Management
- Iyzico credentials are configured under the payments section:
  - apiKey
  - secretKey
  - baseUrl (sandbox or production)
- Environment variables are loaded from the configuration file for runtime use.

```mermaid
graph LR
Config["config.example.js<br/>payments.iyzico"] --> Env["Environment Variables"]
Env --> Runtime["Runtime Usage in routes/payments.js"]
```

**Diagram sources**
- [config.example.js:39-43](file://config.example.js#L39-L43)
- [payments.js:91-204](file://routes/payments.js#L91-L204)

**Section sources**
- [config.example.js:39-43](file://config.example.js#L39-L43)
- [payments.js:91-204](file://routes/payments.js#L91-L204)

### Frontend Integration Dashboard
- Displays active payment providers including Iyzico.
- Demonstrates enabling/disabling integrations.

```mermaid
graph TB
Dashboard["PaymentIntegrations.js"] --> Providers["List of providers"]
Providers --> Iyzico["Iyzico: Aktif"]
```

**Diagram sources**
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)

**Section sources**
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)

### Checkout Form
- Collects cardholder name, card number, expiry date, and CVV.
- Intended to submit data to the Iyzico payment endpoint.

```mermaid
graph TB
Form["Checkout.js"] --> Fields["Card Details Inputs"]
Fields --> Submit["Submit to /iyzico/create-payment"]
```

**Diagram sources**
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [payments.js:91-204](file://routes/payments.js#L91-L204)

**Section sources**
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [payments.js:91-204](file://routes/payments.js#L91-L204)

### Installment Options
- The system exposes an endpoint to retrieve installment options for a given amount.
- This supports offering installment plans to Turkish buyers.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Routes as "routes/payments.js"
Client->>Routes : GET /installment-options/ : amount
Routes-->>Client : {installmentOptions}
```

**Diagram sources**
- [payments.js:361-395](file://routes/payments.js#L361-L395)

**Section sources**
- [payments.js:361-395](file://routes/payments.js#L361-L395)

### Buyer Protection Features
- The simulated Iyzico response includes a fraud status indicator, which can be used to gate or escalate orders based on risk.
- Consider extending the implementation to integrate with Iyzico’s 3D Secure and fraud detection APIs for real-time protection.

**Section sources**
- [payments.js:158-179](file://routes/payments.js#L158-L179)

### Security Measures
- CVV verification: The payment request payload includes CVV, aligning with PCI-compliant handling practices.
- 3D Secure: Recommended to integrate Iyzico’s 3D Secure flow for liability shift and enhanced authentication.
- Fraud prevention: Use Iyzico’s risk scoring and AVS/CVV checks; monitor fraudStatus in responses.

**Section sources**
- [payments.js:112-119](file://routes/payments.js#L112-L119)
- [payments.js:158-179](file://routes/payments.js#L158-L179)

### Webhook Configuration
- Current implementation includes webhooks for other providers (e.g., Stripe). For Iyzico, implement a dedicated webhook endpoint to receive asynchronous payment events, validate signatures, and update order statuses accordingly.

```mermaid
flowchart TD
Event["Iyzico Event"] --> Webhook["Webhook Endpoint"]
Webhook --> Validate["Validate signature and payload"]
Validate --> Update["Update order paymentStatus/status"]
Update --> Ack["Acknowledge receipt"]
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

### Refund Processing
- Implement a refund endpoint that calls Iyzico’s refund API with the transactionId and amount. Validate merchant credentials and ensure proper authorization before processing.

[No sources needed since this section provides general guidance]

### Dispute Resolution
- Monitor disputes via Iyzico’s settlement reports and customer service portal. Establish workflows to respond to disputes with required evidence and documentation.

[No sources needed since this section provides general guidance]

### Mobile Payments and Wallet Integrations
- Explore Iyzico’s mobile SDK and wallet integrations for seamless checkout on mobile devices.
- Ensure responsive checkout forms and secure tokenization of card data.

[No sources needed since this section provides general guidance]

### Customer Service Workflows
- Use order paymentDetails to assist customers with payment inquiries.
- Provide clear communication channels for chargebacks, refunds, and disputes.

[No sources needed since this section provides general guidance]

## Dependency Analysis
- routes/payments.js depends on:
  - Order model for order retrieval and updates
  - Environment configuration for Iyzico credentials
  - Express for HTTP routing and middleware

```mermaid
graph LR
Payments["routes/payments.js"] --> OrderModel["Order Model"]
Payments --> Config["config.example.js"]
Payments --> Express["Express Router"]
```

**Diagram sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [config.example.js:39-43](file://config.example.js#L39-L43)

**Section sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)
- [config.example.js:39-43](file://config.example.js#L39-L43)

## Performance Considerations
- Minimize round-trips by batching order and cart data.
- Cache frequently accessed configuration values.
- Use asynchronous processing for non-critical tasks (e.g., logging, notifications).

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Common issues:
  - Invalid order ID: Ensure the orderId corresponds to an existing order.
  - Missing or invalid card details: Validate input fields before constructing the Iyzico request.
  - Currency mismatch: Confirm TRY is used for Turkish transactions.
  - Sandbox vs production: Verify baseUrl matches the intended environment.
- Logging:
  - Log request payloads and simulated responses for debugging.
  - Track order updates and paymentDetails for auditability.

**Section sources**
- [payments.js:91-204](file://routes/payments.js#L91-L204)

## Conclusion
The current implementation demonstrates a foundational Iyzico integration with simulated responses and Turkish-market alignment (TRY currency, Turkish locale, and buyer/shipping context). To achieve full production readiness, integrate Iyzico’s official APIs for 3D Secure, CVV verification, fraud detection, webhooks, refunds, and disputes. Align frontend forms with secure input handling and expand mobile/wallet support for enhanced customer experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Setup Checklist
- Configure Iyzico credentials in the configuration file.
- Set baseUrl to sandbox during development and production for live transactions.
- Implement Iyzico’s 3D Secure and CVV verification flows.
- Add webhook endpoint for asynchronous payment notifications.
- Enable installment options and buyer protection features.
- Ensure compliance with Turkish regulations and PCI DSS requirements.

[No sources needed since this section provides general guidance]