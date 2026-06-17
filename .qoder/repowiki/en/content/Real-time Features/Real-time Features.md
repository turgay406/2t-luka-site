# Real-time Features

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [WhatsAppButton.js](file://client/src/components/WhatsApp/WhatsAppButton.js)
- [Notification.js](file://client/src/components/Notification/Notification.js)
- [integrations.js](file://routes/integrations.js)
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
This document explains the real-time communication features powered by Socket.IO. It covers the socket manager architecture, connection handling, room-based event broadcasting, and live support functionality including customer service chat, WhatsApp integration, and notification systems. It also documents the SocketContext implementation for React components, real-time state management, event types, message formats, and client-server communication patterns. Practical integration examples, customization options, performance considerations, connection reliability, and error handling strategies are included.

## Project Structure
The real-time features span the backend server and frontend React application:
- Backend: Express server initializes Socket.IO and delegates socket lifecycle to a dedicated manager module.
- Frontend: A React context provider manages the Socket.IO client connection, exposes hooks for real-time actions, and updates component state based on emitted events.

```mermaid
graph TB
subgraph "Server"
A["Express App<br/>server.js"]
B["Socket.IO Server<br/>server.js"]
C["Socket Manager<br/>utils/socketManager.js"]
end
subgraph "Client"
D["React App<br/>client/src/App.js"]
E["SocketContext Provider<br/>client/src/contexts/SocketContext.js"]
F["Live Support UI<br/>client/src/components/LiveSupport/LiveSupport.js"]
G["WhatsApp UI<br/>client/src/components/WhatsApp/WhatsAppButton.js"]
H["Notification UI<br/>client/src/components/Notification/Notification.js"]
end
A --> B
B --> C
D --> E
E --> F
E --> G
E --> H
```

**Diagram sources**
- [server.js](file://server.js)
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [WhatsAppButton.js](file://client/src/components/WhatsApp/WhatsAppButton.js)
- [Notification.js](file://client/src/components/Notification/Notification.js)

**Section sources**
- [server.js](file://server.js)
- [package.json](file://package.json)

## Core Components
- Socket Manager (server-side): Implements authentication middleware, room-based broadcasting, and helper functions for notifications and stock updates.
- SocketContext (client-side): Manages the Socket.IO client connection, exposes actions, and updates React state for live support, notifications, reminders, offers, and stock updates.

Key responsibilities:
- Authentication: JWT verification attaches user identity to sockets.
- Rooms: Users join user-specific rooms and admins join an admin room.
- Events: Live support chat, WhatsApp order status, notifications, cart abandonment reminders, exit intent offers, product stock updates, and admin alerts.
- Helpers: Server-side helpers broadcast targeted notifications and stock updates.

**Section sources**
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)

## Architecture Overview
The system uses Socket.IO with Express. The server creates an HTTP server, initializes Socket.IO, and registers the socket manager. The client connects via socket.io-client, authenticates with a JWT token, subscribes to personal notifications, and participates in live support and product watching.

```mermaid
sequenceDiagram
participant Client as "React Client<br/>SocketContext.js"
participant Server as "Express Server<br/>server.js"
participant IO as "Socket.IO Server"
participant Manager as "Socket Manager<br/>socketManager.js"
Client->>Server : HTTP GET /
Server-->>Client : JSON API info
Server->>IO : Initialize Socket.IO
IO->>Manager : Register handlers
Client->>IO : Connect with JWT token
IO->>Manager : Authenticate via JWT middleware
Manager-->>Client : Connection established
Client->>IO : subscribe_notifications
Manager-->>Client : notification
Client->>IO : join_support({userId})
Manager-->>Client : support_message
Client->>IO : watch_product(productId)
Manager-->>Client : stock_update
```

**Diagram sources**
- [server.js](file://server.js)
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)

## Detailed Component Analysis

### Socket Manager (Server)
Responsibilities:
- Authentication middleware verifies JWT from handshake and attaches user to socket.
- Room management: Users join user-specific rooms; admins join admin room.
- Live support: Clients join support rooms; server emits new support requests to admins and forwards messages to the room.
- WhatsApp integration: Receives order payloads and responds with order status.
- Notifications: Clients subscribe to personal notification rooms; server emits notifications and admin alerts.
- Abandoned cart reminders: Server schedules and emits reminders after a delay for authenticated users.
- Exit intent offers: Emits targeted offers when clients signal exit intent.
- Product stock updates: Clients watch/unwatch products; server broadcasts stock changes to watchers.
- Helper functions: Expose APIs to send per-user notifications, admin notifications, and stock updates.

```mermaid
flowchart TD
Start(["Connection Event"]) --> Auth["JWT Verify<br/>Attach user to socket"]
Auth --> JoinRooms["Join user room<br/>Join admin room if admin"]
JoinRooms --> Events{"Incoming Event"}
Events --> |join_support| SupportJoin["Join support room<br/>Emit new_support_request to admin_room"]
Events --> |support_message| BroadcastSupport["Broadcast message to support room"]
Events --> |whatsapp_order| WhatsAppResp["Log order<br/>Emit whatsapp_order_status"]
Events --> |subscribe_notifications| NotifyJoin["Join notifications room"]
Events --> |cart_abandoned| ScheduleCart["Schedule cart reminder (30 min)<br/>Emit cart_reminder"]
Events --> |page_exit_intent| Offer["Emit exit_offer"]
Events --> |watch_product| Watch["Join product room"]
Events --> |unwatch_product| Unwatch["Leave product room"]
Events --> |disconnect| Cleanup["Log disconnect"]
```

**Diagram sources**
- [socketManager.js](file://utils/socketManager.js)

**Section sources**
- [socketManager.js](file://utils/socketManager.js)

### SocketContext (Client)
Responsibilities:
- Establishes a Socket.IO connection with optional JWT token.
- Subscribes to notifications upon connect.
- Handles incoming events: notifications, support messages, WhatsApp order status, cart reminders, exit offers, stock updates, online user counts, and admin notifications.
- Exposes actions: join support, send support message, send WhatsApp order, watch/unwatch product, trigger exit intent, notify cart abandonment, and manage notifications.
- Provides a hook to access socket state and actions.

```mermaid
sequenceDiagram
participant Comp as "React Component"
participant Ctx as "SocketContext.js"
participant Sock as "Socket.IO Client"
Comp->>Ctx : useSocket()
Ctx-->>Comp : { socket, connected, notifications, ... }
Comp->>Sock : connect(REACT_APP_SERVER_URL, { auth : token })
Sock-->>Ctx : connect
Ctx->>Sock : emit subscribe_notifications
Sock-->>Ctx : notification
Ctx-->>Comp : setNotifications(...)
Comp->>Sock : emit join_support({userId})
Sock-->>Ctx : support_message
Ctx-->>Comp : setSupportMessages(...)
Comp->>Sock : emit watch_product(productId)
Sock-->>Ctx : stock_update
Ctx-->>Comp : dispatch stockUpdate event
```

**Diagram sources**
- [SocketContext.js](file://client/src/contexts/SocketContext.js)

**Section sources**
- [SocketContext.js](file://client/src/contexts/SocketContext.js)

### Live Support Feature
- UI component provides a floating panel to toggle support chat.
- Client action joins a support room and sends messages.
- Server routes messages to the room and notifies admins of new requests.

Integration example:
- Wrap the UI component in the SocketContext provider and call joinSupport and sendSupportMessage from user actions.

Customization options:
- Modify room naming convention for support.
- Add typing indicators or read receipts.
- Integrate with external CRM or ticketing systems.

**Section sources**
- [LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)

### WhatsApp Integration
- UI component provides a floating panel to compose and submit order requests.
- Client emits an order payload; server logs and responds with order status.

Integration example:
- Call sendWhatsAppOrder with order data from checkout or cart context.

Customization options:
- Add order validation, product lookup, or payment linking.
- Emit richer order status updates (tracking, estimated delivery).

**Section sources**
- [WhatsAppButton.js](file://client/src/components/WhatsApp/WhatsAppButton.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)

### Notification Systems
- Personal notifications: Clients join a per-user notification room; server emits notifications.
- Admin notifications: Admin clients receive admin notifications and new support request alerts.
- Toast notifications: Client displays notifications via toast library.

Integration example:
- Dispatch notifications from server-side helpers or admin actions.

Customization options:
- Add notification categories, read/unread states, pagination, and persistent storage.
- Extend admin notifications to include metrics or system alerts.

**Section sources**
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)

### Abandoned Cart Reminders and Exit Offers
- Abandoned cart: Client signals cart data; server schedules and emits a reminder after a delay.
- Exit intent: Client signals exit intent; server emits a targeted offer.

Integration example:
- Track cart state and call notifyCartAbandoned when appropriate.
- Listen for exit_offer and show a modal via a custom event.

Customization options:
- Adjust timing, personalize messages, and add deep links to cart or product pages.

**Section sources**
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)

### Product Stock Updates
- Client watches a product to receive stock updates.
- Server broadcasts stock changes to watchers.

Integration example:
- Call watchProduct(productId) on product pages and listen for stock_update events.

Customization options:
- Add variant-level stock updates, low-stock thresholds, and push notifications.

**Section sources**
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [socketManager.js](file://utils/socketManager.js)

## Dependency Analysis
- Server depends on Express, Socket.IO, JWT, and Mongoose.
- Client depends on socket.io-client and react-toastify.
- Socket manager exports helper functions for cross-module usage.

```mermaid
graph LR
Pkg["package.json"]
Srv["server.js"]
SM["utils/socketManager.js"]
Ctx["client/src/contexts/SocketContext.js"]
Pkg --> Srv
Pkg --> Ctx
Srv --> SM
Ctx --> Srv
```

**Diagram sources**
- [package.json](file://package.json)
- [server.js](file://server.js)
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)

**Section sources**
- [package.json](file://package.json)

## Performance Considerations
- Connection pooling and scaling: Use a reverse proxy and load balancer for multiple server instances.
- Room sizing: Keep rooms small and avoid unnecessary joins; prune unused rooms periodically.
- Message sizes: Avoid large payloads; paginate or stream large datasets.
- Heartbeats and timeouts: Configure Socket.IO transports and reconnection strategies to minimize bandwidth.
- Database writes: Batch or debounce stock updates and notifications to reduce DB load.
- Client-side throttling: Debounce frequent emits (e.g., product watch/unwatch) to prevent churn.

## Troubleshooting Guide
Common issues and remedies:
- Authentication failures: Ensure the client passes a valid JWT token in the auth object during connection.
- Missing notifications: Confirm the client emits subscribe_notifications after connecting.
- No support messages: Verify the client joined the correct support room and that the server emits to that room.
- Stock updates not received: Ensure the client called watch_product and listens for stock_update.
- Admin notifications not visible: Confirm the user role is admin and the client listens for admin_notification and new_support_request.

Operational checks:
- Server logs: Monitor connection and disconnect events.
- Client logs: Verify connection/disconnection callbacks and event listeners.
- Network: Confirm CORS settings allow connections from the client origin.

**Section sources**
- [socketManager.js](file://utils/socketManager.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)

## Conclusion
The real-time communication system leverages Socket.IO with a clean separation of concerns: server-side socket manager handles authentication, rooms, and broadcasting; client-side SocketContext encapsulates connection state and actions. The solution supports live support, WhatsApp integration, notifications, cart reminders, exit offers, and product stock updates. With proper configuration, monitoring, and optimization, it delivers responsive, scalable real-time experiences.