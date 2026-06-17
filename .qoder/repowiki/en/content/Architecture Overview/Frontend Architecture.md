# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [App.js](file://client/src/App.js)
- [index.js](file://client/src/index.js)
- [theme.js](file://client/src/theme.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [SocketContext.js](file://client/src/contexts/SocketContext.js)
- [Header.js](file://client/src/components/Layout/Header.js)
- [Footer.js](file://client/src/components/Layout/Footer.js)
- [Navbar.js](file://client/src/components/Layout/Navbar.js)
- [Home.js](file://client/src/pages/Home.js)
- [Cart.js](file://client/src/pages/Cart.js)
- [Login.js](file://client/src/pages/Auth/Login.js)
- [Dashboard.js](file://client/src/pages/Dashboard.js)
- [LiveSupport.js](file://client/src/components/LiveSupport/LiveSupport.js)
- [BannerShowcase.js](file://client/src/components/Marketing/BannerShowcase.js)
- [package.json](file://client/package.json)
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
This document describes the frontend architecture of a React-based e-commerce application. It focuses on the component hierarchy starting from the root App component, the context provider pattern for state management (AuthContext, CartContext, SocketContext), the layout components (Header, Footer, Navbar), Material-UI theming, component composition patterns, routing, styling strategy, client-side state management, performance considerations, and lazy-loading strategies.

## Project Structure
The frontend is organized into feature-based directories under client/src:
- contexts/: Shared state management via React Context and reducers
- components/: Reusable UI components grouped by feature (Layout, LiveSupport, Marketing)
- pages/: Page-level components for routing
- assets: Public assets referenced by index.html
- Root entry points: App.js and index.js

```mermaid
graph TB
subgraph "Client Root"
IDX["index.js"]
APP["App.js"]
end
subgraph "Context Providers"
AUTH["AuthContext.js"]
CART["CartContext.js"]
SOCKET["SocketContext.js"]
end
subgraph "Layout"
HEADER["Header.js"]
NAVBAR["Navbar.js"]
FOOTER["Footer.js"]
end
subgraph "Pages"
HOME["Home.js"]
CART["Cart.js"]
LOGIN["Login.js"]
DASHBOARD["Dashboard.js"]
end
subgraph "Components"
LIVESUPPORT["LiveSupport.js"]
BANNER["BannerShowcase.js"]
end
IDX --> APP
APP --> AUTH
APP --> CART
APP --> SOCKET
APP --> HEADER
APP --> NAVBAR
APP --> FOOTER
APP --> HOME
APP --> CART
APP --> LOGIN
APP --> DASHBOARD
HOME --> LIVESUPPORT
HOME --> BANNER
```

**Diagram sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Dashboard.js:1-27](file://client/src/pages/Dashboard.js#L1-L27)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)

**Section sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)

## Core Components
- App.js: Minimal placeholder rendering for testing. In a real app, this would render routing and wrap children with context providers.
- index.js: Bootstraps the React root and renders App.
- theme.js: Defines a Material-UI theme with palette, typography, shape, spacing, and component overrides.

Key responsibilities:
- index.js: Mounts the React application to the DOM.
- theme.js: Centralizes design tokens and component style overrides for consistent UI.

**Section sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Architecture Overview
The application follows a layered architecture:
- Presentation Layer: Pages and components
- Layout Layer: Header, Navbar, Footer
- State Management Layer: AuthContext, CartContext, SocketContext
- Styling Layer: Material-UI theme and component styles
- Routing: Client-side routing via react-router-dom (configured in package.json scripts)

```mermaid
graph TB
subgraph "Presentation"
PAGES["Pages<br/>Home, Cart, Login, Dashboard"]
COMPONENTS["Components<br/>ProductCard, LiveSupport, BannerShowcase"]
end
subgraph "Layout"
HEADER["Header"]
NAVBAR["Navbar"]
FOOTER["Footer"]
end
subgraph "State"
AUTH["AuthContext"]
CART["CartContext"]
SOCKET["SocketContext"]
end
subgraph "Styling"
THEME["Material-UI Theme"]
end
PAGES --> AUTH
PAGES --> CART
PAGES --> SOCKET
COMPONENTS --> AUTH
COMPONENTS --> CART
COMPONENTS --> SOCKET
HEADER --> NAVBAR
NAVBAR --> AUTH
FOOTER --> THEME
PAGES --> THEME
COMPONENTS --> THEME
```

**Diagram sources**
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Dashboard.js:1-27](file://client/src/pages/Dashboard.js#L1-L27)
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Detailed Component Analysis

### Context Provider Pattern
The application uses three context providers to manage global state:
- AuthContext: Authentication state, actions, and axios header injection
- CartContext: Shopping cart state, totals calculation, coupons, persistence
- SocketContext: Real-time connections, notifications, live support, stock updates

```mermaid
classDiagram
class AuthContext {
+state : object
+register(data)
+login(email, password)
+logout()
+updateProfile(data)
+changePassword(old, new)
+addAddress(data)
+loadUser()
}
class CartContext {
+state : object
+addToCart(product, qty, variant)
+updateQuantity(id, variant, qty)
+removeFromCart(id, variant)
+clearCart()
+applyCoupon(code)
+removeCoupon(code)
+getCartSummary()
}
class SocketContext {
+socket : Socket
+connected : boolean
+notifications : array
+supportMessages : array
+onlineUsers : number
+joinSupport(userId)
+sendSupportMessage(text)
+sendWhatsAppOrder(data)
+watchProduct(id)
+unwatchProduct(id)
+triggerExitIntent()
+notifyCartAbandoned(data)
+markNotificationAsRead(id)
+clearNotifications()
}
```

**Diagram sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

Implementation highlights:
- AuthContext manages JWT lifecycle, persists token in localStorage, and injects Authorization header into axios.
- CartContext orchestrates item addition, quantity updates, removal, coupon application, and recalculates totals with tax and shipping rules. It persists state to localStorage and integrates with SocketContext for abandoned cart notifications.
- SocketContext establishes a Socket.IO connection, handles real-time events (notifications, support messages, stock updates), and exposes convenience methods for client interactions.

**Section sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)

### Layout Components
- Header: Placeholder for top-of-page branding or navigation hooks.
- Navbar: Responsive app bar with drawer menu, links to key routes, and icons.
- Footer: Multi-column footer with links, contact info, and copyright.

```mermaid
graph TB
NAV["Navbar.js"]
HDR["Header.js"]
FTR["Footer.js"]
NAV --> |"links to"| HOME["Home.js"]
NAV --> |"links to"| PRODUCTS["Products route"]
NAV --> |"links to"| CART["Cart.js"]
NAV --> |"links to"| ADMIN["Admin route"]
FTR --> |"links to"| PRODUCTS
FTR --> |"links to"| CATEGORIES["Categories route"]
FTR --> |"links to"| BRANDS["Brands route"]
FTR --> |"links to"| CART
FTR --> |"links to"| ADMIN
```

**Diagram sources**
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)

**Section sources**
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)

### Page Components and Composition
- Home: Features banners, categories, and product grids; integrates Cart and Socket contexts; uses animations and intersection observer.
- Cart: Displays cart items and total; links to checkout.
- Login: Basic form for authentication.
- Dashboard: Demo statistics grid.

```mermaid
sequenceDiagram
participant User as "User"
participant Home as "Home.js"
participant CartCtx as "CartContext"
participant Toast as "react-toastify"
User->>Home : Click "Add to Cart"
Home->>CartCtx : addToCart(product, 1)
CartCtx-->>Home : {success, message}
Home->>Toast : show success/error toast
```

**Diagram sources**
- [Home.js:84-91](file://client/src/pages/Home.js#L84-L91)
- [CartContext.js:151-192](file://client/src/contexts/CartContext.js#L151-L192)

**Section sources**
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Cart.js:1-36](file://client/src/pages/Cart.js#L1-L36)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Dashboard.js:1-27](file://client/src/pages/Dashboard.js#L1-L27)

### Marketing and Live Support Components
- LiveSupport: Floating widget toggling a support panel.
- BannerShowcase: Promotional banners with color-coded backgrounds.

**Section sources**
- [LiveSupport.js:1-20](file://client/src/components/LiveSupport/LiveSupport.js#L1-L20)
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)

## Dependency Analysis
External dependencies relevant to frontend architecture:
- react-router-dom: Client-side routing
- @mui/material, @emotion/react, @emotion/styled: Material-UI and styling
- styled-components: Alternative styling approach
- axios: HTTP client for API calls
- socket.io-client: Real-time communication
- react-query: Data fetching and caching
- framer-motion, react-intersection-observer, swiper: Animations and UX enhancements
- react-toastify: Notifications
- react-helmet: SEO metadata
- date-fns, react-modal, react-select, react-datepicker, react-dropzone, recharts: Additional UI and utilities

Build and runtime:
- react-scripts: Build pipeline and dev server
- proxy: Development proxy to backend server

```mermaid
graph TB
PKG["package.json"]
ROUTER["react-router-dom"]
MUI["@mui/material"]
AXIOS["axios"]
SOCKET["socket.io-client"]
REACTQUERY["react-query"]
STYLED["styled-components"]
FM["framer-motion"]
ROIOBS["react-intersection-observer"]
SWIPER["swiper"]
TOAST["react-toastify"]
HELMET["react-helmet"]
DATEFNS["date-fns"]
MODAL["react-modal"]
SELECT["react-select"]
DATEPICKER["react-datepicker"]
DROPZONE["react-dropzone"]
RECHARTS["recharts"]
PKG --> ROUTER
PKG --> MUI
PKG --> AXIOS
PKG --> SOCKET
PKG --> REACTQUERY
PKG --> STYLED
PKG --> FM
PKG --> ROIOBS
PKG --> SWIPER
PKG --> TOAST
PKG --> HELMET
PKG --> DATEFNS
PKG --> MODAL
PKG --> SELECT
PKG --> DATEPICKER
PKG --> DROPZONE
PKG --> RECHARTS
```

**Diagram sources**
- [package.json:1-61](file://client/package.json#L1-L61)

**Section sources**
- [package.json:1-61](file://client/package.json#L1-L61)

## Performance Considerations
- Lazy loading strategies:
  - Dynamic imports for route components to split bundles by route.
  - Lazy loading images using react-lazy-load-image-component.
  - Intersection observer for viewport-triggered animations and content.
- State management:
  - Persist critical state (cart) to localStorage to reduce server roundtrips and improve resilience.
  - Normalize cart items and avoid unnecessary re-renders by passing stable references where possible.
- Rendering:
  - Memoize derived values (cart summary) and expensive computations.
  - Use virtualized lists for large product/category grids.
- Network:
  - Debounce frequent API calls (e.g., coupon validation).
  - Use react-query for caching, background refetching, and optimistic updates.
- Bundle size:
  - Tree-shake unused MUI components and icons.
  - Prefer component-level imports for MUI and Emotion.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and remedies:
- Authentication token not attached:
  - Verify AuthContext sets Authorization header and localStorage token exists.
  - Ensure axios defaults are updated on token changes.
- Cart totals incorrect:
  - Confirm tax and shipping rules are applied consistently.
  - Validate coupon application and removal logic.
- Socket events not received:
  - Check token availability and SocketProvider initialization.
  - Verify event listeners are registered after connection.
- Styling inconsistencies:
  - Confirm theme.js is applied via ThemeProvider at the root.
  - Ensure MUI components use theme tokens for colors and spacing.

**Section sources**
- [AuthContext.js:56-63](file://client/src/contexts/AuthContext.js#L56-L63)
- [CartContext.js:135-149](file://client/src/contexts/CartContext.js#L135-L149)
- [SocketContext.js:16-102](file://client/src/contexts/SocketContext.js#L16-L102)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Conclusion
The frontend architecture leverages React Context for centralized state, Material-UI for consistent theming and components, and a modular component hierarchy. While the current App component is minimal, the context providers and layout components establish a solid foundation for scalable development. Integrating client-side routing, lazy loading, and performance optimizations will further enhance the user experience and maintainability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Routing and Entry Points
- Entry point: index.js mounts App to the DOM.
- Routing: Configure routes in App wrapper and render page components. Use react-router-dom for navigation and programmatic navigation.

**Section sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [package.json:36-40](file://client/package.json#L36-L40)

### Styling Strategy
- Material-UI theme: Define palette, typography, shape, spacing, and component overrides in theme.js.
- Component styling: Use sx props for responsive styles; keep global styles in index.css.
- Theming integration: Wrap the app with ThemeProvider to propagate theme tokens.

**Section sources**
- [theme.js:1-72](file://client/src/theme.js#L1-L72)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)

### Client-Side State Management Architecture
- AuthContext: Manages user session, registration, login, profile updates, and password changes.
- CartContext: Manages cart items, quantities, coupons, totals, and persistence.
- SocketContext: Manages real-time events, notifications, and live support.

**Section sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [SocketContext.js:1-199](file://client/src/contexts/SocketContext.js#L1-L199)