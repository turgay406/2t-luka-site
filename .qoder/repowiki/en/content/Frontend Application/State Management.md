# State Management

<cite>
**Referenced Files in This Document**
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [App.js](file://client/src/App.js)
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
This document explains the state management system built with React Context API. It focuses on three main providers:
- AuthContext: Authentication state and actions
- CartContext: Shopping cart state and calculations
- SocketContext: Real-time communication via WebSocket

It covers provider setup, consumer patterns, state update mechanisms, usage examples in components, persistence strategies, performance optimizations, and how contexts influence component re-rendering.

## Project Structure
The state management is organized under a dedicated contexts folder with three providers and their associated hooks. Consumers are used widely across components and pages.

```mermaid
graph TB
subgraph "Client Application"
APP["App.js"]
subgraph "Context Providers"
AUTH["AuthContext.js"]
CART["CartContext.js"]
SOCKET["SocketContext.js"]
end
subgraph "Consumers"
HOME["Pages/Home.js"]
PRODUCT["Components/ProductCard.js"]
end
end
APP --> AUTH
APP --> CART
APP --> SOCKET
HOME --> AUTH
HOME --> CART
HOME --> SOCKET
PRODUCT --> CART
PRODUCT --> AUTH
```

**Diagram sources**
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)

**Section sources**
- [App.js:1-17](file://client/src/App.js#L1-L17)

## Core Components
This section documents the three context providers, their state shape, reducers, and exported hooks.

- AuthContext
  - Purpose: Manage authentication lifecycle, user profile, and session persistence.
  - Key state fields: user, token, isAuthenticated, loading.
  - Actions: USER_LOADED, REGISTER_SUCCESS, LOGIN_SUCCESS, REGISTER_FAIL, AUTH_ERROR, LOGIN_FAIL, LOGOUT, UPDATE_PROFILE.
  - Persistence: Uses localStorage for token; updates axios defaults automatically.
  - Exposed methods: register, login, logout, updateProfile, changePassword, addAddress, loadUser.
  - Hook: useAuth.

- CartContext
  - Purpose: Manage shopping cart items, totals, coupons, and persistence.
  - Key state fields: items, total, subtotal, tax, shipping, discount, appliedCoupons, loading.
  - Actions: LOAD_CART, ADD_ITEM, UPDATE_QUANTITY, REMOVE_ITEM, CLEAR_CART, APPLY_COUPON, REMOVE_COUPON, UPDATE_TOTALS, SET_LOADING.
  - Persistence: Persists to localStorage and recalculates totals on changes.
  - Exposed methods: addToCart, updateQuantity, removeFromCart, clearCart, applyCoupon, removeCoupon, getCartSummary.
  - Hook: useCart.
  - Dependencies: Reads user role and dealer pricing from AuthContext.

- SocketContext
  - Purpose: Manage real-time events, notifications, live support, and marketing signals.
  - Key state fields: socket, connected, notifications, supportMessages, onlineUsers.
  - Events: notification, support_message, whatsapp_order_status, cart_reminder, exit_offer, stock_update, online_users, admin_notification, new_support_request.
  - Exposed methods: joinSupport, sendSupportMessage, sendWhatsAppOrder, watchProduct, unwatchProduct, triggerExitIntent, notifyCartAbandoned, markNotificationAsRead, clearNotifications.
  - Hook: useSocket.
  - Dependencies: Requires token and user from AuthContext.

**Section sources**
- [AuthContext.js:6-51](file://client/src/contexts/AuthContext.js#L6-L51)
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)
- [CartContext.js:6-109](file://client/src/contexts/CartContext.js#L6-L109)
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)

## Architecture Overview
The three contexts are independent but interconnected. AuthContext provides credentials and user identity. CartContext depends on AuthContext for pricing and persists state locally. SocketContext depends on AuthContext for authentication and exposes real-time features.

```mermaid
graph TB
AUTH["AuthContext<br/>user, token, isAuthenticated, loading<br/>register, login, logout, updateProfile, changePassword, addAddress"]
CART["CartContext<br/>items, totals, coupons, loading<br/>addToCart, updateQuantity, removeFromCart, clearCart, applyCoupon, removeCoupon, getCartSummary"]
SOCKET["SocketContext<br/>socket, connected, notifications, supportMessages, onlineUsers<br/>joinSupport, sendSupportMessage, sendWhatsAppOrder, watchProduct, unwatchProduct, triggerExitIntent, notifyCartAbandoned, markNotificationAsRead, clearNotifications"]
AUTH --> CART
AUTH --> SOCKET
CART --> SOCKET
```

**Diagram sources**
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)

## Detailed Component Analysis

### AuthContext Provider
- Setup
  - Creates a reducer-driven context with initial state hydrated from localStorage.
  - Automatically attaches Authorization header to axios requests based on token.
  - Loads user on mount if a token exists.
- State Updates
  - Dispatches actions for successful registration/login, errors, logout, and profile updates.
- Persistence
  - Stores and removes token in localStorage; clears axios header when token is removed.
- Consumer Pattern
  - Components call useAuth to access state and methods.
- Example Usage Paths
  - [AuthContext.js:207-222](file://client/src/contexts/AuthContext.js#L207-L222)
  - [AuthContext.js:225-231](file://client/src/contexts/AuthContext.js#L225-L231)

```mermaid
sequenceDiagram
participant Comp as "Component"
participant Auth as "AuthProvider"
participant Axios as "axios"
Comp->>Auth : "login(email, password)"
Auth->>Axios : "POST /api/auth/login"
Axios-->>Auth : "{ token, user }"
Auth->>Auth : "dispatch(LOGIN_SUCCESS)"
Auth->>Axios : "set Authorization header"
Auth-->>Comp : "updated state + methods"
```

**Diagram sources**
- [AuthContext.js:103-124](file://client/src/contexts/AuthContext.js#L103-L124)
- [AuthContext.js:57-63](file://client/src/contexts/AuthContext.js#L57-L63)

**Section sources**
- [AuthContext.js:6-11](file://client/src/contexts/AuthContext.js#L6-L11)
- [AuthContext.js:13-51](file://client/src/contexts/AuthContext.js#L13-L51)
- [AuthContext.js:57-63](file://client/src/contexts/AuthContext.js#L57-L63)
- [AuthContext.js:66-76](file://client/src/contexts/AuthContext.js#L66-L76)
- [AuthContext.js:78-124](file://client/src/contexts/AuthContext.js#L78-L124)
- [AuthContext.js:127-129](file://client/src/contexts/AuthContext.js#L127-L129)
- [AuthContext.js:132-152](file://client/src/contexts/AuthContext.js#L132-L152)
- [AuthContext.js:155-173](file://client/src/contexts/AuthContext.js#L155-L173)
- [AuthContext.js:176-196](file://client/src/contexts/AuthContext.js#L176-L196)
- [AuthContext.js:199-205](file://client/src/contexts/AuthContext.js#L199-L205)
- [AuthContext.js:207-222](file://client/src/contexts/AuthContext.js#L207-L222)
- [AuthContext.js:225-231](file://client/src/contexts/AuthContext.js#L225-L231)

### CartContext Provider
- Setup
  - Initializes state and loads persisted cart from localStorage on mount.
  - Subscribes to state changes to persist and recalculate totals.
- State Updates
  - Adds, updates, removes items; applies/removes coupons; computes totals (subtotal, tax, shipping, discount).
- Persistence
  - Persists entire state to localStorage; recalculates totals after each change.
- Pricing Logic
  - Adjusts product price for dealers based on special prices or discount rate.
- Real-time Integration
  - Emits cart abandonment event via WebSocket after inactivity.
- Consumer Pattern
  - Components call useCart to manage cart operations and read summary.
- Example Usage Paths
  - [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)
- [CartContext.js:135-149](file://client/src/contexts/CartContext.js#L135-L149)
- [CartContext.js:152-192](file://client/src/contexts/CartContext.js#L152-L192)
- [CartContext.js:195-215](file://client/src/contexts/CartContext.js#L195-L215)
- [CartContext.js:218-223](file://client/src/contexts/CartContext.js#L218-L223)
- [CartContext.js:226-228](file://client/src/contexts/CartContext.js#L226-L228)
- [CartContext.js:231-269](file://client/src/contexts/CartContext.js#L231-L269)
- [CartContext.js:272-280](file://client/src/contexts/CartContext.js#L272-L280)
- [CartContext.js:283-292](file://client/src/contexts/CartContext.js#L283-L292)
- [CartContext.js:295-310](file://client/src/contexts/CartContext.js#L295-L310)
- [CartContext.js:312-327](file://client/src/contexts/CartContext.js#L312-L327)
- [CartContext.js:330-336](file://client/src/contexts/CartContext.js#L330-L336)

```mermaid
flowchart TD
Start(["Add to Cart"]) --> StockCheck["Check stock availability"]
StockCheck --> EnoughStock{"Enough stock?"}
EnoughStock --> |No| ReturnFail["Return failure message"]
EnoughStock --> |Yes| PriceCalc["Compute final price<br/>considering dealer pricing"]
PriceCalc --> AddItem["Dispatch ADD_ITEM"]
AddItem --> Persist["Persist to localStorage"]
Persist --> Recalc["Recalculate totals"]
Recalc --> UpdateState["Update subtotal/tax/shipping/total"]
UpdateState --> End(["Done"])
ReturnFail --> End
```

**Diagram sources**
- [CartContext.js:152-192](file://client/src/contexts/CartContext.js#L152-L192)
- [CartContext.js:135-149](file://client/src/contexts/CartContext.js#L135-L149)
- [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)

**Section sources**
- [CartContext.js:6-15](file://client/src/contexts/CartContext.js#L6-L15)
- [CartContext.js:17-109](file://client/src/contexts/CartContext.js#L17-L109)
- [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)
- [CartContext.js:135-149](file://client/src/contexts/CartContext.js#L135-L149)
- [CartContext.js:152-192](file://client/src/contexts/CartContext.js#L152-L192)
- [CartContext.js:195-215](file://client/src/contexts/CartContext.js#L195-L215)
- [CartContext.js:218-223](file://client/src/contexts/CartContext.js#L218-L223)
- [CartContext.js:226-228](file://client/src/contexts/CartContext.js#L226-L228)
- [CartContext.js:231-269](file://client/src/contexts/CartContext.js#L231-L269)
- [CartContext.js:272-280](file://client/src/contexts/CartContext.js#L272-L280)
- [CartContext.js:283-292](file://client/src/contexts/CartContext.js#L283-L292)
- [CartContext.js:295-310](file://client/src/contexts/CartContext.js#L295-L310)
- [CartContext.js:312-327](file://client/src/contexts/CartContext.js#L312-L327)
- [CartContext.js:330-336](file://client/src/contexts/CartContext.js#L330-L336)

### SocketContext Provider
- Setup
  - Establishes a WebSocket connection using the token from AuthContext.
  - Subscribes to connection and event lifecycles.
- Events and Handlers
  - Handles notifications, support messages, WhatsApp order status, cart reminders, exit offers, stock updates, online users, and admin notifications.
- Methods
  - Provides methods to join support, send messages, trigger exit intent, watch/unwatch products, and notify cart abandonment.
- Consumer Pattern
  - Components call useSocket to access state and emit events.
- Example Usage Paths
  - [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)
- [SocketContext.js:169-184](file://client/src/contexts/SocketContext.js#L169-L184)
- [SocketContext.js:193-199](file://client/src/contexts/SocketContext.js#L193-L199)

```mermaid
sequenceDiagram
participant Comp as "Component"
participant Sock as "SocketProvider"
participant WS as "Server"
Comp->>Sock : "sendSupportMessage(text)"
Sock->>WS : "emit support_message { message }"
WS-->>Sock : "on support_message"
Sock->>Sock : "update supportMessages"
Sock-->>Comp : "state updates"
```

**Diagram sources**
- [SocketContext.js:112-116](file://client/src/contexts/SocketContext.js#L112-L116)
- [SocketContext.js:44-46](file://client/src/contexts/SocketContext.js#L44-L46)

**Section sources**
- [SocketContext.js:8-14](file://client/src/contexts/SocketContext.js#L8-L14)
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)
- [SocketContext.js:169-184](file://client/src/contexts/SocketContext.js#L169-L184)
- [SocketContext.js:193-199](file://client/src/contexts/SocketContext.js#L193-L199)

## Dependency Analysis
- AuthContext is foundational; it influences CartContext (dealer pricing) and SocketContext (authentication).
- CartContext depends on AuthContext for user identity and role.
- SocketContext depends on AuthContext for token and user metadata.
- Consumers (components/pages) depend on these contexts for state and actions.

```mermaid
graph LR
Auth["AuthContext"] --> Cart["CartContext"]
Auth --> Socket["SocketContext"]
Cart --> Socket
```

**Diagram sources**
- [CartContext.js:113](file://client/src/contexts/CartContext.js#L113)
- [SocketContext.js:14](file://client/src/contexts/SocketContext.js#L14)

**Section sources**
- [CartContext.js:113](file://client/src/contexts/CartContext.js#L113)
- [SocketContext.js:14](file://client/src/contexts/SocketContext.js#L14)

## Performance Considerations
- Minimize re-renders
  - Keep context payloads minimal. Each provider exposes a flat object of state and methods; consumers should select only needed fields.
  - Memoize derived values (e.g., cart summaries) at the component level if needed.
- Persist efficiently
  - CartContext already persists to localStorage and recalculates totals on changes; avoid unnecessary reflows by batching updates.
- Network and IO
  - AuthContext updates axios defaults once per token change; ensure token updates are infrequent to reduce header churn.
  - SocketContext manages a single socket instance; close it on unmount to prevent leaks.
- Conditional subscriptions
  - SocketContext subscribes to notifications only when a user is present; keep subscriptions aligned with user presence to reduce overhead.
- Avoid blocking operations
  - Coupon validation in CartContext sets loading state; ensure UI remains responsive during async operations.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- useXxx hook outside provider
  - All hooks (useAuth, useCart, useSocket) throw if used outside their respective providers. Ensure the App wraps children with all three providers.
  - References:
    - [AuthContext.js:225-231](file://client/src/contexts/AuthContext.js#L225-L231)
    - [CartContext.js:330-336](file://client/src/contexts/CartContext.js#L330-L336)
    - [SocketContext.js:193-199](file://client/src/contexts/SocketContext.js#L193-L199)
- Token not applied to requests
  - Verify that the token is present and that the effect updating axios headers runs. Check network tab for Authorization header presence.
  - References:
    - [AuthContext.js:57-63](file://client/src/contexts/AuthContext.js#L57-L63)
- Cart not persisting
  - Confirm localStorage is writable and that the loader effect runs on mount. Check for JSON parse errors.
  - References:
    - [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)
- Socket not connecting
  - Ensure token and user are available; verify server URL and authentication handshake. Check browser console for connect/disconnect logs.
  - References:
    - [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)

**Section sources**
- [AuthContext.js:225-231](file://client/src/contexts/AuthContext.js#L225-L231)
- [CartContext.js:115-132](file://client/src/contexts/CartContext.js#L115-L132)
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)

## Conclusion
The state management system leverages React Context API to centralize authentication, cart operations, and real-time features. Each provider encapsulates its domain, with clear reducers and effects. Consumers access state and actions through dedicated hooks. Persistence is handled via localStorage for cart and token for auth, while SocketContext enables reactive UI through server events. Following the patterns outlined here ensures predictable updates, efficient re-renders, and maintainable cross-cutting concerns.