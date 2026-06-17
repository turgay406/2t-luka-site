# Payment Integrations

<cite>
**Referenced Files in This Document**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)
- [config.example.js](file://config.example.js)
- [PaymentIntegrations.js](file://client/src/pages/PaymentIntegrations.js)
- [Checkout.js](file://client/src/pages/Checkout.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Security and Compliance](#security-and-compliance)
9. [International Payments and Currency Handling](#international-payments-and-currency-handling)
10. [Troubleshooting Guide](#troubleshooting-guide)
11. [Integration Guides](#integration-guides)
12. [Conclusion](#conclusion)

## Introduction
This document explains the multi-gateway payment processing implementation for Stripe, Iyzico, and PayTR, along with cash-on-delivery and bank transfer methods. It covers payment workflows, webhook handling, transaction management, security considerations, configuration, error handling, and guidance for extending the system with new payment providers. It also outlines how to customize flows for international payments and regulatory compliance.

## Project Structure
The payment integration spans backend routes, models, and frontend pages:
- Backend routes define payment endpoints, webhooks, and installment/bank transfer helpers.
- The Order model stores payment state, method, and provider-specific details.
- Frontend pages present payment integrations and a checkout form.

```mermaid
graph TB
subgraph "Frontend"
PI["PaymentIntegrations.js"]
CH["Checkout.js"]
end
subgraph "Backend"
RT["routes/payments.js"]
MD["models/Order.js"]
end
PI --> RT
CH --> RT
RT --> MD
```

**Diagram sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)
- [PaymentIntegrations.js](file://client/src/pages/PaymentIntegrations.js)
- [Checkout.js](file://client/src/pages/Checkout.js)

**Section sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)
- [PaymentIntegrations.js](file://client/src/pages/PaymentIntegrations.js)
- [Checkout.js](file://client/src/pages/Checkout.js)

## Core Components
- Payment routes: Stripe Payment Intents, Stripe Webhook, Iyzico simulated payment, PayTR payment initiation and callback, Cash-on-Delivery, Bank Transfer, Installment options, and Payment Status.
- Order model: Tracks payment status, method, provider, and transaction details.
- Configuration: Centralized provider credentials and base URLs.

Key capabilities:
- Stripe: Creates Payment Intents and handles webhooks for success/failure.
- Iyzico: Simulated payment endpoint with structured request/response mapping to Order updates.
- PayTR: Generates a tokenized payment URL and processes callbacks.
- Alternative methods: Cash-on-delivery and bank transfer with reference codes and pending states.
- Installment calculator: Returns fixed plans for a given amount.

**Section sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)
- [config.example.js](file://config.example.js)

## Architecture Overview
The payment system integrates three gateways plus local fallbacks. Stripe uses Payment Intents with server-side webhook verification. Iyzico and PayTR are integrated via server endpoints that construct requests and update orders accordingly. Bank transfers and cash-on-delivery set appropriate statuses for manual reconciliation.

```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "payments.js"
participant Stripe as "Stripe API"
participant Iyzico as "Iyzico API"
participant PayTR as "PayTR API"
participant OrderDB as "Order Model"
Client->>API : Create Payment Intent (Stripe)
API->>Stripe : Create Payment Intent
Stripe-->>API : Payment Intent (client_secret)
API-->>Client : client_secret
Stripe-->>API : Webhook (payment_intent.succeeded/payment_failed)
API->>OrderDB : Update paymentStatus/status
Client->>API : Initiate PayTR payment
API-->>Client : paytr_token + paymentUrl
Client->>PayTR : Redirect to PayTR with token
PayTR-->>API : Callback (status, hash)
API->>OrderDB : Update paymentStatus/status
Client->>API : Create Iyzico payment (simulated)
API->>Iyzico : Simulated request
Iyzico-->>API : Simulated response
API->>OrderDB : Update paymentStatus/status
```

**Diagram sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

## Detailed Component Analysis

### Stripe Integration
- Endpoint: Create Payment Intent
  - Validates order ownership, constructs Payment Intent with amount and currency, and returns client secret.
  - Amount conversion to smallest currency unit is handled before calling Stripe.
- Webhook: payment_intent.succeeded/payment_failed
  - Verifies webhook signature using the configured webhook secret.
  - Updates order paymentStatus and status upon success; sets failure on failure.

```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "payments.js"
participant Stripe as "Stripe"
participant OrderDB as "Order Model"
Client->>API : POST /stripe/create-payment-intent
API->>Stripe : Create Payment Intent
Stripe-->>API : Payment Intent (client_secret)
API-->>Client : {clientSecret, paymentIntentId}
Stripe-->>API : POST /stripe/webhook
API->>API : Verify signature
alt succeeded
API->>OrderDB : Set paid + confirmed
else payment_failed
API->>OrderDB : Set failed
end
API-->>Stripe : {received : true}
```

**Diagram sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

**Section sources**
- [payments.js](file://routes/payments.js)

### Iyzico Integration
- Endpoint: Create Payment
  - Builds a structured request including buyer, shipping/billing addresses, and basket items.
  - Simulates a response and updates the order with payment details when successful.

```mermaid
flowchart TD
Start(["POST /iyzico/create-payment"]) --> LoadOrder["Load Order + populate user/items"]
LoadOrder --> ValidateOrder{"Order exists?"}
ValidateOrder --> |No| Return404["Return 404 Not Found"]
ValidateOrder --> |Yes| BuildRequest["Build Iyzico Request"]
BuildRequest --> CallAPI["Simulate Iyzico API call"]
CallAPI --> Response{"Response status == success?"}
Response --> |Yes| UpdateOrderPaid["Update Order: paid + confirmed + paymentDetails"]
Response --> |No| SkipUpdate["Skip update"]
UpdateOrderPaid --> ReturnSuccess["Return success payload"]
SkipUpdate --> ReturnSuccess
Return404 --> End(["End"])
ReturnSuccess --> End
```

**Diagram sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

**Section sources**
- [payments.js](file://routes/payments.js)

### PayTR Integration
- Endpoint: Create Payment
  - Constructs PayTR parameters including merchant_oid, user info, basket, and a HMAC-SHA256 token.
  - Returns a secure payment URL derived from the token.
- Callback: Processes PayTR callback, verifies status, and updates order accordingly.

```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "payments.js"
participant PayTR as "PayTR"
participant OrderDB as "Order Model"
Client->>API : POST /paytr/create-payment
API->>API : generatePayTRToken()
API-->>Client : {paymentUrl, paytrParams}
Client->>PayTR : Open paymentUrl
PayTR-->>API : POST /paytr/callback (status, total_amount, hash)
API->>OrderDB : Update paymentStatus/status
API-->>PayTR : OK/ERROR
```

**Diagram sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

**Section sources**
- [payments.js](file://routes/payments.js)

### Alternative Payment Methods
- Cash-on-Delivery
  - Confirms order with pending payment status.
- Bank Transfer
  - Provides bank account details and a reference code; sets pending status for manual reconciliation.

```mermaid
flowchart TD
Start(["Initiate Alternative Payment"]) --> Method{"Method"}
Method --> |Cash-on-Delivery| COD["Set status=confirmed, paymentStatus=pending"]
Method --> |Bank Transfer| BT["Generate bankInfo + referenceCode<br/>Set status/pending"]
COD --> End(["Done"])
BT --> End
```

**Diagram sources**
- [payments.js](file://routes/payments.js)

**Section sources**
- [payments.js](file://routes/payments.js)

### Installment Options
- Endpoint: Get installment plans for a given amount.
- Returns fixed plans with rates and monthly amounts.

**Section sources**
- [payments.js](file://routes/payments.js)

### Payment Status Check
- Endpoint: Retrieve current payment status and details for an order (requires ownership or admin role).

**Section sources**
- [payments.js](file://routes/payments.js)

## Dependency Analysis
- Provider libraries and environment variables:
  - Stripe SDK initialized with secret key.
  - PayTR tokenization uses crypto HMAC-SHA256 with merchant key/salt.
  - Iyzico base URL configured via environment.
- Internal dependencies:
  - routes/payments.js depends on Order model for state updates.
  - Frontend pages depend on routes for user actions.

```mermaid
graph LR
CFG["config.example.js"] --> STRIPE["Stripe Secret/Webhook"]
CFG --> IYZICO["Iyzico Keys/BaseURL"]
CFG --> PAYTR["PayTR Merchant Key/Salt"]
STRIPE --> PAY_ROUTES["routes/payments.js"]
IYZICO --> PAY_ROUTES
PAYTR --> PAY_ROUTES
PAY_ROUTES --> ORDER["models/Order.js"]
```

**Diagram sources**
- [config.example.js](file://config.example.js)
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

**Section sources**
- [config.example.js](file://config.example.js)
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

## Performance Considerations
- Minimize synchronous I/O in hot paths; keep webhook handlers lightweight.
- Cache frequently accessed order data when safe.
- Use streaming for raw webhook bodies when applicable.
- Monitor provider latency and set conservative timeouts for external calls.
- Offload heavy tasks to background jobs if needed.

## Security and Compliance
- PCI DSS
  - Do not store sensitive card data. Stripe Payment Intents and PayTR tokenization avoid raw PAN/CVC storage.
- Webhook Security
  - Stripe webhook signature verification is implemented server-side.
  - PayTR callback should validate hash before updating order.
- Tokenization and Encryption
  - PayTR uses HMAC-SHA256 with merchant key/salt for token generation.
- Data Validation
  - Validate order ownership and existence before processing payments.
  - Sanitize and validate request payloads.
- Logging and Auditing
  - Log webhook events and payment updates with minimal PII.
- Fraud Detection
  - Stripe provides built-in risk management; integrate with provider tools.
  - Iyzico response includes a fraud status field in simulation; extend to real API usage.
- Regulatory Compliance
  - Maintain audit trails for refunds and disputes.
  - Respect regional regulations (e.g., PSD2, PCI SAQ).

**Section sources**
- [payments.js](file://routes/payments.js)
- [config.example.js](file://config.example.js)

## International Payments and Currency Handling
- Currency defaults and conversions:
  - Stripe expects minor units; ensure conversion before calling the API.
  - Current implementation defaults to TRY for Iyzico and PayTR; adjust as needed.
- Multi-currency considerations:
  - Add currency parameter to payment intents and gateway requests.
  - Store currency on the Order model and handle provider-specific currency codes.
  - Consider exchange rate handling and rounding policies.
- Regional support:
  - Configure provider base URLs per region.
  - Ensure billing/shipping address fields meet provider requirements.

**Section sources**
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

## Troubleshooting Guide
Common issues and resolutions:
- Stripe Webhook Signature Verification Failed
  - Ensure webhook secret is correct and matches provider configuration.
  - Confirm endpoint receives raw JSON body.
- PayTR Callback Hash Mismatch
  - Recompute HMAC-SHA256 using merchant key/salt and compare with received hash.
- Order Not Found or Access Denied
  - Verify orderId and user ownership/admin privileges for status checks.
- Payment Status Not Updating
  - Confirm webhook is reachable and properly configured in provider dashboard.
  - Check server logs for errors during webhook processing.
- Iyzico Simulation Limitation
  - Replace simulated response with actual API calls and proper error handling.

**Section sources**
- [payments.js](file://routes/payments.js)

## Integration Guides

### Adding a New Payment Gateway
Steps to integrate a new provider:
1. Define configuration keys in the configuration file under the payments section.
2. Create endpoints in routes/payments.js:
   - Payment initiation: build provider-specific request, call API, return client-facing URL/token.
   - Callback/webhook: verify signatures/hashes, update order paymentStatus/status.
3. Extend Order model if needed (add provider-specific fields).
4. Update frontend pages to trigger the new flow.
5. Add tests for happy and error paths.
6. Document provider-specific requirements (currencies, regions, compliance).

**Section sources**
- [config.example.js](file://config.example.js)
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)

### Customizing Payment Flows
- Modify status transitions: adjust order status and paymentStatus updates in routes.
- Add installment plans: extend the installment-options endpoint with provider-specific rules.
- Customize checkout UI: update Checkout.js to collect required fields for the chosen provider.
- Regional customization: adjust currency, locales, and address requirements.

**Section sources**
- [payments.js](file://routes/payments.js)
- [Checkout.js](file://client/src/pages/Checkout.js)

## Conclusion
The system provides a modular foundation for multi-gateway payments with Stripe, Iyzico, and PayTR, complemented by cash-on-delivery and bank transfer options. It emphasizes secure webhook handling, tokenization, and order state management. Extending support to additional providers or regions requires minimal changes to configuration, routes, and models, while maintaining strong security and compliance practices.