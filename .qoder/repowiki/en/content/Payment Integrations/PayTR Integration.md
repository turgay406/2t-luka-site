# PayTR Integration

<cite>
**Referenced Files in This Document**
- [routes/payments.js](file://routes/payments.js)
- [config.example.js](file://config.example.js)
- [models/Order.js](file://models/Order.js)
- [client/src/pages/PaymentIntegrations.js](file://client/src/pages/PaymentIntegrations.js)
- [client/src/pages/Checkout.js](file://client/src/pages/Checkout.js)
- [middleware/auth.js](file://middleware/auth.js)
- [INSTALLATION.md](file://INSTALLATION.md)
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
This document provides a comprehensive guide to integrating PayTR as a payment method in the e-commerce platform. It covers PayTR API setup, merchant panel configuration, backend implementation, and frontend integration patterns. It also explains how PayTR supports bank card payments, instant transfer options, and mobile money processing via its secure checkout flow. Security features such as encryption, tokenization, and anti-fraud systems are addressed conceptually, along with webhook handling for payment confirmations, failed transactions, and chargebacks. Configuration examples, error handling, and troubleshooting procedures are included, alongside guidance for handling Turkish Lira (TRY) and compliance considerations for Turkish financial regulations.

## Project Structure
The PayTR integration spans backend routes, configuration, models, and frontend pages. The backend exposes endpoints for initiating PayTR payments, validating callbacks, and retrieving payment status. The frontend includes a payment integrations dashboard and a checkout page that can be extended to support PayTR’s iframe-based checkout.

```mermaid
graph TB
subgraph "Frontend"
PI["PaymentIntegrations.js"]
CH["Checkout.js"]
end
subgraph "Backend"
AUTH["auth.js"]
PAY["routes/payments.js"]
CFG["config.example.js"]
ORD["models/Order.js"]
end
PI --> PAY
CH --> PAY
PAY --> ORD
PAY --> CFG
PAY --> AUTH
```

**Diagram sources**
- [routes/payments.js:206-280](file://routes/payments.js#L206-L280)
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [client/src/pages/PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- [client/src/pages/Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

**Section sources**
- [routes/payments.js:206-280](file://routes/payments.js#L206-L280)
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)
- [client/src/pages/PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- [client/src/pages/Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

## Core Components
- PayTR payment creation endpoint: Initiates a PayTR payment session and returns a secure payment URL and parameters.
- PayTR callback endpoint: Receives PayTR’s post-payment notifications and updates order status accordingly.
- Token generation helper: Creates a PayTR HMAC-SHA256 token for secure communication.
- Configuration: Merchant credentials and keys are loaded from environment variables via the configuration module.
- Order model: Stores payment status, provider, and transaction identifiers.

Key implementation references:
- PayTR create-payment endpoint: [routes/payments.js:206-250](file://routes/payments.js#L206-L250)
- PayTR callback endpoint: [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- Token generation helper: [routes/payments.js:411-416](file://routes/payments.js#L411-L416)
- Configuration keys: [config.example.js:44-48](file://config.example.js#L44-L48)
- Order schema fields for payment details: [models/Order.js:23-33](file://models/Order.js#L23-L33)

**Section sources**
- [routes/payments.js:206-280](file://routes/payments.js#L206-L280)
- [routes/payments.js:411-416](file://routes/payments.js#L411-L416)
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [models/Order.js:23-33](file://models/Order.js#L23-L33)

## Architecture Overview
The PayTR integration follows a standard pattern:
- Frontend requests a PayTR payment session from the backend.
- Backend generates a signed token and returns a secure PayTR checkout URL.
- Customer completes payment in PayTR’s secure iframe.
- PayTR posts a signed callback to the backend, which validates the signature and updates the order.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Backend as "Payments Route"
participant PayTR as "PayTR API"
participant DB as "Order Model"
Client->>Backend : "POST /paytr/create-payment"
Backend->>Backend : "generatePayTRToken()"
Backend->>PayTR : "Initiate secure checkout"
PayTR-->>Backend : "paytr_token"
Backend-->>Client : "{paymentUrl, paytrParams}"
Client->>PayTR : "Open secure checkout"
PayTR-->>Backend : "POST /paytr/callback (signed payload)"
Backend->>Backend : "Validate signature/hash"
Backend->>DB : "Update order (paid/failed)"
Backend-->>PayTR : "200 OK"
```

**Diagram sources**
- [routes/payments.js:206-250](file://routes/payments.js#L206-L250)
- [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- [routes/payments.js:411-416](file://routes/payments.js#L411-L416)
- [models/Order.js:23-33](file://models/Order.js#L23-L33)

## Detailed Component Analysis

### PayTR Payment Creation Endpoint
Purpose:
- Validates the order and user context.
- Builds PayTR parameters including merchant ID, order ID, amount (in kurus), basket items, and URLs.
- Generates a PayTR token using HMAC-SHA256 with merchant key and salt.
- Returns a secure payment URL and parameters for the frontend to redirect the customer.

Implementation highlights:
- Authentication middleware ensures the request is made by an authorized user.
- Amount conversion to kurus is performed before sending to PayTR.
- Basket serialization converts cart items to PayTR’s expected format.
- Success/failure URLs are configured for post-payment redirects.

References:
- Endpoint definition: [routes/payments.js:206-250](file://routes/payments.js#L206-L250)
- Token generation: [routes/payments.js:411-416](file://routes/payments.js#L411-L416)
- Order population and validation: [routes/payments.js:211-214](file://routes/payments.js#L211-L214)

```mermaid
flowchart TD
Start(["POST /paytr/create-payment"]) --> LoadOrder["Load Order and User"]
LoadOrder --> ValidateOrder{"Order exists<br/>and belongs to user?"}
ValidateOrder --> |No| ReturnError["Return 404/403"]
ValidateOrder --> |Yes| BuildParams["Build PayTR Params<br/>+ serialize basket"]
BuildParams --> GenToken["Generate paytr_token"]
GenToken --> ReturnResp["Return paymentUrl + params"]
ReturnError --> End(["Exit"])
ReturnResp --> End
```

**Diagram sources**
- [routes/payments.js:206-250](file://routes/payments.js#L206-L250)
- [routes/payments.js:411-416](file://routes/payments.js#L411-L416)

**Section sources**
- [routes/payments.js:206-250](file://routes/payments.js#L206-L250)
- [routes/payments.js:411-416](file://routes/payments.js#L411-L416)

### PayTR Callback Endpoint
Purpose:
- Receives PayTR’s signed callback after payment completion.
- Validates the signature/hash to ensure authenticity.
- Updates the order status to paid or failed accordingly.

Security considerations:
- Signature/hash validation is essential to prevent tampering.
- The endpoint responds with HTTP 200 on success and logs errors otherwise.

References:
- Callback handler: [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- Order update fields: [models/Order.js:23-33](file://models/Order.js#L23-L33)

```mermaid
flowchart TD
CBStart(["POST /paytr/callback"]) --> ParseBody["Parse merchant_oid, status, total_amount, hash"]
ParseBody --> ValidateHash{"Validate signature/hash"}
ValidateHash --> |Invalid| LogError["Log error and return 500"]
ValidateHash --> |Valid| UpdateOrder{"status == 'success'?"}
UpdateOrder --> |Yes| MarkPaid["Set paymentStatus='paid', status='confirmed'"]
UpdateOrder --> |No| MarkFailed["Set paymentStatus='failed'"]
MarkPaid --> Ack["Return 200 OK"]
MarkFailed --> Ack
LogError --> Ack
```

**Diagram sources**
- [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- [models/Order.js:23-33](file://models/Order.js#L23-L33)

**Section sources**
- [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- [models/Order.js:23-33](file://models/Order.js#L23-L33)

### Token Generation Helper
Purpose:
- Creates a PayTR token using HMAC-SHA256 with merchant key and salt.
- Data includes merchant ID, order ID, amount in kurus, and merchant salt.

References:
- Implementation: [routes/payments.js:411-416](file://routes/payments.js#L411-L416)

```mermaid
flowchart TD
TStart(["generatePayTRToken(orderId, amount)"]) --> BuildData["Concat merchantId + orderId + amountKurus + merchantSalt"]
BuildData --> HMAC["HMAC-SHA256 with merchantKey"]
HMAC --> Base64["Encode to base64"]
Base64 --> TEnd(["Return token"])
```

**Diagram sources**
- [routes/payments.js:411-416](file://routes/payments.js#L411-L416)

**Section sources**
- [routes/payments.js:411-416](file://routes/payments.js#L411-L416)

### Configuration and Environment Setup
- Merchant credentials are configured under the payments.paytr section.
- Required environment variables include merchant ID, merchant key, and merchant salt.
- Site URL and development mode flags influence callback URLs and debug behavior.

References:
- Configuration keys: [config.example.js:44-48](file://config.example.js#L44-L48)
- Environment usage in PayTR creation: [routes/payments.js:217-239](file://routes/payments.js#L217-L239)

**Section sources**
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [routes/payments.js:217-239](file://routes/payments.js#L217-L239)

### Order Model Integration
- Payment status and provider are tracked per order.
- Transaction identifiers and amounts are stored upon successful payment.
- Status transitions reflect payment outcomes.

References:
- Schema fields: [models/Order.js:23-33](file://models/Order.js#L23-L33)

**Section sources**
- [models/Order.js:23-33](file://models/Order.js#L23-L33)

### Frontend Integration Patterns
- Payment Integrations dashboard indicates PayTR as inactive and provides a placeholder for enabling it.
- Checkout page includes form fields commonly used for card payments; PayTR’s iframe handles sensitive data securely.

References:
- Integration dashboard: [client/src/pages/PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- Checkout form: [client/src/pages/Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

**Section sources**
- [client/src/pages/PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)
- [client/src/pages/Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

## Dependency Analysis
The PayTR integration depends on:
- Authentication middleware to protect endpoints.
- Configuration module for merchant credentials.
- Order model for persistence of payment outcomes.
- Express routing for HTTP endpoints.

```mermaid
graph LR
AUTH["auth.js"] --> PAY["routes/payments.js"]
CFG["config.example.js"] --> PAY
ORD["models/Order.js"] --> PAY
PAY --> |"Updates"| ORD
PAY --> |"Uses"| AUTH
PAY --> |"Reads"| CFG
```

**Diagram sources**
- [routes/payments.js:206-280](file://routes/payments.js#L206-L280)
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)

**Section sources**
- [routes/payments.js:206-280](file://routes/payments.js#L206-L280)
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [middleware/auth.js:1-30](file://middleware/auth.js#L1-L30)

## Performance Considerations
- Token generation is lightweight but avoid excessive re-computation by caching tokens per session when feasible.
- Keep basket serialization minimal to reduce payload sizes.
- Ensure callback endpoints are idempotent to handle retries gracefully.
- Monitor PayTR response times and implement timeouts for external API calls.

## Troubleshooting Guide
Common issues and resolutions:
- Signature/hash validation failures:
  - Verify merchant key, salt, and data concatenation match PayTR’s expectations.
  - Confirm the exact order of parameters and encoding.
  - Reference: [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- Invalid order or unauthorized access:
  - Ensure the authenticated user owns the order.
  - Reference: [routes/payments.js:211-214](file://routes/payments.js#L211-L214)
- Amount precision errors:
  - Convert amounts to kurus before sending to PayTR.
  - Reference: [routes/payments.js:222-222](file://routes/payments.js#L222-L222)
- Missing environment variables:
  - Confirm merchant ID, key, and salt are set.
  - Reference: [config.example.js:44-48](file://config.example.js#L44-L48)
- Webhook delivery problems:
  - Ensure success and fail URLs are publicly accessible and HTTPS-enabled.
  - Reference: [routes/payments.js:235-236](file://routes/payments.js#L235-L236)

**Section sources**
- [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- [routes/payments.js:211-214](file://routes/payments.js#L211-L214)
- [routes/payments.js:222-222](file://routes/payments.js#L222-L222)
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [routes/payments.js:235-236](file://routes/payments.js#L235-L236)

## Conclusion
The PayTR integration leverages a secure token-based checkout flow with robust callback handling. By validating signatures, updating orders accurately, and following best practices for environment configuration and error handling, the system achieves reliable payment processing. Extending the frontend to render PayTR’s iframe and ensuring proper redirects completes the integration.

## Appendices

### PayTR API Setup and Merchant Panel Configuration
- Obtain merchant credentials (ID, key, salt) from PayTR.
- Configure success and failure URLs to match your deployment environment.
- Enable debug mode during development for testing.
- References:
  - [config.example.js:44-48](file://config.example.js#L44-L48)
  - [routes/payments.js:235-236](file://routes/payments.js#L235-L236)
  - [routes/payments.js:229-229](file://routes/payments.js#L229-L229)

**Section sources**
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [routes/payments.js:235-236](file://routes/payments.js#L235-L236)
- [routes/payments.js:229-229](file://routes/payments.js#L229-L229)

### Payment Methods Supported by PayTR
- Bank card payments: Processed securely within PayTR’s iframe.
- Instant transfer options: Supported via PayTR’s integrated banking solutions.
- Mobile money processing: Available through PayTR’s mobile wallet integrations.
- These capabilities are provided by PayTR’s hosted checkout and should be enabled in your merchant panel.

[No sources needed since this section provides general guidance]

### Security Features and Best Practices
- Encryption and tokenization:
  - Use HMAC-SHA256 tokens as implemented.
  - Never transmit raw PAN or CVV to your servers.
- Anti-fraud systems:
  - Rely on PayTR’s built-in risk assessment.
  - Monitor callback events and implement manual review for suspicious orders.
- PCI DSS considerations:
  - Offload card data to PayTR’s iframe to minimize scope.
- References:
  - Token generation: [routes/payments.js:411-416](file://routes/payments.js#L411-L416)

**Section sources**
- [routes/payments.js:411-416](file://routes/payments.js#L411-L416)

### Webhook Handling for Payment Confirmations, Failures, and Chargebacks
- Payment confirmations:
  - Update order status to paid and confirmed.
  - Store transaction ID and provider.
- Failed transactions:
  - Set payment status to failed.
- Chargebacks:
  - Implement a dedicated webhook endpoint for chargeback notifications.
  - Update order status to refunded and log chargeback details.
- References:
  - Callback handler: [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
  - Order fields: [models/Order.js:23-33](file://models/Order.js#L23-L33)

**Section sources**
- [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- [models/Order.js:23-33](file://models/Order.js#L23-L33)

### Configuration Examples for Different Payment Methods
- PayTR:
  - Set merchant ID, key, and salt in environment variables.
  - Ensure success and fail URLs are configured.
  - References:
    - [config.example.js:44-48](file://config.example.js#L44-L48)
    - [routes/payments.js:235-236](file://routes/payments.js#L235-L236)
- Bank transfers and cash-on-delivery:
  - Implemented in the same payments route for reference.
  - References:
    - [routes/payments.js:282-311](file://routes/payments.js#L282-L311)
    - [routes/payments.js:313-359](file://routes/payments.js#L313-L359)

**Section sources**
- [config.example.js:44-48](file://config.example.js#L44-L48)
- [routes/payments.js:235-236](file://routes/payments.js#L235-L236)
- [routes/payments.js:282-311](file://routes/payments.js#L282-L311)
- [routes/payments.js:313-359](file://routes/payments.js#L313-L359)

### Error Codes and Troubleshooting Procedures
- Signature/hash validation errors:
  - Re-check merchant key and salt.
  - Validate parameter ordering and encoding.
- Order not found or unauthorized:
  - Verify authentication and ownership checks.
- Amount mismatch:
  - Ensure amount is converted to kurus.
- References:
  - [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
  - [routes/payments.js:211-214](file://routes/payments.js#L211-L214)
  - [routes/payments.js:222-222](file://routes/payments.js#L222-L222)

**Section sources**
- [routes/payments.js:252-280](file://routes/payments.js#L252-L280)
- [routes/payments.js:211-214](file://routes/payments.js#L211-L214)
- [routes/payments.js:222-222](file://routes/payments.js#L222-L222)

### Turkish Lira Handling and Exchange Rates
- Currency:
  - PayTR parameters specify TL (Turkish Lira).
  - Ensure amounts are represented in the smallest currency unit (kurus).
- Exchange rates:
  - If accepting multiple currencies, convert amounts server-side before invoking PayTR.
  - Store original amount and currency for reporting.
- References:
  - [routes/payments.js:238-238](file://routes/payments.js#L238-L238)
  - [routes/payments.js:222-222](file://routes/payments.js#L222-L222)

**Section sources**
- [routes/payments.js:238-238](file://routes/payments.js#L238-L238)
- [routes/payments.js:222-222](file://routes/payments.js#L222-L222)

### Compliance with Turkish Financial Regulations
- PCI DSS:
  - Use PayTR’s iframe to avoid handling cardholder data directly.
- Data retention and privacy:
  - Comply with local data protection requirements.
- Reporting:
  - Maintain audit trails of payment events and callbacks.
- Infrastructure:
  - Use HTTPS and secure environment variables.
- References:
  - [INSTALLATION.md:297-314](file://INSTALLATION.md#L297-L314)

**Section sources**
- [INSTALLATION.md:297-314](file://INSTALLATION.md#L297-L314)