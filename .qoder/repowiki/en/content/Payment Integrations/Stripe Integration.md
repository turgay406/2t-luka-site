# Stripe Integration

<cite>
**Referenced Files in This Document**
- [payments.js](file://routes/payments.js)
- [config.example.js](file://config.example.js)
- [package.json](file://package.json)
- [Checkout.js](file://client/src/pages/Checkout.js)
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
10. [Appendices](#appendices)

## Introduction
This document explains how Stripe payment integration is implemented in the project, focusing on backend endpoints for payment intent creation and webhook handling, and how the frontend integrates with Stripe for secure checkout. It also outlines configuration requirements, environment setup, error handling, and security best practices. Where applicable, it highlights areas requiring extension for full Stripe Elements integration, 3D Secure support, subscriptions, and refunds.

## Project Structure
The Stripe integration spans backend routes and frontend pages:
- Backend: Express routes handle payment intent creation and Stripe webhook events.
- Frontend: Checkout page demonstrates a placeholder form; Stripe Elements integration is not present in the current codebase.
- Configuration: Environment variables define Stripe keys and webhook secrets.

```mermaid
graph TB
subgraph "Frontend"
FE_Checkout["Checkout Page<br/>(client/src/pages/Checkout.js)"]
FE_PaymentIntegrations["Payment Integrations Page<br/>(client/src/pages/PaymentIntegrations.js)"]
end
subgraph "Backend"
BE_Routes["Payments Routes<br/>(routes/payments.js)"]
BE_Stripe["Stripe SDK"]
BE_DB["Order Model"]
end
FE_Checkout --> BE_Routes
FE_PaymentIntegrations --> BE_Routes
BE_Routes --> BE_Stripe
BE_Routes --> BE_DB
```

**Diagram sources**
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)

**Section sources**
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)

## Core Components
- Payment Intent creation endpoint: Creates a Stripe PaymentIntent and returns a client secret for the frontend to confirm.
- Stripe webhook endpoint: Verifies webhook signatures and updates order payment status based on payment intent events.
- Configuration: Stripe secret key and webhook secret are loaded from environment variables.

Key implementation references:
- Payment Intent creation: [routes/payments.js:11-41](file://routes/payments.js#L11-L41)
- Webhook handling: [routes/payments.js:44-84](file://routes/payments.js#L44-L84)
- Configuration placeholders: [config.example.js:34-36](file://config.example.js#L34-L36)

**Section sources**
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [payments.js:44-84](file://routes/payments.js#L44-L84)
- [config.example.js:34-36](file://config.example.js#L34-L36)

## Architecture Overview
The system follows a standard Stripe PaymentIntents flow:
- Frontend requests a PaymentIntent from the backend.
- Backend creates a PaymentIntent via Stripe SDK and returns a client secret.
- Frontend confirms the PaymentIntent using Stripe.js (not shown in current code).
- Stripe sends webhook events to the backend for payment status updates.
- Backend updates the order accordingly.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Backend as "Payments Routes"
participant Stripe as "Stripe API"
participant DB as "Order Model"
Client->>Backend : "POST /stripe/create-payment-intent"
Backend->>Stripe : "Create PaymentIntent"
Stripe-->>Backend : "client_secret + paymentIntentId"
Backend-->>Client : "{clientSecret, paymentIntentId}"
Note over Client,Stripe : "Frontend confirms PaymentIntent using Stripe.js"
Stripe-->>Backend : "Webhook event (payment_intent.succeeded/payment_failed)"
Backend->>DB : "Update order paymentStatus and details"
Backend-->>Stripe : "200 OK"
```

**Diagram sources**
- [payments.js:11-41](file://routes/payments.js#L11-L41)
- [payments.js:44-84](file://routes/payments.js#L44-L84)

## Detailed Component Analysis

### Payment Intent Creation Endpoint
Purpose:
- Validates order ownership, constructs a PaymentIntent with amount and currency, and returns clientSecret and paymentIntentId.

Processing logic:
- Extracts amount, currency, and orderId from request body.
- Fetches and validates the order belongs to the authenticated user.
- Calls Stripe SDK to create a PaymentIntent with metadata containing orderId and userId.
- Returns clientSecret and paymentIntentId to the frontend.

Security and error handling:
- Returns 404 if order not found.
- Returns 403 if user lacks permission to access the order.
- Returns 500 with error message on internal failures.

Operational notes:
- Amount is converted to the smallest currency unit (e.g., cents) before calling Stripe.
- Currency defaults to Turkish Lira if unspecified.

**Section sources**
- [payments.js:11-41](file://routes/payments.js#L11-L41)

### Stripe Webhook Endpoint
Purpose:
- Receives and verifies webhook events from Stripe.
- Updates order payment status based on payment intent events.

Processing logic:
- Reads Stripe-Signature header and constructs event using webhook secret.
- Switches on event.type to handle payment_intent.succeeded and payment_intent.payment_failed.
- Updates order with payment status, provider, transactionId, and amount.

Security and error handling:
- Signature verification failure returns 400 with error message.
- Logs success and failure events for observability.

Operational notes:
- Metadata from PaymentIntent is used to locate the order record.
- Amount stored in order reflects the original amount in Stripe units.

**Section sources**
- [payments.js:44-84](file://routes/payments.js#L44-L84)

### Frontend Integration Points
Current state:
- Checkout page contains placeholder form fields for card details.
- Payment Integrations page indicates Stripe is currently inactive in the UI.

Recommendations:
- Integrate Stripe.js and Elements in the Checkout page to collect card details securely.
- Confirm PaymentIntent on the frontend using the returned clientSecret.
- Implement 3D Secure authentication flows via Stripe.js.
- Ensure PCI compliance by avoiding raw card data handling on the client.

**Section sources**
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [PaymentIntegrations.js:1-24](file://client/src/pages/PaymentIntegrations.js#L1-L24)

### Configuration and Environment Setup
Required environment variables:
- STRIPE_SECRET_KEY: Secret key for Stripe API calls.
- STRIPE_WEBHOOK_SECRET: Secret used to verify webhook signatures.

Configuration reference:
- Example configuration entries: [config.example.js:34-36](file://config.example.js#L34-L36)

Dependencies:
- Stripe SDK is included via package.json.

**Section sources**
- [config.example.js:34-36](file://config.example.js#L34-L36)
- [package.json](file://package.json)

## Dependency Analysis
- Backend depends on the Stripe SDK for PaymentIntent creation and webhook verification.
- Backend persists order updates after receiving webhook events.
- Frontend requires Stripe.js and Elements for secure card collection and confirmation.

```mermaid
graph LR
StripeSDK["Stripe SDK"] --> PaymentsRoutes["Payments Routes"]
PaymentsRoutes --> OrderModel["Order Model"]
StripeAPI["Stripe API"] --> PaymentsRoutes
StripeAPI --> StripeWebhooks["Stripe Webhooks"]
StripeWebhooks --> PaymentsRoutes
```

**Diagram sources**
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [package.json](file://package.json)

**Section sources**
- [payments.js:1-418](file://routes/payments.js#L1-L418)
- [package.json](file://package.json)

## Performance Considerations
- Minimize round-trips: Create PaymentIntent and confirm in a single flow.
- Use appropriate caching for product prices and shipping costs to avoid stale totals.
- Monitor webhook latency and implement idempotency on the backend to prevent duplicate updates.
- Scale webhook processing with queue-backed workers if throughput increases.

## Troubleshooting Guide
Common issues and resolutions:
- Webhook signature verification fails:
  - Verify STRIPE_WEBHOOK_SECRET matches the value configured in Stripe Dashboard.
  - Ensure the endpoint receives raw JSON bodies and the Stripe-Signature header is present.
  - Reference: [routes/payments.js:44-53](file://routes/payments.js#L44-L53)
- Payment status not updating:
  - Confirm metadata orderId is set during PaymentIntent creation.
  - Verify webhook endpoint URL is configured in Stripe Dashboard.
  - Reference: [routes/payments.js:24-31](file://routes/payments.js#L24-L31), [routes/payments.js:56-82](file://routes/payments.js#L56-L82)
- Incorrect amount stored:
  - Ensure amount is converted to the smallest currency unit before calling Stripe.
  - Reference: [routes/payments.js:24-26](file://routes/payments.js#L24-L26), [routes/payments.js:64-68](file://routes/payments.js#L64-L68)
- Frontend errors:
  - Implement proper error handling for PaymentIntent confirmation.
  - Ensure Stripe.js is loaded and Elements are mounted correctly.
  - Reference: [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)

**Section sources**
- [payments.js:44-84](file://routes/payments.js#L44-L84)
- [payments.js:11-41](file://routes/payments.js#L11-L41)

## Conclusion
The backend provides a solid foundation for Stripe integration with PaymentIntent creation and webhook handling. To achieve a complete, PCI-compliant checkout experience, integrate Stripe.js and Elements in the frontend, implement 3D Secure flows, and extend the backend to support subscriptions, plans, and refunds. Ensure environment variables are properly configured and monitored for webhook delivery.

## Appendices

### Configuration Examples
- Test environment variables:
  - STRIPE_SECRET_KEY: sk_test_...
  - STRIPE_WEBHOOK_SECRET: whsec_...
- Production environment variables:
  - STRIPE_SECRET_KEY: sk_live_...
  - STRIPE_WEBHOOK_SECRET: whsec_...

Reference: [config.example.js:34-36](file://config.example.js#L34-L36)

### Security Best Practices
- Never log or transmit raw card data.
- Use Stripe.js and Elements to tokenize card data on the client.
- Verify webhook signatures using the webhook secret.
- Implement idempotent order updates to handle retries safely.
- Restrict order access to the authenticated user.

### International Payments and Currency
- Supported currencies depend on Stripe account configuration.
- Convert amounts to the smallest currency unit before calling Stripe.
- Consider currency conversion at the application level if accepting multiple currencies.

### Stripe Connect for Marketplaces
- Not implemented in the current codebase.
- To enable marketplace payouts, configure Stripe Connect accounts and use Stripe SDK to create connected charges and transfers.
- Add endpoints to manage connected accounts and payouts.