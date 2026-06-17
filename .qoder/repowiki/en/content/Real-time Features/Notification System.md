# Notification System

<cite>
**Referenced Files in This Document**
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)
- [Notification.js](file://client/src/components/Notification/Notification.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [admin.js](file://routes/admin.js)
- [users.js](file://routes/users.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [marketing.js](file://routes/marketing.js)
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
This document provides comprehensive documentation for the real-time notification system. It covers the notification subscription mechanism, user-specific notification channels, admin notification broadcasting, frontend notification component implementation, notification display logic, user preference management, backend notification handling, room-based distribution, helper function usage, notification types, message formatting, delivery mechanisms, integration with SocketContext for real-time updates, and helper functions for sending notifications to specific users or admins. Examples of notification customization and integration with other system components are also included.

## Project Structure
The notification system spans both the frontend and backend of the application:
- Frontend: SocketContext manages real-time connections and notification display via toast notifications and state management.
- Backend: socketManager handles socket events, room-based distribution, and helper functions for targeted notifications.
- Components: Notification.js renders user-facing notifications.
- Routes: Various backend routes integrate with the notification system for administrative actions and user interactions.

```mermaid
graph TB
subgraph "Frontend"
SC["SocketContext<br/>Real-time connection & state"]
NC["Notification Component<br/>Display & UX"]
AC["AuthContext<br/>User session & preferences"]
end
subgraph "Backend"
SM["socketManager<br/>Socket events & rooms"]
HF["Helper Functions<br/>sendNotificationToUser<br/>sendAdminNotification<br/>updateProductStock"]
end
subgraph "Routes"
AR["Admin Routes<br/>admin.js"]
UR["User Routes<br/>users.js"]
PR["Product Routes<br/>products.js"]
OR["Order Routes<br/>orders.js"]
MR["Marketing Routes<br/>marketing.js"]
end
SC --> NC
SC --> AC
SC --> SM
SM --> HF
AR --> SM
UR --> SM
PR --> SM
OR --> SM
MR --> SM
```

**Diagram sources**
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:122-147](file://utils/socketManager.js#L122-L147)
- [Notification.js](file://client/src/components/Notification/Notification.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [admin.js](file://routes/admin.js)
- [users.js](file://routes/users.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [marketing.js](file://routes/marketing.js)

**Section sources**
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:122-147](file://utils/socketManager.js#L122-L147)

## Core Components
- SocketContext: Establishes and manages the Socket.IO connection, subscribes users to personal notification channels, handles various real-time events (notifications, support messages, cart reminders, exit offers, stock updates), and exposes helper methods for interacting with the backend.
- socketManager: Implements server-side socket event handlers, room-based distribution, and helper functions for targeted notifications to users and admins.
- Notification Component: Renders notifications in the UI, integrates with toast notifications, and supports marking notifications as read and clearing them.
- AuthContext: Provides user session and role information used by SocketContext to enable admin-specific notifications and subscriptions.
- Backend Routes: Integrate with socketManager to trigger notifications during administrative actions, product stock updates, order processing, and marketing campaigns.

**Section sources**
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:78-147](file://utils/socketManager.js#L78-L147)
- [Notification.js](file://client/src/components/Notification/Notification.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)

## Architecture Overview
The notification system follows a publish-subscribe pattern with room-based distribution:
- Clients connect via SocketContext and subscribe to user-specific notification rooms upon successful authentication.
- The server maintains separate rooms for individual users and administrators.
- Helper functions encapsulate notification delivery logic, enabling targeted broadcasts to specific users or all admins.
- Real-time events trigger toast notifications and UI updates in the frontend.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant SC as "SocketContext"
participant Server as "socketManager"
participant HF as "Helper Functions"
Client->>SC : Connect with auth token
SC->>Server : emit "connect"
SC->>Server : emit "subscribe_notifications"
Server->>Server : Join "notifications_{userId}"
Server-->>SC : "notification" event
SC->>SC : Update notifications state
SC->>SC : Show toast notification
Note over Client,SC : User receives personalized notifications
```

**Diagram sources**
- [SocketContext.js:16-41](file://client/src/contexts/SocketContext.js#L16-L41)
- [socketManager.js:78-83](file://utils/socketManager.js#L78-L83)

## Detailed Component Analysis

### SocketContext: Real-Time Connection and Notification Subscription
SocketContext manages:
- Socket connection establishment with authentication tokens.
- Subscription to user-specific notification channels after successful connection.
- Handling of multiple real-time events including notifications, support messages, cart reminders, exit offers, stock updates, and admin notifications for admin users.
- Exposing helper methods for joining support, sending support messages, triggering exit intent, notifying cart abandonment, watching/unwatching products, and managing notification state (mark as read, clear).

Key behaviors:
- Subscribes authenticated users to their personal notification room upon connection.
- Displays toast notifications for various events and updates local state for UI rendering.
- Admin users receive additional admin-specific notifications and support request alerts.

**Section sources**
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)
- [SocketContext.js:169-184](file://client/src/contexts/SocketContext.js#L169-L184)

### socketManager: Backend Event Handlers and Room-Based Distribution
socketManager implements:
- Event handlers for support messaging, product watching, page exit intent, cart abandonment, and real-time stock updates.
- User-specific notification subscription via joining the "notifications_{userId}" room.
- Helper functions for targeted delivery:
  - sendNotificationToUser: Sends a notification to a specific user's room.
  - sendAdminNotification: Broadcasts a notification to all admins via the "admin_room".
  - updateProductStock: Emits stock updates to watchers of a specific product.

Delivery mechanisms:
- Uses Socket.IO rooms to distribute notifications efficiently.
- Formats messages with sender information, timestamps, and contextual data.

**Section sources**
- [socketManager.js:47-120](file://utils/socketManager.js#L47-L120)
- [socketManager.js:122-147](file://utils/socketManager.js#L122-L147)

### Notification Component: Frontend Display Logic
The Notification component:
- Renders incoming notifications from SocketContext state.
- Integrates with toast notifications for immediate user feedback.
- Supports marking notifications as read and clearing the notification list.
- Provides user preference management through state updates and helper methods exposed by SocketContext.

Customization examples:
- Toast click handlers can redirect users to relevant pages (e.g., cart).
- Admin notifications can trigger informational toasts for new support requests.

**Section sources**
- [Notification.js](file://client/src/components/Notification/Notification.js)
- [SocketContext.js:154-167](file://client/src/contexts/SocketContext.js#L154-L167)

### User Preference Management
User preferences influence notification delivery:
- Authenticated users automatically subscribe to their personal notification channel.
- Admin users receive admin-specific notifications and support alerts.
- Users can manage notification state (read/unread) and clear notifications via SocketContext helpers.

Integration points:
- AuthContext provides user session and role information used by SocketContext to tailor notifications.
- Notification component reflects user preferences in UI rendering and state updates.

**Section sources**
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [SocketContext.js:85-93](file://client/src/contexts/SocketContext.js#L85-L93)

### Backend Notification Handling and Room-Based Distribution
Backend routes integrate with socketManager to trigger notifications:
- Admin routes: Trigger admin notifications and support alerts.
- User routes: Manage user-specific notifications and preferences.
- Product routes: Emit stock update notifications to watchers.
- Order routes: Coordinate order-related notifications.
- Marketing routes: Handle promotional and reminder notifications.

Room-based distribution ensures efficient and targeted delivery:
- User-specific rooms for personalized notifications.
- Admin room for broadcasting administrative alerts.
- Product-specific rooms for real-time stock updates.

**Section sources**
- [admin.js](file://routes/admin.js)
- [users.js](file://routes/users.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [marketing.js](file://routes/marketing.js)

### Notification Types, Message Formatting, and Delivery Mechanisms
Notification types supported:
- General notifications delivered to user-specific rooms.
- Admin notifications broadcast to the admin room.
- Support messages distributed within support chat rooms.
- Cart reminders triggered after inactivity periods.
- Exit offers presented to users considering leaving the site.
- Stock update notifications for watched products.
- WhatsApp order status updates.

Message formatting:
- Messages include contextual data such as sender information, timestamps, discount offers, and product details.
- Toast notifications provide immediate feedback with optional interactive actions.

Delivery mechanisms:
- Socket.IO rooms for targeted distribution.
- Helper functions encapsulate delivery logic for reuse across routes and services.

**Section sources**
- [socketManager.js:78-147](file://utils/socketManager.js#L78-L147)
- [SocketContext.js:38-93](file://client/src/contexts/SocketContext.js#L38-L93)

### Integration with SocketContext for Real-Time Updates
SocketContext integrates with:
- Socket.IO client library for real-time communication.
- AuthContext for user session and role-based features.
- Toast notifications for immediate user feedback.
- Local state management for notifications, support messages, and online user counts.

The integration enables seamless real-time updates without page reloads.

**Section sources**
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

### Helper Functions for Sending Notifications
Helper functions in socketManager:
- sendNotificationToUser(userId, notification): Sends a notification to a specific user's room.
- sendAdminNotification(notification): Broadcasts a notification to all admins.
- updateProductStock(productId, newStock): Emits stock updates to watchers of a specific product.

These functions centralize notification delivery logic and promote consistency across the application.

**Section sources**
- [socketManager.js:122-147](file://utils/socketManager.js#L122-L147)

## Dependency Analysis
The notification system exhibits clear separation of concerns:
- Frontend depends on SocketContext for real-time capabilities and on AuthContext for user session data.
- Backend depends on socketManager for event handling and helper functions.
- Routes depend on socketManager for triggering notifications.

```mermaid
graph TB
SC["SocketContext.js"] --> AC["AuthContext.js"]
SC --> SM["socketManager.js"]
NC["Notification.js"] --> SC
AR["routes/admin.js"] --> SM
UR["routes/users.js"] --> SM
PR["routes/products.js"] --> SM
OR["routes/orders.js"] --> SM
MR["routes/marketing.js"] --> SM
```

**Diagram sources**
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:122-147](file://utils/socketManager.js#L122-L147)
- [Notification.js](file://client/src/components/Notification/Notification.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [admin.js](file://routes/admin.js)
- [users.js](file://routes/users.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [marketing.js](file://routes/marketing.js)

**Section sources**
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [socketManager.js:122-147](file://utils/socketManager.js#L122-L147)

## Performance Considerations
- Room-based distribution minimizes unnecessary network traffic by targeting specific user or admin groups.
- Toast notifications provide lightweight, non-blocking user feedback.
- Helper functions centralize delivery logic, reducing duplication and potential errors.
- Consider implementing notification batching or throttling for high-frequency events to avoid overwhelming clients.

## Troubleshooting Guide
Common issues and resolutions:
- Connection failures: Verify authentication tokens and server URL configuration in SocketContext.
- Missing notifications: Ensure users are subscribed to their notification rooms after authentication.
- Admin notifications not received: Confirm admin role detection and subscription to admin-specific events.
- Toast not displaying: Check toast configuration and ensure proper event listeners are attached in SocketContext.
- Room delivery problems: Validate room names and ensure helper functions are invoked with correct parameters.

**Section sources**
- [SocketContext.js:16-41](file://client/src/contexts/SocketContext.js#L16-L41)
- [socketManager.js:78-83](file://utils/socketManager.js#L78-L83)

## Conclusion
The real-time notification system leverages Socket.IO for efficient, targeted communication between clients and the server. SocketContext orchestrates user-specific subscriptions and displays, while socketManager handles event processing and room-based distribution. Helper functions encapsulate delivery logic, ensuring consistency across routes and services. The system supports diverse notification types, integrates seamlessly with user preferences, and provides a foundation for further enhancements such as notification customization and advanced filtering.