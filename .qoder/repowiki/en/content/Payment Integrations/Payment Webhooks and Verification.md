# Payment Webhooks and Verification

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [payments.js](file://routes/payments.js)
- [Order.js](file://models/Order.js)
- [auth.js](file://middleware/auth.js)
- [config.example.js](file://config.example.js)
- [emailService.js](file://utils/emailService.js)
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
This document explains the payment webhook handling and transaction verification implementation for the platform. It covers endpoint design, signature verification, event processing workflows, payment status synchronization, order fulfillment triggers, refund notifications, security measures, error handling, and operational monitoring. The focus is on Stripe and PayTR webhooks, with guidance applicable to other providers.

## Project Structure
The payment webhook logic resides in the payments route module and integrates with the Express server, authentication middleware, and the Order model. Configuration for payment providers is centralized in the configuration file.

```mermaid
graph TB
Server["Express Server<br/>server.js"] --> PaymentsRoute["Payments Route<br/>routes/payments.js"]
PaymentsRoute --> Stripe["Stripe SDK"]
PaymentsRoute --> OrderModel["Order Model<br/>models/Order.js"]
PaymentsRoute --> AuthMW["Auth Middleware<br/>middleware/auth.js"]
PaymentsRoute --> Config["Config<br/>config.example.js"]
PaymentsRoute --> EmailSvc["Email Service<br/>utils/emailService.js"]
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [config.example.js:1-152](file://config.example.js#L1-L152)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)
- [payments.js:1-418](file://routes/payments.js#L1-L418)

## Core Components
- Stripe webhook endpoint: Validates signatures and updates order payment status based on event type.
- PayTR callback endpoint: Processes payment outcomes after customer redirection.
- Order model: Stores payment status, provider metadata, and fulfillment state.
- Authentication middleware: Ensures protected endpoints are accessed by authorized users.
- Configuration: Centralizes provider secrets and keys.

Key implementation references:
- Stripe webhook handler and event processing: [payments.js:43-89](file://routes/payments.js#L43-L89)
- PayTR callback handler: [payments.js:252-280](file://routes/payments.js#L252-L280)
- Order model schema and enums: [Order.js:3-64](file://models/Order.js#L3-L64)
- Authentication middleware: [auth.js:4-27](file://middleware/auth.js#L4-L27)
- Provider configuration: [config.example.js:33-49](file://config.example.js#L33-L49)

**Section sources**
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [payments.js:252-280](file://routes/payments.js#L252-L280)
- [Order.js:3-64](file://models/Order.js#L3-L64)
- [auth.js:4-27](file://middleware/auth.js#L4-L27)
- [config.example.js:33-49](file://config.example.js#L33-L49)

## Architecture Overview
The webhook architecture follows a secure, event-driven pattern:
- Webhook requests arrive at dedicated endpoints.
- Signature verification ensures authenticity.
- Event-specific logic updates the Order entity.
- Logging and optional notifications capture outcomes.

```mermaid
sequenceDiagram
participant PG as "Payment Gateway"
participant API as "Payments Route<br/>routes/payments.js"
participant STR as "Stripe SDK"
participant DB as "Order Model<br/>models/Order.js"
PG->>API : "POST /api/payments/stripe/webhook"
API->>STR : "constructEvent(body, signature, secret)"
STR-->>API : "Event object"
API->>DB : "Update order by metadata.orderId"
DB-->>API : "Updated order"
API-->>PG : "200 OK { received : true }"
```

**Diagram sources**
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [Order.js:3-64](file://models/Order.js#L3-L64)

## Detailed Component Analysis

### Stripe Webhook Endpoint
- Endpoint: POST /api/payments/stripe/webhook
- Request body: raw JSON (required for signature verification)
- Signature verification: Uses Stripe’s constructEvent with the configured webhook secret
- Event handling:
  - payment_intent.succeeded: marks order as paid and confirmed, stores transactionId/provider/amount
  - payment_intent.payment_failed: marks order as failed
- Response: Returns { received: true } on success

```mermaid
flowchart TD
Start(["Receive webhook"]) --> Verify["Verify signature with Stripe secret"]
Verify --> Verified{"Signature valid?"}
Verified --> |No| Error["Return 400"]
Verified --> |Yes| Switch["Switch on event.type"]
Switch --> Paid["payment_intent.succeeded<br/>Update order: paid + confirmed<br/>Set transactionId/provider/amount"]
Switch --> Failed["payment_intent.payment_failed<br/>Update order: failed"]
Switch --> Other["Other events<br/>Log unhandled type"]
Paid --> Ack["Return 200 { received: true }"]
Failed --> Ack
Other --> Ack
```

**Diagram sources**
- [payments.js:43-89](file://routes/payments.js#L43-L89)

Security and validation highlights:
- Signature verification prevents spoofed events.
- Uses raw body parsing to compute signature correctly.
- Logs failures and unhandled event types for observability.

Operational notes:
- The orderId is retrieved from event.data.object.metadata.orderId.
- Amount normalization converts cents to currency units.

**Section sources**
- [payments.js:43-89](file://routes/payments.js#L43-L89)
- [config.example.js:35-38](file://config.example.js#L35-L38)

### PayTR Callback Endpoint
- Endpoint: POST /api/payments/paytr/callback
- Request body: JSON with merchant_oid, status, total_amount, hash
- Validation: Hash verification is noted as required for security
- Outcome:
  - status == success: mark order as paid and confirmed, set provider and amount
  - otherwise: mark order as failed
- Response: 200 OK on success, 500 ERROR on failure

```mermaid
flowchart TD
Start(["Receive PayTR callback"]) --> Parse["Parse body: merchant_oid, status, total_amount, hash"]
Parse --> HashCheck["Verify hash (security requirement)"]
HashCheck --> HashOK{"Hash valid?"}
HashOK --> |No| FailResp["Return ERROR 500"]
HashOK --> |Yes| StatusCheck{"status == success?"}
StatusCheck --> |Yes| MarkPaid["Update order: paid + confirmed<br/>Set provider and amount"]
StatusCheck --> |No| MarkFailed["Update order: failed"]
MarkPaid --> OkResp["Return OK 200"]
MarkFailed --> OkResp
```

**Diagram sources**
- [payments.js:252-280](file://routes/payments.js#L252-L280)

Security note:
- The implementation comments indicate hash verification is required. Ensure the hash is computed using the merchant key and validated before updating the order.

**Section sources**
- [payments.js:252-280](file://routes/payments.js#L252-L280)
- [config.example.js:44-48](file://config.example.js#L44-L48)

### Order Fulfillment Triggers
- Payment success triggers order status change to confirmed and paymentStatus to paid.
- Payment failure sets paymentStatus to failed.
- Additional fulfillment steps (e.g., inventory adjustment, shipping) are not implemented in the referenced files; they would typically follow payment confirmation.

Order schema highlights:
- status enum includes pending, confirmed, processing, shipped, delivered, cancelled, refunded
- paymentStatus enum includes pending, paid, failed, refunded
- paymentDetails includes transactionId, provider, and installments

**Section sources**
- [Order.js:18-33](file://models/Order.js#L18-L33)
- [Order.js:3-64](file://models/Order.js#L3-L64)

### Refund Notifications
- The current webhook handlers update paymentStatus on failure but do not handle refund events.
- To support refunds, add a case for refund events (e.g., payment_intent.refunded) and update order.paymentStatus to refunded and status accordingly.

Recommended extension:
- Add a case for refund events and update the Order entity to reflect refunded state.

**Section sources**
- [payments.js:56-86](file://routes/payments.js#L56-L86)
- [Order.js:23-27](file://models/Order.js#L23-L27)

### Security Measures for Webhook Validation
- Stripe signature verification: Implemented via constructEvent with webhook secret.
- PayTR hash verification: Explicitly noted as required in the callback handler.
- IP whitelisting: Not implemented in the referenced code; consider adding provider-specific IP allowlists at the infrastructure level (e.g., reverse proxy or cloud firewall).
- Request authentication: Stripe webhook does not require JWT; ensure endpoints are behind HTTPS and use signed webhooks.

Environment configuration:
- Stripe webhook secret and PayTR merchant credentials are configured centrally.

**Section sources**
- [payments.js:48-53](file://routes/payments.js#L48-L53)
- [payments.js:257-258](file://routes/payments.js#L257-L258)
- [config.example.js:35-48](file://config.example.js#L35-L48)

### Error Handling Strategies
Current behavior:
- Stripe webhook: On signature failure, returns 400 with error message.
- PayTR callback: On hash mismatch or errors, returns 500 ERROR.
- General: Try/catch blocks wrap handlers to prevent unhandled exceptions.

Recommended improvements:
- Retry mechanism: Implement exponential backoff retries for transient failures.
- Dead letter queue: Queue failed webhook events for manual inspection and retry.
- Idempotency: Use event IDs to prevent duplicate processing.
- Monitoring: Log all webhook events and errors with correlation IDs.

**Section sources**
- [payments.js:48-53](file://routes/payments.js#L48-L53)
- [payments.js:277-279](file://routes/payments.js#L277-L279)

### Monitoring Webhook Health and Logging
- Logging: Both handlers log outcomes (e.g., payment succeeded/failed).
- Health checks: The server exposes a /health endpoint for basic uptime checks.
- Observability: Add structured logs with timestamps, event IDs, and outcome details.

**Section sources**
- [payments.js:71-81](file://routes/payments.js#L71-L81)
- [server.js:51-59](file://server.js#L51-L59)

## Dependency Analysis
The payments route depends on:
- Stripe SDK for signature verification and event construction
- Order model for persistence
- Authentication middleware for protected endpoints
- Configuration for provider secrets

```mermaid
graph LR
Payments["routes/payments.js"] --> StripeSDK["stripe (SDK)"]
Payments --> OrderModel["models/Order.js"]
Payments --> AuthMW["middleware/auth.js"]
Payments --> Config["config.example.js"]
```

**Diagram sources**
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [config.example.js:35-48](file://config.example.js#L35-L48)

**Section sources**
- [payments.js:1-6](file://routes/payments.js#L1-L6)
- [config.example.js:35-48](file://config.example.js#L35-L48)

## Performance Considerations
- Keep webhook handlers synchronous and fast; offload heavy work to background jobs.
- Use connection pooling and avoid blocking I/O in webhook handlers.
- Monitor latency and throughput of webhook endpoints.

## Troubleshooting Guide
Common issues and resolutions:
- Signature verification failure (Stripe): Verify webhook secret and signing secret match. Confirm the endpoint is receiving raw JSON and the header is present.
- PayTR hash mismatch: Ensure hash is computed using the merchant key and salt per provider requirements.
- Order not found: Confirm metadata.orderId is present in the payment intent and matches an existing order.
- Duplicate events: Implement idempotency using event IDs to avoid double-processing.
- Infrastructure-level problems: Check network connectivity, SSL termination, and reverse proxy configuration.

Operational checks:
- Review server logs for webhook errors and unhandled event types.
- Use the /health endpoint to confirm service availability.

**Section sources**
- [payments.js:48-53](file://routes/payments.js#L48-L53)
- [payments.js:257-258](file://routes/payments.js#L257-L258)
- [server.js:51-59](file://server.js#L51-L59)

## Conclusion
The platform implements secure Stripe webhook handling with signature verification and event-driven order updates. PayTR callback processing is present with a noted hash verification requirement. The Order model supports payment status synchronization and fulfillment triggers. Enhancements such as refund event handling, robust retry/backoff, dead letter queues, and idempotency would further strengthen reliability and observability.