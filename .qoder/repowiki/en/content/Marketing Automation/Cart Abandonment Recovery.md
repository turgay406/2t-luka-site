# Cart Abandonment Recovery

<cite>
**Referenced Files in This Document**
- [CartReminderModal.js](file://client/src/components/Marketing/CartReminderModal.js)
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)
- [marketing.js](file://routes/marketing.js)
- [emailService.js](file://utils/emailService.js)
- [Cart.js](file://client/src/pages/Cart.js)
- [server.js](file://server.js)
- [server-standalone.js](file://server-standalone.js)
- [Campaign.js](file://models/Campaign.js)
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
This document explains the cart abandonment recovery system designed to re-engage users with incomplete purchases. It covers the CartReminderModal component, cart state detection, reminder timing, user notification triggers, integration with CartContext for real-time monitoring, and the end-to-end reminder workflow. It also documents campaign targeting capabilities, messaging examples, discount offers, urgency indicators, personalization strategies, frequency controls, and integration points with email and SMS systems. Finally, it provides guidelines for optimizing recovery rates and measuring campaign ROI.

## Project Structure
The cart abandonment recovery spans frontend React components and backend services:
- Frontend: Cart state management via CartContext, socket-driven notifications via SocketContext, and a placeholder CartReminderModal component.
- Backend: Socket event handling for reminders, marketing endpoints for coupons and recommendations, and email service for cart abandonment emails.

```mermaid
graph TB
subgraph "Frontend"
CC["CartContext<br/>cart state & totals"]
SC["SocketContext<br/>socket connection & events"]
CRM["CartReminderModal<br/>(placeholder)"]
CART_PAGE["Cart Page<br/>Cart.js"]
end
subgraph "Backend"
SM["socketManager.js<br/>Socket.IO handlers"]
MR["routes/marketing.js<br/>marketing endpoints"]
ES["emailService.js<br/>email templates & sending"]
CAMPAIGN["models/Campaign.js<br/>discount rules & conditions"]
end
CC --> SC
SC --> SM
SM --> SC
SC --> CRM
CC --> CART_PAGE
MR --> ES
CAMPAIGN --> MR
```

**Diagram sources**
- [CartContext.js:294-310](file://client/src/contexts/CartContext.js#L294-L310)
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)
- [socketManager.js:85-96](file://utils/socketManager.js#L85-L96)
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)
- [Campaign.js:3-40](file://models/Campaign.js#L3-L40)

**Section sources**
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)
- [socketManager.js:4-147](file://utils/socketManager.js#L4-L147)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)

## Core Components
- CartContext: Manages cart state, calculates totals, persists to localStorage, and emits a cart abandonment signal after a period of inactivity.
- SocketContext: Establishes a Socket.IO connection, listens for cart reminder events, and triggers user notifications.
- socketManager: Handles socket events, schedules cart reminders after inactivity, and emits reminder messages.
- CartReminderModal: Placeholder component awaiting implementation for displaying reminders.
- EmailService: Provides cart abandonment email templates and sending logic.
- Marketing routes: Coupon validation, cart reminder email endpoint, exit intent offer generation, and recommendation engine.
- Campaign model: Defines discount types, conditions, and validity checks for targeting.

Key integration points:
- CartContext detects inactivity and emits a cart abandonment event.
- SocketManager schedules a reminder and emits it to the client.
- SocketContext receives the reminder and displays a toast notification.
- EmailService sends cart abandonment emails.
- Marketing routes support coupon-based discounts and dynamic exit offers.

**Section sources**
- [CartContext.js:294-310](file://client/src/contexts/CartContext.js#L294-L310)
- [socketManager.js:85-96](file://utils/socketManager.js#L85-L96)
- [SocketContext.js:57-72](file://client/src/contexts/SocketContext.js#L57-L72)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)
- [Campaign.js:3-40](file://models/Campaign.js#L3-L40)

## Architecture Overview
The cart abandonment recovery workflow integrates cart state monitoring, socket-based reminders, and email/SMS notifications.

```mermaid
sequenceDiagram
participant User as "User"
participant CartPage as "Cart Page<br/>Cart.js"
participant CartCtx as "CartContext"
participant SocketCli as "SocketContext"
participant SocketSrv as "socketManager.js"
participant EmailSvc as "EmailService"
participant Routes as "routes/marketing.js"
User->>CartPage : "Add/remove items, navigate away"
CartCtx->>CartCtx : "Detect inactivity timer"
CartCtx->>SocketCli : "emit('cart_abandoned', cartData)"
SocketCli->>SocketSrv : "forward event"
SocketSrv->>SocketSrv : "setTimeout(30 min)"
SocketSrv-->>SocketCli : "emit('cart_reminder', reminder)"
SocketCli-->>User : "toast notification"
User->>Routes : "POST /api/marketing/cart-reminder"
Routes->>EmailSvc : "sendCartAbandonmentEmail(user, cartData)"
EmailSvc-->>Routes : "sent"
Routes-->>User : "acknowledgement"
```

**Diagram sources**
- [CartContext.js:294-310](file://client/src/contexts/CartContext.js#L294-L310)
- [SocketContext.js:146-151](file://client/src/contexts/SocketContext.js#L146-L151)
- [socketManager.js:85-96](file://utils/socketManager.js#L85-L96)
- [SocketContext.js:57-72](file://client/src/contexts/SocketContext.js#L57-L72)
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)

## Detailed Component Analysis

### CartContext: Real-Time Cart Monitoring and Abandonment Detection
- Maintains cart items, totals, and applied coupons.
- Persists cart to localStorage and recalculates totals on changes.
- Emits a cart abandonment event after 30 minutes of inactivity when items exist.
- Integrates with SocketContext for cross-component communication.

```mermaid
flowchart TD
Start(["Cart change detected"]) --> HasItems{"Items present?"}
HasItems --> |No| End(["No action"])
HasItems --> |Yes| StartTimer["Start 30-min inactivity timer"]
StartTimer --> TimerElapsed{"Timer elapsed?"}
TimerElapsed --> |No| End
TimerElapsed --> |Yes| Emit["Emit 'cart_abandoned' via SocketContext"]
Emit --> End
```

**Diagram sources**
- [CartContext.js:294-310](file://client/src/contexts/CartContext.js#L294-L310)
- [SocketContext.js:146-151](file://client/src/contexts/SocketContext.js#L146-L151)

**Section sources**
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)

### SocketContext: Client-Side Socket Integration and Notifications
- Establishes Socket.IO connection with JWT authentication.
- Subscribes to user-specific notification room.
- Receives cart reminder events and displays toast notifications.
- Provides methods to emit page exit intent and cart abandonment signals.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant SocketCli as "SocketContext"
participant SocketSrv as "socketManager.js"
Client->>SocketCli : "connect()"
SocketCli->>SocketSrv : "connect (auth token)"
SocketCli->>SocketSrv : "emit('subscribe_notifications')"
SocketSrv-->>SocketCli : "emit('cart_reminder', reminder)"
SocketCli-->>Client : "toast(info)"
```

**Diagram sources**
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)
- [socketManager.js:78-96](file://utils/socketManager.js#L78-L96)

**Section sources**
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)

### socketManager: Server-Side Reminder Logic
- Validates socket auth and joins user rooms.
- Listens for cart abandonment events and schedules reminders after 30 minutes.
- Emits cart reminder events to the client.
- Supports exit intent offers and product stock updates.

```mermaid
flowchart TD
Receive["Receive 'cart_abandoned'"] --> IsUser{"Has authenticated user?"}
IsUser --> |No| End(["Ignore"])
IsUser --> |Yes| Wait["setTimeout(30 min)"]
Wait --> Emit["Emit 'cart_reminder' to client"]
Emit --> End
```

**Diagram sources**
- [socketManager.js:85-96](file://utils/socketManager.js#L85-L96)

**Section sources**
- [socketManager.js:4-147](file://utils/socketManager.js#L4-L147)

### CartReminderModal: Reminder UI Component
- Current implementation is a placeholder.
- Future implementation should render cart items, apply discount offers, and provide a CTA to return to checkout.
- Should integrate with toast notifications and user preferences.

**Section sources**
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)

### Email Integration: Cart Abandonment Emails
- EmailService includes a dedicated template for cart abandonment with placeholders for user and cart details.
- Provides a method to send cart abandonment emails.
- Marketing routes expose an endpoint to trigger cart reminder emails.

```mermaid
sequenceDiagram
participant Routes as "routes/marketing.js"
participant EmailSvc as "EmailService"
participant User as "Customer"
Routes->>EmailSvc : "sendCartAbandonmentEmail(user, cartData)"
EmailSvc-->>Routes : "sent"
Routes-->>User : "acknowledgement"
```

**Diagram sources**
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)

**Section sources**
- [emailService.js:102-114](file://utils/emailService.js#L102-L114)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)

### Campaign Targeting and Discount Offers
- Campaign model defines discount types (percentage, fixed, free shipping) and conditions (min/max amount, categories, brands, user groups, first order).
- Marketing routes implement coupon validation with eligibility checks against cart contents and user conditions.
- Exit intent offers demonstrate dynamic discount generation based on cart total.

```mermaid
flowchart TD
Start(["Coupon Validation Request"]) --> Find["Find active campaign by coupon code"]
Find --> Limits{"Usage limits OK?"}
Limits --> |No| Reject["Reject: usage limit reached"]
Limits --> |Yes| Conditions["Check conditions:<br/>min/max amount,<br/>products/categories/brands,<br/>user groups, first order"]
Conditions --> Eligible{"Eligible items found?"}
Eligible --> |No| Reject
Eligible --> |Yes| Calc["Calculate discount based on type"]
Calc --> Approve["Approve and return discount"]
```

**Diagram sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [Campaign.js:3-40](file://models/Campaign.js#L3-L40)

**Section sources**
- [Campaign.js:3-40](file://models/Campaign.js#L3-L40)
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)

### Exit Intent Offer Generation
- Marketing routes generate dynamic exit offers with percentage-based discounts and validity windows.
- SocketContext handles receiving exit offers and dispatching a modal event.

**Section sources**
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [SocketContext.js:67-72](file://client/src/contexts/SocketContext.js#L67-L72)

### Recommendation Engine
- Marketing routes provide personalized product recommendations based on user purchase history.
- Useful for cross-sell during cart recovery.

**Section sources**
- [marketing.js:210-273](file://routes/marketing.js#L210-L273)

## Dependency Analysis
The cart abandonment recovery system exhibits clear separation of concerns:
- Frontend depends on CartContext for state and SocketContext for real-time events.
- Backend depends on SocketManager for event orchestration and EmailService for email delivery.
- Marketing routes coordinate coupon validation, reminders, and recommendations.

```mermaid
graph LR
CartContext["CartContext.js"] --> SocketContext["SocketContext.js"]
SocketContext --> socketManager["socketManager.js"]
socketManager --> emailService["emailService.js"]
socketManager --> marketingRoutes["routes/marketing.js"]
marketingRoutes --> CampaignModel["models/Campaign.js"]
CartPage["Cart.js"] --> CartContext
```

**Diagram sources**
- [CartContext.js:111-328](file://client/src/contexts/CartContext.js#L111-L328)
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)
- [socketManager.js:4-147](file://utils/socketManager.js#L4-L147)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)

**Section sources**
- [server.js:74-87](file://server.js#L74-L87)
- [server-standalone.js:12-31](file://server-standalone.js#L12-L31)

## Performance Considerations
- Minimize unnecessary cart recalculations by batching updates and using memoization where appropriate.
- Debounce reminder timers to avoid redundant emissions when users quickly return to the cart.
- Use efficient coupon validation queries and cache frequently accessed campaign data.
- Optimize email sending with rate limiting and asynchronous processing to prevent blocking the event loop.
- Monitor socket connection health and reconnect strategies to maintain reliable reminders.

## Troubleshooting Guide
Common issues and resolutions:
- No reminders appear:
  - Verify the inactivity timer is firing and the cart contains items.
  - Confirm SocketContext connects with a valid token and subscribes to notifications.
  - Ensure socketManager is running and emitting reminders after 30 minutes.
- Toast notifications not shown:
  - Check that SocketContext receives and displays the cart reminder event.
  - Validate browser notification permissions and toast library configuration.
- Email not sent:
  - Review EmailService configuration and template loading.
  - Confirm the marketing endpoint is invoked and EmailService returns success.
- Coupon validation fails:
  - Check campaign validity dates, usage limits, and condition matching.
  - Verify cart contents align with product/category/brand conditions.

**Section sources**
- [CartContext.js:294-310](file://client/src/contexts/CartContext.js#L294-L310)
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)
- [socketManager.js:85-96](file://utils/socketManager.js#L85-L96)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)

## Conclusion
The cart abandonment recovery system leverages real-time cart monitoring, socket-based reminders, and email/SMS integrations to re-engage users. CartContext detects inactivity and emits abandonment signals, SocketContext delivers timely notifications, and backend services handle coupon validation, dynamic offers, and cart abandonment emails. Campaign targeting and personalization further enhance recovery effectiveness. By implementing the CartReminderModal and optimizing timing and frequency, businesses can improve recovery rates while respecting user experience.

## Appendices

### Reminder Messaging Examples
- Cart abandonment email subject and body placeholders:
  - Subject: "Sepetinizi Unutmayın!"
  - Body placeholders: firstName, lastName, itemCount, cartTotal, cartLink
- Toast notification text:
  - "Sepetinizde ürünler bekliyor! Alışverişinizi tamamlamak ister misiniz?"
- Exit intent offer:
  - Dynamic title and message with discount percentage and validity period

**Section sources**
- [emailService.js:102-114](file://utils/emailService.js#L102-L114)
- [socketManager.js:88-94](file://utils/socketManager.js#L88-L94)
- [SocketContext.js:58-65](file://client/src/contexts/SocketContext.js#L58-L65)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)

### Personalization Strategies
- Use user purchase history to tailor product recommendations.
- Segment campaigns by user group, city, or first order status.
- Adjust discount offers based on cart value thresholds.

**Section sources**
- [marketing.js:210-273](file://routes/marketing.js#L210-L273)
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [Campaign.js:12-39](file://models/Campaign.js#L12-L39)

### Frequency Controls and User Experience
- Implement minimum intervals between reminders per user.
- Respect user opt-out preferences and notification settings.
- Avoid overwhelming users with repeated reminders; stagger timing.

### Integration with Email and SMS Systems
- EmailService supports Gmail/SMTP configurations and bulk email sending.
- SMS integration can be added via third-party APIs and marketing routes.

**Section sources**
- [emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [emailService.js:295-343](file://utils/emailService.js#L295-L343)

### Measuring Campaign ROI
- Track conversion rates from reminders to completed purchases.
- Monitor revenue attributed to cart abandonment recovery campaigns.
- Analyze coupon redemption rates and average order value increases post-intervention.