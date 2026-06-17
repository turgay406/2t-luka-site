# Component Architecture

<cite>
**Referenced Files in This Document**
- [Header.js](file://client/src/components/Layout/Header.js)
- [Footer.js](file://client/src/components/Layout/Footer.js)
- [Navbar.js](file://client/src/components/Layout/Navbar.js)
- [ProductCard.js](file://client/src/components/ProductCard.js)
- [AnimatedDemo.js](file://client/src/components/AnimatedDemo.js)
- [SEO.js](file://client/src/components/SEO.js)
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [Home.js](file://client/src/pages/Home.js)
- [Products.js](file://client/src/pages/Products.js)
- [theme.js](file://client/src/theme.js)
- [index.js](file://client/src/index.js)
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
This document describes the component architecture of the e-commerce frontend. It focuses on the hierarchical structure of layout components (Header, Footer, Navbar), reusable UI components (ProductCard, AnimatedDemo, SEO), and their relationships. It explains composition patterns, how props are passed, how state is centralized via contexts, and how Material-UI theming and animations integrate into the system. The goal is to help developers understand how components render, how they communicate, and how to extend or modify the system effectively.

## Project Structure
The frontend is organized around a clear separation of concerns:
- Layout components define the shell of the application.
- Reusable UI components encapsulate presentation and behavior.
- Contexts manage cross-cutting concerns like authentication and shopping cart.
- Pages orchestrate data fetching and compose reusable components.

```mermaid
graph TB
subgraph "Entry Point"
IDX["index.js"]
APP["App.js"]
end
subgraph "Pages"
HOME["pages/Home.js"]
PRODUCTS["pages/Products.js"]
end
subgraph "Layout"
HEADER["Layout/Header.js"]
NAVBAR["Layout/Navbar.js"]
FOOTER["Layout/Footer.js"]
end
subgraph "Reusable UI"
PCARD["ProductCard.js"]
ANIM["AnimatedDemo.js"]
SEO["SEO.js"]
end
subgraph "Contexts"
CARTCTX["contexts/CartContext.js"]
AUTHCTX["contexts/AuthContext.js"]
end
THEME["theme.js"]
IDX --> APP
APP --> HOME
APP --> PRODUCTS
HOME --> NAVBAR
HOME --> HEADER
HOME --> FOOTER
HOME --> PCARD
PRODUCTS --> NAVBAR
PRODUCTS --> HEADER
PRODUCTS --> FOOTER
PRODUCTS --> PCARD
PCARD --> CARTCTX
PCARD --> AUTHCTX
HOME --> CARTCTX
HOME --> AUTHCTX
HOME --> THEME
PRODUCTS --> THEME
```

**Diagram sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)
- [SEO.js:1-16](file://client/src/components/SEO.js#L1-L16)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

**Section sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)
- [SEO.js:1-16](file://client/src/components/SEO.js#L1-L16)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Core Components
This section documents the primary components and their responsibilities.

- Layout/Header: Minimal placeholder header component.
- Layout/Footer: Material-UI-powered footer with grid layout, links, and branding.
- Layout/Navbar: Sticky Material-UI AppBar with responsive drawer, icons, and navigation items.
- ProductCard: Rich product card with pricing, stock status, favorites, quick view dialog, and cart integration.
- AnimatedDemo: Example animated component using Framer Motion.
- SEO: Head metadata management via React Helmet.

Key composition patterns:
- Pages (Home, Products) render reusable components and pass data via props.
- ProductCard consumes CartContext and AuthContext to implement cart actions and user-specific pricing.
- Layout components are included by pages to maintain consistent shell across views.

**Section sources**
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)
- [SEO.js:1-16](file://client/src/components/SEO.js#L1-L16)

## Architecture Overview
The application follows a unidirectional data flow:
- Pages fetch or derive data and pass it down to reusable components.
- Reusable components trigger actions via context hooks (CartContext, AuthContext).
- Context providers centralize state and side effects, preventing deep prop drilling.

```mermaid
graph TB
PAGES["Pages<br/>Home, Products"] --> LAYOUT["Layout<br/>Header, Navbar, Footer"]
PAGES --> REUSABLE["Reusable UI<br/>ProductCard, AnimatedDemo, SEO"]
REUSABLE --> CTX_CART["CartContext"]
REUSABLE --> CTX_AUTH["AuthContext"]
CTX_CART --> STATE_CART["Cart State<br/>items, totals, coupons"]
CTX_AUTH --> STATE_AUTH["Auth State<br/>user, token, loading"]
THEME["Material-UI Theme"] --> LAYOUT
THEME --> REUSABLE
```

**Diagram sources**
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Detailed Component Analysis

### Layout Components
- Header: Placeholder component suitable for future expansion.
- Footer: Uses Material-UI Box, Grid, Typography, and Link to present branding, navigation links, and contact info.
- Navbar: Implements a responsive AppBar with a drawer for mobile, icons, and navigation items. Uses Material-UI components and state for drawer visibility.

Composition and styling:
- Footer and Navbar rely on Material-UI’s sx prop for responsive styles and theming.
- Navbar demonstrates conditional rendering based on screen size and state-driven drawer toggling.

**Section sources**
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)

### Reusable UI Components
- ProductCard:
  - Renders product media, ratings, pricing (with sale/discount logic), and stock indicators.
  - Integrates with CartContext to add items and with AuthContext to compute dealer pricing.
  - Provides quick view dialog and handles image fallbacks.
  - Uses Framer Motion for entrance animations and hover scaling.
- AnimatedDemo: Demonstrates Framer Motion transitions.
- SEO: Injects meta tags and Open Graph properties via React Helmet.

Prop drilling prevention:
- ProductCard does not receive raw cart or auth state from pages; it accesses them via hooks from contexts.
- Pages pass minimal data (product objects) and rely on context for actions.

**Section sources**
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [AnimatedDemo.js:1-14](file://client/src/components/AnimatedDemo.js#L1-L14)
- [SEO.js:1-16](file://client/src/components/SEO.js#L1-L16)

### Contexts and Cross-Cutting Concerns
- CartContext:
  - Centralizes cart state, calculations (subtotal, tax, shipping, total), and actions (add/update/remove/clear, coupons).
  - Persists cart to localStorage and calculates totals automatically.
  - Emits abandoned cart events via socket on a timer.
- AuthContext:
  - Manages user session, tokens, and profile updates.
  - Configures axios defaults with Authorization header when a token exists.

Communication patterns:
- Components call context-provided functions (e.g., addToCart) rather than managing state directly.
- Pages coordinate data fetching and pass props to child components, while context handles side effects.

**Section sources**
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

### Page Orchestration
- Home:
  - Demonstrates banner carousel, category cards, and product grids.
  - Renders ProductCard instances and integrates toast notifications.
  - Uses intersection observer hook for lazy animations and Material-UI components.
- Products:
  - Simple grid of ProductCard instances for demonstration.

Rendering and styling:
- Both pages use Material-UI containers, grids, and cards.
- Theming is applied globally via the theme module.

**Section sources**
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)

### Component Lifecycle Management
- ProductCard:
  - Uses local state for hover, favorite, quick view, and image error fallback.
  - Leverages useEffect indirectly via context side effects (localStorage persistence, totals calculation).
- CartContext:
  - Persists state on changes and recalculates totals.
  - Sets up timers for abandoned cart notifications.
- AuthContext:
  - Loads user on mount and sets axios defaults based on token presence.

**Section sources**
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

### Component Tree Organization and Communication
```mermaid
graph TB
ROOT["index.js<br/>ReactDOM root"] --> APP["App.js"]
APP --> HOME["pages/Home.js"]
APP --> PRODUCTS["pages/Products.js"]
HOME --> NAV["Layout/Navbar.js"]
HOME --> HDR["Layout/Header.js"]
HOME --> FTR["Layout/Footer.js"]
HOME --> PC["components/ProductCard.js"]
PRODUCTS --> NAV
PRODUCTS --> HDR
PRODUCTS --> FTR
PRODUCTS --> PC
PC --> CTX_CART["contexts/CartContext.js"]
PC --> CTX_AUTH["contexts/AuthContext.js"]
THEME["theme.js"] --> NAV
THEME --> PC
```

**Diagram sources**
- [index.js:1-9](file://client/src/index.js#L1-L9)
- [App.js:1-17](file://client/src/App.js#L1-L17)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Header.js:1-3](file://client/src/components/Layout/Header.js#L1-L3)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Dependency Analysis
- Component dependencies:
  - ProductCard depends on Material-UI components, icons, Framer Motion, and context hooks.
  - Navbar depends on Material-UI AppBar/Toolbar/List components and icons.
  - Footer depends on Material-UI layout primitives.
  - Home and Products depend on Material-UI and context hooks.
- Context dependencies:
  - CartContext depends on AuthContext for user roles and pricing.
  - Both contexts depend on localStorage and optional socket connections.
- Theming:
  - theme.js defines global Material-UI overrides and is consumed implicitly by components.

```mermaid
graph LR
PC["ProductCard.js"] --> MU["@mui/material"]
PC --> FM["framer-motion"]
PC --> CC["CartContext.js"]
PC --> AC["AuthContext.js"]
NAV["Navbar.js"] --> MU
NAV --> ICONS["@mui/icons-material"]
FTR["Footer.js"] --> MU
HOME["Home.js"] --> PC
HOME --> CC
HOME --> AC
HOME --> MU
PRODUCTS["Products.js"] --> PC
PRODUCTS --> MU
THEME["theme.js"] --> MU
```

**Diagram sources**
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

**Section sources**
- [ProductCard.js:1-203](file://client/src/components/ProductCard.js#L1-L203)
- [Navbar.js:1-53](file://client/src/components/Layout/Navbar.js#L1-L53)
- [Footer.js:1-30](file://client/src/components/Layout/Footer.js#L1-L30)
- [Home.js:1-135](file://client/src/pages/Home.js#L1-L135)
- [Products.js:1-22](file://client/src/pages/Products.js#L1-L22)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Performance Considerations
- Minimize re-renders by passing only necessary props to ProductCard and using stable references where appropriate.
- Keep context state granular; avoid forcing re-renders of unrelated components.
- Debounce or throttle cart operations and localStorage writes if scaling to large datasets.
- Lazy-load images and use placeholders to improve perceived performance.
- Use Material-UI’s sx prop judiciously; prefer theme-based values for consistent performance.

## Troubleshooting Guide
Common issues and resolutions:
- Context not wrapped: Ensure CartProvider and AuthProvider wrap the application root so hooks like useCart and useAuth work.
- Missing theme: Verify Material-UI theme is applied globally to avoid inconsistent styling.
- Cart totals not updating: Confirm localStorage persistence and reducer updates are triggered after item changes.
- Authentication header missing: Check AuthContext token handling and axios defaults initialization.

**Section sources**
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [theme.js:1-72](file://client/src/theme.js#L1-L72)

## Conclusion
The component architecture emphasizes a clean separation between layout, reusable UI, and cross-cutting concerns managed by contexts. Pages orchestrate data and compose components, while contexts prevent prop drilling and centralize stateful logic. Material-UI and Framer Motion provide consistent styling and animations. This structure supports scalability, maintainability, and a good developer experience.