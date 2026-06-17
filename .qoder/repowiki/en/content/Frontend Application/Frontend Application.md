# Frontend Application

<cite>
**Referenced Files in This Document**
- [App.js](file://client/src/App.js)
- [index.js](file://client/src/index.js)
- [theme.js](file://client/src/theme.js)
- [Header.js](file://client/src/components/Layout/Header.js)
- [Footer.js](file://client/src/components/Layout/Footer.js)
- [Navbar.js](file://client/src/components/Layout/Navbar.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [Home.js](file://client/src/pages/Home.js)
- [Cart.js](file://client/src/pages/Cart.js)
- [Login.js](file://client/src/pages/Auth/Login.js)
- [BannerShowcase.js](file://client/src/components/Marketing/BannerShowcase.js)
- [CartReminderModal.js](file://client/src/components/Marketing/CartReminderModal.js)
- [ExitIntentModal.js](file://client/src/components/Marketing/ExitIntentModal.js)
- [LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [WhatsAppButton.js](file://client/src/components/WhatsApp/WhatsAppButton.js)
- [AnimatedDemo.js](file://client/src/components/AnimatedDemo.js)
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
This document describes the frontend application built with React and Material-UI. It focuses on the component hierarchy, state management via context providers, routing configuration, and styling strategy. It also documents the layout system (header, footer, navigation), authentication context, cart context, and socket context for real-time features. The guide includes component composition patterns, responsive design implementation, theme customization, and practical usage examples.

## Project Structure
The frontend is organized around a clear separation of concerns:
- Root entry point renders the application shell.
- Theme configuration centralizes Material-UI customization.
- Layout components define the global header, navigation, and footer.
- Context providers encapsulate cross-cutting concerns (authentication, cart, sockets).
- Pages represent top-level views.
- Feature-specific components live under dedicated folders (e.g., Marketing, LiveSupport, WhatsApp).

```mermaid
graph TB
subgraph "Entry Point"
IDX["index.js"]
APP["App.js"]
end
subgraph "Theme"
THEME["theme.js"]
end
subgraph "Layout"
HEADER["Header.js"]
NAVBAR["Navbar.js"]
FOOTER["Footer.js"]
end
subgraph "Context Providers"
AUTHCTX["AuthContext.js"]
CARTCTX["CartContext.js"]
SOCKETCTX["SocketContext.js"]
end
subgraph "Pages"
HOME["Home.js"]
CART["Cart.js"]
LOGIN["Login.js"]
end
subgraph "Features"
BANNER["BannerShowcase.js"]
REMINDER["CartReminderModal.js"]
EXITINTENT["ExitIntentModal.js"]
LIVESUPPORT["LiveSupport.js"]
WHATSAPP["WhatsAppButton.js"]
ANIM["AnimatedDemo.js"]
end
IDX --> APP
APP --> AUTHCTX
APP --> CARTCTX
APP --> SOCKETCTX
APP --> NAVBAR
APP --> FOOTER
APP --> HOME
APP --> CART
APP --> LOGIN
HOME --> BANNER
HOME --> LIVESUPPORT
HOME --> WHATSAPP
HOME --> ANIM
```

**Diagram sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [WhatsAppButton.js:1-20](file://client/src/components/WhatsApp/WhatsAppButton.js#L1-L20)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)

**Section sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [WhatsAppButton.js:1-20](file://client/src/components/WhatsApp/WhatsAppButton.js#L1-L20)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)

## Core Components
- Theme and Styling: Centralized Material-UI theme defines palettes, typography, shapes, spacing, and component overrides.
- Layout: Header, Navbar, and Footer provide consistent navigation and branding.
- Context Providers:
  - Authentication context manages user state, tokens, and actions.
  - Cart context handles cart items, totals, coupons, and persistence.
  - Socket context enables real-time communication and notifications.
- Pages: Home, Cart, and Login demonstrate typical views.
- Features: Marketing banners, reminders, exit-intent modals, live support, WhatsApp integration, and animations.

**Section sources**
- [theme.js:1-72](file://client/src/theme.js#L1-L72)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [WhatsAppButton.js:1-20](file://client/src/components/WhatsApp/WhatsAppButton.js#L1-L20)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)

## Architecture Overview
The application follows a provider-centric architecture:
- index.js mounts the root application.
- App.js composes providers and routes.
- Providers expose state and actions to descendant components.
- Pages consume context hooks to manage UI state and orchestrate actions.
- Layout components render consistently across pages.

```mermaid
graph TB
IDX["index.js"] --> APP["App.js"]
APP --> THEME["theme.js"]
APP --> AUTH["AuthContext.js"]
APP --> CART["CartContext.js"]
APP --> SOCKET["SocketContext.js"]
APP --> NAV["Navbar.js"]
APP --> FOOT["Footer.js"]
APP --> HOME["Home.js"]
APP --> CARTP["Cart.js"]
APP --> LOGIN["Login.js"]
```

**Diagram sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)

## Detailed Component Analysis

### Theme and Styling Strategy
- Palette: Primary, secondary, success, error, background, and text colors are defined for consistent branding.
- Typography: Inter and Roboto-based font stack with custom weights and sizes.
- Shape and Spacing: Unified border radius and spacing unit for cohesive visuals.
- Component Overrides: Buttons, Paper, and Card receive global style adjustments.

```mermaid
flowchart TD
Start(["Load Theme"]) --> DefinePalette["Define Color Palette"]
DefinePalette --> TypographyRules["Set Typography Rules"]
TypographyRules --> ShapeSpacing["Configure Shape and Spacing"]
ShapeSpacing --> ComponentOverrides["Apply Component Style Overrides"]
ComponentOverrides --> ExportTheme["Export Theme"]
```

**Diagram sources**
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

**Section sources**
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

### Layout System: Header, Footer, and Navigation
- Header: Placeholder component for branding or top bar content.
- Footer: Material-UI Grid-based layout with links to key pages and contact info.
- Navbar: Responsive app bar with drawer menu, icons, and navigation links.

```mermaid
classDiagram
class Header {
+render()
}
class Footer {
+render()
}
class Navbar {
+render()
-toggleDrawer()
}
Header <.. Navbar : "used by"
Footer <.. Navbar : "used by"
```

**Diagram sources**
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)

**Section sources**
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)

### Authentication Context
- Responsibilities: Load user, register, login, logout, update profile, change password, manage addresses, and attach token to HTTP requests.
- State: Tracks user, token, authentication status, and loading state.
- Hooks: useAuth exposes state and actions to consumers.

```mermaid
sequenceDiagram
participant Comp as "Component"
participant Auth as "AuthProvider"
participant Axios as "Axios Defaults"
participant API as "/api/auth/*"
Comp->>Auth : register(userData)
Auth->>API : POST /register
API-->>Auth : { token, user }
Auth->>Axios : set Authorization header
Auth-->>Comp : { success : true }
Comp->>Auth : login(email,password)
Auth->>API : POST /login
API-->>Auth : { token, user }
Auth->>Axios : set Authorization header
Auth-->>Comp : { success : true }
Comp->>Auth : logout()
Auth->>Axios : remove Authorization header
Auth-->>Comp : { success : true }
```

**Diagram sources**
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)

**Section sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

### Cart Context
- Responsibilities: Add/update/remove items, persist to localStorage, compute totals (subtotal, tax, shipping, discount), apply coupons, and notify abandonment via socket.
- State: Items, totals, applied coupons, and loading flag.
- Hooks: useCart exposes state and actions.

```mermaid
flowchart TD
Start(["Cart Action"]) --> AddItem["Add Item"]
AddItem --> CheckStock{"Stock Available?"}
CheckStock --> |No| ReturnError["Return Error"]
CheckStock --> |Yes| MergeOrPush["Merge Quantity or Push New Item"]
MergeOrPush --> SaveLocal["Persist to localStorage"]
SaveLocal --> Recalc["Recalculate Totals"]
Recalc --> Done(["Done"])
ReturnError --> Done
```

**Diagram sources**
- [CartContext.js:111-327](file://client/src/contexts/CartContext.js#L111-L327)

**Section sources**
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)

### Socket Context
- Responsibilities: Establish socket connection, subscribe to notifications, handle real-time events (support messages, stock updates, cart reminders, exit offers), and expose convenience methods for emitting events.
- State: Socket instance, connection status, notifications, support messages, online users.
- Hooks: useSocket exposes state and methods.

```mermaid
sequenceDiagram
participant Comp as "Component"
participant Socket as "SocketProvider"
participant Server as "Socket Server"
Comp->>Socket : joinSupport(userId?)
Socket->>Server : emit "join_support"
Server-->>Socket : on "support_message"
Socket-->>Comp : update supportMessages
Comp->>Socket : sendWhatsAppOrder(orderData)
Socket->>Server : emit "whatsapp_order"
Server-->>Socket : on "whatsapp_order_status"
Socket-->>Comp : toast status
```

**Diagram sources**
- [SocketContext.js:8-191](file://client/src/contexts/SocketContext.js#L8-L191)

**Section sources**
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

### Pages and Composition Patterns
- Home: Demonstrates carousel, grid layout, product cards, and toast notifications. Integrates cart and socket hooks.
- Cart: Minimalist cart summary table with checkout link.
- Login: Basic form structure ready for controlled inputs and submission.

```mermaid
graph TB
HOME["Home.js"] --> PC["ProductCard (imported)"]
HOME --> CTX_CART["useCart()"]
HOME --> CTX_SOCKET["useSocket()"]
HOME --> BANNER["BannerShowcase.js"]
HOME --> LIVESUPPORT["LiveSupport.js"]
HOME --> WHATSAPP["WhatsAppButton.js"]
HOME --> ANIM["AnimatedDemo.js"]
CART["Cart.js"] --> TABLE["Material-UI Table"]
LOGIN["Login.js"] --> FORM["Material-UI Form"]
```

**Diagram sources**
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [WhatsAppButton.js:1-20](file://client/src/components/WhatsApp/WhatsAppButton.js#L1-L20)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)

**Section sources**
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)

### Marketing and Real-Time Features
- BannerShowcase: Promotional banners with color-coded backgrounds.
- CartReminderModal and ExitIntentModal: Placeholders for retention features.
- LiveSupport: Floating panel for customer support chat.
- WhatsAppButton: Floating button for order initiation via WhatsApp.
- AnimatedDemo: Example of animated transitions using Framer Motion.

**Section sources**
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [WhatsAppButton.js:1-20](file://client/src/components/WhatsApp/WhatsAppButton.js#L1-L20)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)

## Dependency Analysis
- Provider Coupling:
  - CartContext depends on AuthContext for dealer pricing and user context.
  - SocketContext depends on AuthContext for token and user role.
- Component Cohesion:
  - Pages depend on context hooks rather than raw APIs, promoting testability and reuse.
- External Dependencies:
  - Material-UI for UI primitives.
  - Framer Motion for animations.
  - Swiper for carousels.
  - react-intersection-observer for lazy loading triggers.
  - react-toastify for notifications.

```mermaid
graph LR
AUTH["AuthContext.js"] --> CART["CartContext.js"]
AUTH --> SOCKET["SocketContext.js"]
SOCKET --> HOME["Home.js"]
CART --> HOME
HOME --> PC["ProductCard (imported)"]
HOME --> BANNER["BannerShowcase.js"]
HOME --> LIVESUPPORT["LiveSupport.js"]
HOME --> WHATSAPP["WhatsAppButton.js"]
HOME --> ANIM["AnimatedDemo.js"]
```

**Diagram sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)

**Section sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)

## Performance Considerations
- Context Granularity: Keep providers focused to minimize re-renders. Consider splitting contexts if needed.
- Memoization: Use memoization for derived cart totals and expensive computations.
- Lazy Loading: Defer heavy assets and use intersection observer for viewport-triggered loads.
- Animations: Limit animation-heavy components to areas where they add value.
- Local Storage: Persist cart efficiently and avoid excessive writes.

## Troubleshooting Guide
- Authentication:
  - Ensure token is attached to axios defaults after login.
  - Verify token removal on logout and fallback to AUTH_ERROR when no token.
- Cart:
  - Confirm stock checks before adding items.
  - Validate localStorage persistence and recalculation of totals.
- Socket:
  - Check connection lifecycle and event subscriptions.
  - Validate environment variable for server URL and token propagation.

**Section sources**
- [AuthContext.js:56-76](file://client/src/contexts/AuthContext.js#L56-L76)
- [AuthContext.js:127-129](file://client/src/contexts/AuthContext.js#L127-L129)
- [CartContext.js:152-192](file://client/src/contexts/CartContext.js#L152-L192)
- [CartContext.js:116-132](file://client/src/contexts/CartContext.js#L116-L132)
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)

## Conclusion
The frontend leverages a clean provider model with Material-UI for consistent styling, responsive layout components, and robust context-driven state management. The architecture supports scalable feature development while maintaining a coherent UX through theme customization and shared components.

## Appendices

### Routing Configuration
- Current implementation renders pages directly without explicit routing configuration in the provided files. Typical integration would involve a router library to map paths to pages and wrap the app with providers.

### Component Usage Examples
- Authentication:
  - Consume useAuth to guard routes and display user-specific UI.
- Cart:
  - Use addToCart, updateQuantity, removeFromCart, and getCartSummary in product and cart pages.
- Socket:
  - Subscribe to notifications and emit events like joinSupport or sendWhatsAppOrder.

[No sources needed since this section provides general guidance]