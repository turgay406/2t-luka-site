# Real-time Communication

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [server-standalone.js](file://server-standalone.js)
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [WhatsAppButton.js](file://client/src/components/WhatsApp/WhatsAppButton.js)
- [CartReminderModal.js](file://client/src/components/Marketing/CartReminderModal.js)
- [ExitIntentModal.js](file://client/src/components/Marketing/ExitIntentModal.js)
- [Notification.js](file://client/src/components/Notification/Notification.js)
- [package.json](file://package.json)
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
This document describes the real-time communication architecture for the Socket.IO-based e-commerce platform. It covers the server-side socket manager implementation, connection handling with JWT-based authentication, room-based event broadcasting, and the client-side SocketContext provider pattern for React. It also documents the live support system, notification delivery, exit-intent offers, cart abandonment reminders, and stock update mechanisms. Event types, message formats, and connection lifecycle management are explained alongside scalability considerations, fallback strategies, client integration patterns, error handling, reconnection logic, and performance monitoring techniques.

## Project Structure
The real-time features span two primary areas:
- Server: Express application with Socket.IO integration and a dedicated socket manager module that handles authentication, rooms, and broadcast helpers.
- Client: React application with a SocketContext provider that manages the Socket.IO client connection, event subscriptions, and state updates.

```mermaid
graph TB
subgraph "Server"
A["Express App<br/>server.js"]
B["Socket.IO Server"]
C["Socket Manager<br/>utils/socketManager.js"]
end
subgraph "Client"
D["React App"]
E["SocketContext Provider<br/>client/src/contexts/SocketContext.js"]
F["UI Components<br/>LiveSupport, WhatsApp, Marketing Modals"]
end
A --> B
B --> C
D --> E
E --> F
```

**Diagram sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [package.json:14-36](file://package.json#L14-L36)

## Core Components
- Server-side Socket Manager
  - Authentication middleware validates JWT tokens and attaches user data to sockets.
  - Room-based broadcasting for user-specific notifications, admin alerts, live support sessions, and product stock updates.
  - Helper functions exported globally for sending notifications, admin alerts, and stock updates.
- Client-side SocketContext Provider
  - Establishes a Socket.IO client connection with optional JWT authentication.
  - Subscribes to real-time events and updates React state.
  - Exposes action methods for live support, WhatsApp orders, product watching, exit intent triggers, and cart abandonment notifications.

Key responsibilities:
- Connection lifecycle: connect/disconnect handlers, subscription on connect.
- Event handling: notification delivery, support messaging, stock updates, exit offers, cart reminders.
- Action dispatchers: join support, send messages, watch/unwatch products, trigger exit intent, notify cart abandonment.

**Section sources**
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [socketManager.js:21-120](file://utils/socketManager.js#L21-L120)
- [socketManager.js:122-145](file://utils/socketManager.js#L122-L145)
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)

## Architecture Overview
The real-time architecture uses Socket.IO with JWT-based authentication and room-based broadcasting.

```mermaid
sequenceDiagram
participant Client as "React Client<br/>SocketContext.js"
participant Server as "Express Server<br/>server.js"
participant IO as "Socket.IO Server"
participant SM as "Socket Manager<br/>socketManager.js"
Client->>Server : HTTP GET /
Server-->>Client : API endpoints info
Server->>IO : Initialize Socket.IO
Client->>IO : Connect with auth token
IO->>SM : Use auth middleware
SM-->>IO : Attach user to socket (if token valid)
IO-->>Client : connect event
Client->>IO : subscribe_notifications (if logged in)
IO->>SM : Join user-specific notification room
SM-->>Client : notification events
Client->>IO : join_support / support_message
IO->>SM : Broadcast to support room and admin room
SM-->>Client : support_message / new_support_request
Client->>IO : watch_product / unwatch_product
IO->>SM : Join/leave product room
SM-->>Client : stock_update
Client->>IO : page_exit_intent / cart_abandoned
SM-->>Client : exit_offer / cart_reminder
```

**Diagram sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [socketManager.js:34-45](file://utils/socketManager.js#L34-L45)
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)
- [socketManager.js:99-106](file://utils/socketManager.js#L99-L106)
- [socketManager.js:86-96](file://utils/socketManager.js#L86-L96)
- [SocketContext.js:16-30](file://client/src/contexts/SocketContext.js#L16-L30)
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)

## Detailed Component Analysis

### Server-Side Socket Manager
Responsibilities:
- Authentication middleware verifies JWT from handshake auth and enriches socket with user data.
- Room management:
  - User-specific room for targeted notifications.
  - Admin room for administrative alerts and new support request notifications.
  - Support rooms per user/session.
  - Product rooms for stock update broadcasts.
- Event handlers:
  - Live support: join support room and notify admins.
  - Support messaging: broadcast messages within the support room.
  - WhatsApp orders: emit order status back to client.
  - Notifications: subscribe to user-specific notification room.
  - Cart abandonment: schedule reminder after a delay.
  - Exit intent: emit promotional offer.
  - Stock watching: join/leave product rooms.
- Helper functions:
  - Send notification to a specific user.
  - Send admin notification.
  - Emit stock update to watchers.

```mermaid
flowchart TD
Start(["Connection"]) --> Auth["JWT Auth Middleware"]
Auth --> Rooms["Join User/Admin/Product Rooms"]
Rooms --> Events{"Incoming Event"}
Events --> |join_support| SupportRoom["Join Support Room<br/>Notify Admins"]
Events --> |support_message| BroadcastSupport["Broadcast to Support Room"]
Events --> |whatsapp_order| ReplyOrder["Emit Order Status"]
Events --> |subscribe_notifications| NotifyRoom["Join User Notification Room"]
Events --> |cart_abandoned| ScheduleReminder["Schedule Reminder After Delay"]
Events --> |page_exit_intent| Offer["Emit Exit Offer"]
Events --> |watch_product/unwatch_product| ProductRoom["Join/Leave Product Room"]
Events --> Disconnect["disconnect"]
SupportRoom --> End(["Active"])
BroadcastSupport --> End
ReplyOrder --> End
NotifyRoom --> End
ScheduleReminder --> End
Offer --> End
ProductRoom --> End
Disconnect --> End
```

**Diagram sources**
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [socketManager.js:24-31](file://utils/socketManager.js#L24-L31)
- [socketManager.js:34-45](file://utils/socketManager.js#L34-L45)
- [socketManager.js:47-63](file://utils/socketManager.js#L47-L63)
- [socketManager.js:66-76](file://utils/socketManager.js#L66-L76)
- [socketManager.js:79-83](file://utils/socketManager.js#L79-L83)
- [socketManager.js:86-96](file://utils/socketManager.js#L86-L96)
- [socketManager.js:99-106](file://utils/socketManager.js#L99-L106)
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)
- [socketManager.js:117-120](file://utils/socketManager.js#L117-L120)

**Section sources**
- [socketManager.js:4-19](file://utils/socketManager.js#L4-L19)
- [socketManager.js:21-120](file://utils/socketManager.js#L21-L120)
- [socketManager.js:122-145](file://utils/socketManager.js#L122-L145)

### Client-Side SocketContext Provider Pattern
Responsibilities:
- Establishes Socket.IO client connection with optional JWT auth.
- Subscribes to real-time events upon connection.
- Updates local state for notifications, support messages, online users, and stock updates.
- Provides action methods for live support, WhatsApp orders, product watching, exit intent, and cart abandonment.
- Emits custom DOM events for stock updates and exit offers.

```mermaid
classDiagram
class SocketProvider {
+socket
+connected
+notifications
+supportMessages
+onlineUsers
+joinSupport(userId)
+sendSupportMessage(message)
+sendWhatsAppOrder(orderData)
+watchProduct(productId)
+unwatchProduct(productId)
+triggerExitIntent()
+notifyCartAbandoned(cartData)
+markNotificationAsRead(id)
+clearNotifications()
}
class SocketContext {
<<context>>
}
SocketProvider --> SocketContext : "provides"
```

**Diagram sources**
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)

**Section sources**
- [SocketContext.js:8-102](file://client/src/contexts/SocketContext.js#L8-L102)
- [SocketContext.js:104-151](file://client/src/contexts/SocketContext.js#L104-L151)
- [SocketContext.js:169-184](file://client/src/contexts/SocketContext.js#L169-L184)

### Live Support System
- Client initiates support session by joining a support room and optionally specifying a user ID.
- Server notifies admins via the admin room about new support requests.
- Messages are broadcast within the support room to keep participants in sync.

```mermaid
sequenceDiagram
participant Client as "Client"
participant IO as "Socket.IO"
participant SM as "Socket Manager"
Client->>IO : join_support({userId})
IO->>SM : join support room
SM-->>IO : notify admin_room "new_support_request"
Client->>IO : support_message({message})
IO->>SM : broadcast "support_message" to room
SM-->>Client : "support_message" event
```

**Diagram sources**
- [socketManager.js:34-45](file://utils/socketManager.js#L34-L45)
- [socketManager.js:47-63](file://utils/socketManager.js#L47-L63)
- [SocketContext.js:104-116](file://client/src/contexts/SocketContext.js#L104-L116)

**Section sources**
- [socketManager.js:34-45](file://utils/socketManager.js#L34-L45)
- [socketManager.js:47-63](file://utils/socketManager.js#L47-L63)
- [SocketContext.js:104-116](file://client/src/contexts/SocketContext.js#L104-L116)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)

### Notification Delivery
- On connect, authenticated users subscribe to their user-specific notification room.
- Server-side helper functions can target individual users or admins.
- Client displays toast notifications and maintains a local notification list.

```mermaid
sequenceDiagram
participant Client as "Client"
participant IO as "Socket.IO"
participant SM as "Socket Manager"
Client->>IO : connect (with token)
IO-->>Client : connect
Client->>IO : subscribe_notifications
IO->>SM : join notifications_{userId}
SM-->>Client : notification
```

**Diagram sources**
- [SocketContext.js:26-30](file://client/src/contexts/SocketContext.js#L26-L30)
- [socketManager.js:79-83](file://utils/socketManager.js#L79-L83)
- [socketManager.js:123-125](file://utils/socketManager.js#L123-L125)

**Section sources**
- [SocketContext.js:37-41](file://client/src/contexts/SocketContext.js#L37-L41)
- [socketManager.js:79-83](file://utils/socketManager.js#L79-L83)
- [socketManager.js:123-125](file://utils/socketManager.js#L123-L125)
- [Notification.js:1-20](file://client/src/components/Notification/Notification.js#L1-L20)

### Stock Update Mechanisms
- Clients watch a product by emitting a watch event with the product ID.
- Server joins the client to the product room and later emits stock updates to watchers.
- Clients listen for stock_update events and dispatch a custom DOM event for UI updates.

```mermaid
sequenceDiagram
participant Client as "Client"
participant IO as "Socket.IO"
participant SM as "Socket Manager"
Client->>IO : watch_product(productId)
IO->>SM : join product_{productId}
SM-->>IO : stock_update({productId, stock, timestamp})
IO-->>Client : stock_update
Client->>Client : dispatch "stockUpdate" event
```

**Diagram sources**
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)
- [socketManager.js:131-137](file://utils/socketManager.js#L131-L137)
- [SocketContext.js:75-77](file://client/src/contexts/SocketContext.js#L75-L77)

**Section sources**
- [socketManager.js:109-115](file://utils/socketManager.js#L109-L115)
- [socketManager.js:131-137](file://utils/socketManager.js#L131-L137)
- [SocketContext.js:126-137](file://client/src/contexts/SocketContext.js#L126-L137)

### Exit Intent Offers and Cart Abandonment Reminders
- Exit intent: client emits page_exit_intent; server responds with an exit offer payload.
- Cart abandonment: client emits cart_abandoned with cart data; server schedules a reminder after a delay.

```mermaid
flowchart TD
A["User triggers exit intent"] --> B["Client emits page_exit_intent"]
B --> C["Server emits exit_offer"]
C --> D["Client shows exit offer modal"]
E["User leaves with items"] --> F["Client emits cart_abandoned"]
F --> G["Server schedules cart_reminder after delay"]
G --> H["Client shows cart reminder toast"]
```

**Diagram sources**
- [socketManager.js:99-106](file://utils/socketManager.js#L99-L106)
- [socketManager.js:86-96](file://utils/socketManager.js#L86-L96)
- [SocketContext.js:68-72](file://client/src/contexts/SocketContext.js#L68-L72)
- [SocketContext.js:58-65](file://client/src/contexts/SocketContext.js#L58-L65)

**Section sources**
- [socketManager.js:99-106](file://utils/socketManager.js#L99-L106)
- [socketManager.js:86-96](file://utils/socketManager.js#L86-L96)
- [SocketContext.js:139-151](file://client/src/contexts/SocketContext.js#L139-L151)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)

### WhatsApp Integration
- Client emits a whatsapp_order event with order data.
- Server logs the order and replies with an order status event containing a generated order number and success message.

```mermaid
sequenceDiagram
participant Client as "Client"
participant IO as "Socket.IO"
participant SM as "Socket Manager"
Client->>IO : whatsapp_order(orderData)
IO->>SM : handle order
SM-->>Client : whatsapp_order_status({status, orderNumber, message})
```

**Diagram sources**
- [socketManager.js:66-76](file://utils/socketManager.js#L66-L76)
- [SocketContext.js:118-123](file://client/src/contexts/SocketContext.js#L118-L123)
- [WhatsAppButton.js:1-20](file://client/src/components/WhatsApp/WhatsAppButton.js#L1-L20)

**Section sources**
- [socketManager.js:66-76](file://utils/socketManager.js#L66-L76)
- [SocketContext.js:118-123](file://client/src/contexts/SocketContext.js#L118-L123)

## Dependency Analysis
- Server depends on Socket.IO initialization and the socket manager module.
- Socket manager depends on JWT verification and user model for authentication.
- Client depends on socket.io-client and React context for state management.
- UI components depend on SocketContext actions and custom DOM events for real-time updates.

```mermaid
graph LR
SJ["server.js"] --> IO["socket.io"]
SJ --> SM["utils/socketManager.js"]
SM --> JWT["jsonwebtoken"]
SM --> UM["models/User"]
CX["client/src/contexts/SocketContext.js"] --> SIO["socket.io-client"]
CX --> AC["useAuth (AuthContext)"]
CX --> UI["UI Components"]
```

**Diagram sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:1-2](file://utils/socketManager.js#L1-L2)
- [SocketContext.js:2-4](file://client/src/contexts/SocketContext.js#L2-L4)
- [package.json:33](file://package.json#L33)

**Section sources**
- [server.js:74-86](file://server.js#L74-L86)
- [socketManager.js:1-2](file://utils/socketManager.js#L1-L2)
- [SocketContext.js:2-4](file://client/src/contexts/SocketContext.js#L2-L4)
- [package.json:33](file://package.json#L33)

## Performance Considerations
- Connection scaling
  - Use a reverse proxy/load balancer capable of sticky sessions for Socket.IO deployments.
  - Consider clustering with PM2 or similar to utilize multiple CPU cores.
  - Monitor memory and CPU usage via health checks and metrics.
- Room management
  - Avoid excessive room creation; reuse rooms and clean up on disconnect.
  - Limit broadcast fan-out by grouping related clients efficiently.
- Message sizes
  - Keep event payloads minimal; avoid large binary data in real-time channels.
  - Offload heavy payloads to HTTP endpoints and send identifiers via WebSocket.
- Reconnection and resilience
  - Enable automatic reconnection with exponential backoff on the client.
  - Implement heartbeat/ping-pong to detect stale connections.
- Monitoring
  - Track connection counts, room sizes, and event throughput.
  - Log slow operations and errors during authentication and event handling.
- Database and external services
  - Cache frequently accessed user data to reduce DB queries during auth.
  - Use bulk operations for stock updates when updating many products.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures
  - Verify JWT secret and token validity; ensure client sends token in handshake auth.
  - Check that the user exists and password field is excluded during attach.
- Room join/leave issues
  - Confirm room names match between client and server (user, admin, support, product).
  - Ensure disconnect handlers remove clients from rooms.
- Event delivery gaps
  - Validate that clients subscribe to notification rooms after connecting.
  - Check that server emits to the correct room targets.
- Client reconnection
  - Implement retry logic with backoff; persist pending actions until reconnected.
  - Handle disconnect gracefully and resume subscriptions on reconnect.
- Debugging techniques
  - Enable debug logging for socket.io-client and engine.io-client.
  - Use browser devtools Network tab to inspect WebSocket frames.
  - Add server-side logs around event handlers and room joins.

**Section sources**
- [socketManager.js:6-19](file://utils/socketManager.js#L6-L19)
- [socketManager.js:24-31](file://utils/socketManager.js#L24-L31)
- [SocketContext.js:16-35](file://client/src/contexts/SocketContext.js#L16-L35)

## Conclusion
The platform’s real-time communication is built around a robust Socket.IO infrastructure with JWT-based authentication and room-based broadcasting. The SocketContext provider encapsulates connection lifecycle, event subscriptions, and action dispatchers, enabling seamless integration of live support, notifications, stock updates, exit offers, and cart reminders. By following the scalability, resilience, and monitoring recommendations, the system can handle increased concurrency while maintaining responsiveness and reliability.