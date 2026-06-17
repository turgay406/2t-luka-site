# Socket Manager

<cite>
**Referenced Files in This Document**
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [server.js](file://server.js)
- [auth.js](file://middleware/auth.js)
- [User.js](file://models/User.js)
- [LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [WhatsAppButton.js](file://client/src/components/WhatsApp/WhatsAppButton.js)
- [server-standalone.js](file://server-standalone.js)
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
This document provides comprehensive documentation for the Socket.IO manager implementation. It covers socket connection handling, authentication middleware using JWT tokens, and a room-based communication system. The documentation explains socket initialization, user authentication verification, automatic guest user fallback, room management (user-specific, admin, and product-specific rooms), and all socket events including join_support, support_message, whatsapp_order, and notification subscriptions. It also details connection lifecycle management, error handling strategies, and helper functions for notifications and stock updates, with practical examples of socket event handling and integration patterns.

## Project Structure
The socket implementation spans both backend and frontend:
- Backend: Express server initializes Socket.IO and registers the socket manager module.
- Socket Manager: Implements authentication middleware, room management, and event handlers.
- Frontend: React context manages socket connection, handles real-time events, and exposes helper functions.

```mermaid
graph TB
subgraph "Server"
A[Express App]
B[HTTP Server]
C[Socket.IO Server]
D[Socket Manager]
end
subgraph "Client"
E[React App]
F[SocketContext Provider]
G[UI Components]
end
A --> B
B --> C
C --> D
E --> F
F --> G
```

**Diagram sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)

**Section sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)

## Core Components
- Socket Manager (backend): Handles JWT authentication via Socket.IO middleware, manages room joins, processes socket events, and exposes helper functions for notifications and stock updates.
- Socket Context (frontend): Establishes socket connections with JWT authentication, subscribes to notifications, handles real-time events, and provides helper functions for emitting events.

Key responsibilities:
- Authentication: Validates JWT tokens from socket handshake and attaches user data to the socket.
- Room Management: Automatically joins users to user-specific rooms and admin rooms for admins.
- Event Handling: Processes live support, WhatsApp orders, notifications, cart abandonment reminders, exit offers, and product stock updates.
- Helpers: Provides functions to send targeted notifications, admin notifications, and stock updates to clients.

**Section sources**
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [socketManager.js:21-120](file://utils/socketManager.js#L21-L120)
- [socketManager.js:123-144](file://utils/socketManager.js#L123-L144)
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)

## Architecture Overview
The architecture integrates Socket.IO with Express, enabling real-time bidirectional communication. The backend authenticates sockets using JWT tokens and organizes users into rooms for targeted messaging. The frontend connects with authentication, subscribes to personal notifications, and reacts to live events.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant SocketIO as "Socket.IO Server"
participant Manager as "Socket Manager"
participant AuthMW as "JWT Auth Middleware"
participant UserRoom as "User Room"
participant AdminRoom as "Admin Room"
Client->>SocketIO : Connect with JWT token
SocketIO->>AuthMW : Verify token
AuthMW-->>SocketIO : Attach user or continue as guest
SocketIO->>Manager : On connection
Manager->>UserRoom : Join user_<id> (if authenticated)
Manager->>AdminRoom : Join admin_room (if admin)
Client-->>Manager : Emit events (e.g., subscribe_notifications)
Manager-->>Client : Emit events (e.g., notification, support_message)
```

**Diagram sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [socketManager.js:21-31](file://utils/socketManager.js#L21-L31)
- [SocketContext.js:16-30](file://client/src/contexts/SocketContext.js#L16-L30)

## Detailed Component Analysis

### Socket Manager (Backend)
The socket manager module sets up Socket.IO middleware for JWT authentication, manages room joins, and defines event handlers for live support, WhatsApp orders, notifications, cart reminders, exit offers, and product stock updates. It also exports helper functions for broadcasting notifications and stock updates.

Implementation highlights:
- Authentication middleware verifies JWT tokens from the socket handshake and attaches user data to the socket. If verification fails, the connection proceeds as a guest.
- Room management automatically joins authenticated users to their user-specific room and to the admin room if they have admin privileges.
- Event handlers:
  - join_support: Creates a support room per user and notifies admins.
  - support_message: Broadcasts messages within the support room.
  - whatsapp_order: Emits order status back to the client.
  - subscribe_notifications: Subscribes authenticated users to their personal notification room.
  - cart_abandoned: Triggers a reminder after a delay if the user is authenticated.
  - page_exit_intent: Sends an exit offer to the client.
  - watch_product/unwatch_product: Manages product-specific room subscriptions.
- Helper functions:
  - sendNotificationToUser: Sends a notification to a specific user room.
  - sendAdminNotification: Sends an admin notification to the admin room.
  - updateProductStock: Broadcasts stock updates to product-specific rooms.

```mermaid
flowchart TD
Start([Connection Received]) --> Auth["JWT Auth Middleware"]
Auth --> HasToken{"Has token?"}
HasToken --> |Yes| Verify["Verify token and load user"]
HasToken --> |No| Guest["Proceed as guest"]
Verify --> AttachUser["Attach user to socket"]
Guest --> Next["Continue"]
AttachUser --> Next
Next --> JoinRooms["Join user room<br/>Join admin room (if admin)"]
JoinRooms --> Events["Listen for events"]
Events --> Support["join_support/support_message"]
Events --> WhatsApp["whatsapp_order"]
Events --> Notifications["subscribe_notifications/cart_abandoned/page_exit_intent"]
Events --> Stock["watch_product/unwatch_product"]
Support --> AdminNotify["Notify admins"]
Stock --> Broadcast["Broadcast to rooms"]
Notifications --> NotifyUser["Send notifications"]
```

**Diagram sources**
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [socketManager.js:21-116](file://utils/socketManager.js#L21-L116)
- [socketManager.js:123-144](file://utils/socketManager.js#L123-L144)

**Section sources**
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [socketManager.js:21-116](file://utils/socketManager.js#L21-L116)
- [socketManager.js:123-144](file://utils/socketManager.js#L123-L144)

### Socket Context (Frontend)
The SocketContext provider establishes a Socket.IO connection with JWT authentication, manages connection state, and handles real-time events. It exposes helper functions to emit events and manage notifications.

Key responsibilities:
- Connection: Initializes Socket.IO with authentication credentials and toggles connection state.
- Event handling: Subscribes to notifications, support messages, WhatsApp order status, cart reminders, exit offers, stock updates, and admin notifications.
- Helpers: Provides functions to join support, send support messages, send WhatsApp orders, watch/unwatch products, trigger exit intent, notify cart abandonment, and manage notification state.

```mermaid
sequenceDiagram
participant UI as "UI Component"
participant Context as "SocketContext"
participant Socket as "Socket.IO Client"
participant Server as "Socket Manager"
UI->>Context : useSocket()
Context->>Socket : Connect with auth token
Socket->>Server : Handshake with token
Server-->>Socket : Connection accepted
Context->>Server : subscribe_notifications (authenticated)
Server-->>Context : notification event
UI->>Context : sendSupportMessage(message)
Context->>Server : support_message
Server-->>Context : support_message (broadcast)
```

**Diagram sources**
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)
- [socketManager.js:34-63](file://utils/socketManager.js#L34-L63)

**Section sources**
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)

### Room-Based Communication System
Room management ensures targeted messaging:
- User-specific rooms: Each authenticated user joins a room named user_<id>.
- Admin room: Admin users additionally join the admin_room for administrative notifications.
- Support rooms: Created per user session with the pattern support_<userId>.
- Product rooms: Users can watch/unwatch product-specific rooms using product_<productId>.

```mermaid
graph LR
A[Authenticated User] --> B[user_<id>]
A --> C[support_<userId>]
D[Admin User] --> E[admin_room]
F[Product Watcher] --> G[product_<productId>]
```

**Diagram sources**
- [socketManager.js:24-31](file://utils/socketManager.js#L24-L31)
- [socketManager.js:34-45](file://utils/socketManager.js#L34-L45)
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)

**Section sources**
- [socketManager.js:24-31](file://utils/socketManager.js#L24-L31)
- [socketManager.js:34-45](file://utils/socketManager.js#L34-L45)
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)

### Socket Events and Handlers
- join_support: Creates a support room and notifies admins.
- support_message: Broadcasts messages within the support room with sender details.
- whatsapp_order: Processes order requests and emits order status.
- subscribe_notifications: Subscribes authenticated users to personal notification rooms.
- cart_abandoned: Delays and sends a cart reminder to authenticated users.
- page_exit_intent: Sends an exit offer to the client.
- watch_product/unwatch_product: Manages product-specific room subscriptions.
- disconnect: Logs user disconnection.

```mermaid
flowchart TD
A[join_support] --> B[Create support_<userId>]
B --> C[Emit new_support_request to admin_room]
D[support_message] --> E[Broadcast to support_<userId>]
F[whatsapp_order] --> G[Emit whatsapp_order_status]
H[subscribe_notifications] --> I[Join notifications_<userId>]
J[cart_abandoned] --> K[Schedule cart_reminder]
L[page_exit_intent] --> M[Emit exit_offer]
N[watch_product] --> O[Join product_<productId>]
P[unwatch_product] --> Q[Leave product_<productId>]
```

**Diagram sources**
- [socketManager.js:34-63](file://utils/socketManager.js#L34-L63)
- [socketManager.js:66-76](file://utils/socketManager.js#L66-L76)
- [socketManager.js:79-96](file://utils/socketManager.js#L79-L96)
- [socketManager.js:99-106](file://utils/socketManager.js#L99-L106)
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)

**Section sources**
- [socketManager.js:34-63](file://utils/socketManager.js#L34-L63)
- [socketManager.js:66-76](file://utils/socketManager.js#L66-L76)
- [socketManager.js:79-96](file://utils/socketManager.js#L79-L96)
- [socketManager.js:99-106](file://utils/socketManager.js#L99-L106)
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)

### Authentication Middleware Using JWT Tokens
The socket manager uses Socket.IO middleware to authenticate users via JWT tokens passed during the handshake. If a valid token is present, the user is loaded from the database and attached to the socket. If verification fails or no token is provided, the connection continues as a guest.

```mermaid
sequenceDiagram
participant Client as "Client"
participant SocketIO as "Socket.IO Server"
participant AuthMW as "JWT Auth Middleware"
participant DB as "User Model"
Client->>SocketIO : Connect with token
SocketIO->>AuthMW : Extract token from handshake.auth
AuthMW->>AuthMW : Verify token
alt Valid token
AuthMW->>DB : Load user by ID
DB-->>AuthMW : User object
AuthMW-->>SocketIO : Attach user to socket
else Invalid/expired/no token
AuthMW-->>SocketIO : Continue without user
end
```

**Diagram sources**
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [User.js:4-50](file://models/User.js#L4-L50)

**Section sources**
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [User.js:4-50](file://models/User.js#L4-L50)

### Helper Functions for Notifications and Stock Updates
The socket manager exports helper functions for broadcasting notifications and stock updates:
- sendNotificationToUser(userId, notification): Sends a notification to a specific user room.
- sendAdminNotification(notification): Sends an admin notification to the admin room.
- updateProductStock(productId, newStock): Broadcasts stock updates to product-specific rooms.

These helpers enable centralized broadcasting from other parts of the application.

**Section sources**
- [socketManager.js:123-144](file://utils/socketManager.js#L123-L144)

### Integration Patterns
Common integration patterns include:
- Live Support: Clients emit join_support with optional userId and receive support_message events.
- WhatsApp Orders: Clients emit whatsapp_order with order data and receive order status.
- Notifications: Authenticated users emit subscribe_notifications to receive personalized notifications.
- Product Tracking: Clients emit watch_product/unwatch_product to receive stock updates.
- Exit Offers: Clients emit page_exit_intent to receive targeted offers.
- Cart Abandonment: Clients emit cart_abandoned with cart data to receive reminders.

**Section sources**
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)
- [socketManager.js:34-63](file://utils/socketManager.js#L34-L63)
- [socketManager.js:66-76](file://utils/socketManager.js#L66-L76)
- [socketManager.js:79-96](file://utils/socketManager.js#L79-L96)
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)
- [socketManager.js:99-106](file://utils/socketManager.js#L99-L106)

## Dependency Analysis
The socket manager depends on:
- JWT library for token verification.
- User model for loading user data.
- Socket.IO server for connection and room management.

The frontend depends on:
- Socket.IO client for connection and event handling.
- React context for managing socket state and exposing helpers.

```mermaid
graph TB
A[socketManager.js] --> B[jwt]
A --> C[User model]
A --> D[Socket.IO Server]
E[SocketContext.js] --> F[Socket.IO Client]
E --> G[React Context]
```

**Diagram sources**
- [socketManager.js:1-2](file://utils/socketManager.js#L1-L2)
- [socketManager.js:2](file://utils/socketManager.js#L2)
- [SocketContext.js:2](file://client/src/contexts/SocketContext.js#L2)

**Section sources**
- [socketManager.js:1-2](file://utils/socketManager.js#L1-L2)
- [socketManager.js:2](file://utils/socketManager.js#L2)
- [SocketContext.js:2](file://client/src/contexts/SocketContext.js#L2)

## Performance Considerations
- Room scalability: Rooms scale linearly with users and products; ensure efficient room naming and cleanup on disconnect.
- Message broadcasting: Avoid unnecessary broadcasts; use targeted rooms to minimize network overhead.
- Token verification: Keep JWT secret secure and consider token expiration policies.
- Memory usage: Monitor socket connections and clean up listeners on component unmount to prevent memory leaks.

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures: Ensure the token is included in the socket handshake and matches the server's JWT secret.
- Guest fallback: If token verification fails, the connection proceeds as a guest; verify token validity and user existence.
- Room joins: Confirm user-specific and admin room joins occur after successful authentication.
- Event handling: Verify event names match between client and server; ensure proper room membership before emitting events.
- Disconnect handling: Implement logging and cleanup for graceful disconnections.

**Section sources**
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [socketManager.js:21-120](file://utils/socketManager.js#L21-L120)
- [SocketContext.js:98-102](file://client/src/contexts/SocketContext.js#L98-L102)

## Conclusion
The Socket.IO manager provides a robust foundation for real-time communication with JWT-based authentication, room-based messaging, and helper functions for notifications and stock updates. The frontend integration via SocketContext simplifies event emission and handling, while the backend ensures secure and scalable room management. Following the documented patterns and troubleshooting steps will help maintain reliable real-time features across the platform.