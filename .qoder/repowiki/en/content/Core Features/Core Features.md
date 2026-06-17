# Core Features

<cite>
**Referenced Files in This Document**
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [Order.js](file://models/Order.js)
- [auth.js](file://routes/auth.js)
- [products.js](file://routes/products.js)
- [orders.js](file://routes/orders.js)
- [auth.js](file://middleware/auth.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [CartContext.js](file://client/src/contexts/CartContext.js)
- [Login.js](file://client/src/pages/Auth/Login.js)
- [Register.js](file://client/src/pages/Auth/Register.js)
- [Checkout.js](file://client/src/pages/Checkout.js)
- [Dashboard.js](file://client/src/pages/Dashboard.js)
- [AdminDashboard.js](file://client/src/pages/Admin/components/AdminDashboard.js)
- [OrderManagement.js](file://client/src/pages/Admin/components/OrderManagement.js)
- [ProductManagement.js](file://client/src/pages/Admin/components/ProductManagement.js)
- [UserManagement.js](file://client/src/pages/Admin/components/UserManagement.js)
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
This document explains the core e-commerce features implemented in the project, focusing on user management, product catalog, shopping cart, checkout, and order lifecycle. It also covers user dashboard features, order tracking, and customer account management. The content is grounded in the actual backend models and routes, and the frontend contexts and pages that integrate with them.

## Project Structure
The system follows a layered architecture:
- Backend: Express.js routes backed by Mongoose models, protected by an authentication middleware.
- Frontend: React application using context providers for authentication and cart state, and pages for user-facing flows.
- Middleware: Shared authentication middleware validates tokens and enforces access control.

```mermaid
graph TB
subgraph "Frontend"
AC["AuthContext<br/>client/src/contexts/AuthContext.js"]
CC["CartContext<br/>client/src/contexts/CartContext.js"]
LP["Login Page<br/>client/src/pages/Auth/Login.js"]
RP["Register Page<br/>client/src/pages/Auth/Register.js"]
CP["Checkout Page<br/>client/src/pages/Checkout.js"]
UD["User Dashboard<br/>client/src/pages/Dashboard.js"]
AD["Admin Dashboard<br/>client/src/pages/Admin/components/AdminDashboard.js"]
end
subgraph "Backend"
MW["Auth Middleware<br/>middleware/auth.js"]
RA["Auth Routes<br/>routes/auth.js"]
RP_R["Products Routes<br/>routes/products.js"]
RO["Orders Routes<br/>routes/orders.js"]
MD_U["User Model<br/>models/User.js"]
MD_P["Product Model<br/>models/Product.js"]
MD_O["Order Model<br/>models/Order.js"]
end
AC --> RA
CC --> RO
LP --> AC
RP --> AC
CP --> CC
UD --> AC
AD --> MW
RA --> MD_U
RP_R --> MD_P
RO --> MD_O
MW --> MD_U
```

**Diagram sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)
- [Checkout.js:1-15](file://client/src/pages/Checkout.js#L1-L15)
- [Dashboard.js:1-27](file://client/src/pages/Dashboard.js#L1-L27)
- [AdminDashboard.js:1-190](file://client/src/pages/Admin/components/AdminDashboard.js#L1-L190)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

## Core Components
- User Management: Registration, login, profile updates, password changes, and address management with role-based permissions.
- Product Catalog: Product listing, filtering, search, variants, inventory, SEO metadata, and marketplace sync.
- Shopping Cart: Local persistence, totals calculation, coupon application, and abandoned cart notifications.
- Checkout and Orders: Order creation with stock checks, pricing rules (including dealer pricing), tax/shipping logic, order tracking, cancellation, and invoice generation.
- Dashboards: Customer and admin dashboards for insights and management.

**Section sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [Dashboard.js:1-27](file://client/src/pages/Dashboard.js#L1-L27)
- [AdminDashboard.js:1-190](file://client/src/pages/Admin/components/AdminDashboard.js#L1-L190)

## Architecture Overview
The backend exposes REST endpoints for user, product, and order operations. Authentication middleware secures routes and injects the current user into requests. Frontend contexts manage state and coordinate with backend APIs.

```mermaid
sequenceDiagram
participant U as "User"
participant FE as "Frontend Pages<br/>AuthContext/CartContext"
participant MW as "Auth Middleware"
participant AR as "Auth Routes"
participant PR as "Products Routes"
participant OR as "Orders Routes"
participant UM as "User Model"
participant PM as "Product Model"
participant OM as "Order Model"
U->>FE : "Open Login/Register"
FE->>AR : "POST /api/auth/register | /api/auth/login"
AR->>UM : "Find/Create user"
AR-->>FE : "Token + User"
FE->>MW : "Attach Authorization header"
U->>FE : "Browse Products"
FE->>PR : "GET /api/products"
PR->>PM : "Query products with filters"
PR-->>FE : "Products list"
U->>FE : "Add to Cart"
FE->>FE : "Local totals & coupons"
U->>FE : "Checkout"
FE->>OR : "POST /api/orders"
OR->>PM : "Validate stock & prices"
OR->>OM : "Create order"
OR->>PM : "Update stock/soldCount"
OR-->>FE : "Order created"
```

**Diagram sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

## Detailed Component Analysis

### User Management
- Registration: Validates uniqueness, persists hashed password, returns JWT token and user info.
- Login: Finds user by email, compares password, updates last login, returns token and user summary.
- Profile Management: Fetches profile, updates personal info and preferences, manages addresses (add/update/delete).
- Password Change: Requires current password verification before updating.
- Authentication Middleware: Extracts Bearer token, verifies signature, loads user without password, blocks inactive accounts.

```mermaid
sequenceDiagram
participant C as "Client"
participant AC as "AuthContext"
participant R as "Auth Routes"
participant M as "User Model"
C->>AC : "register(userData)"
AC->>R : "POST /api/auth/register"
R->>M : "findOne(email)"
R->>M : "create user (hashed pw)"
R-->>AC : "{token,user}"
AC->>C : "Persist token, set user"
```

**Diagram sources**
- [AuthContext.js:78-100](file://client/src/contexts/AuthContext.js#L78-L100)
- [auth.js:8-51](file://routes/auth.js#L8-L51)
- [User.js:52-60](file://models/User.js#L52-L60)

**Section sources**
- [auth.js:8-209](file://routes/auth.js#L8-L209)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)
- [User.js:1-62](file://models/User.js#L1-L62)

### Product Catalog System
- Listing and Filtering: Pagination, category/brand filters, price range, search via regex and text index, sorting, featured/bestseller/new arrivals/on-sale queries.
- Detail View: Populates category/brand, increments view count, enforces active status.
- Similar Products: Tag/category/brand-based suggestions.
- Advanced Search: Text search with MongoDB text score, optional filters (categories, brands, price range, rating, stock).
- Metadata and SEO: Virtual slug, text index on name/description/tags, SEO title/description/keywords, marketplace sync fields.

```mermaid
flowchart TD
Start(["Products Request"]) --> BuildQuery["Build Query<br/>Filters + Search"]
BuildQuery --> Populate["Populate category/brand"]
Populate --> SortLimit["Sort + Limit/Paginate"]
SortLimit --> Return["Return Products + Pagination Info"]
```

**Diagram sources**
- [products.js:8-66](file://routes/products.js#L8-L66)
- [Product.js:62-70](file://models/Product.js#L62-L70)

**Section sources**
- [products.js:1-275](file://routes/products.js#L1-L275)
- [Product.js:1-71](file://models/Product.js#L1-L71)

### Shopping Cart Functionality
- Local Persistence: Items stored in localStorage; loaded on app start and recalculated on changes.
- Totals Calculation: Subtotal, tax (18%), shipping rules (free above threshold), discount from coupons.
- Stock Validation: Prevents adding more than available stock; validates during add/update.
- Dealer Pricing: Uses special prices or discount rate when available.
- Coupon Application: Validates coupon via API and applies discount atomically.
- Abandoned Cart: Emits event after inactivity window for marketing automation.

```mermaid
flowchart TD
AddItem["Add to Cart"] --> CheckStock{"Available stock?"}
CheckStock --> |No| Error["Reject: Insufficient stock"]
CheckStock --> |Yes| PriceCalc["Compute price<br/>Dealer rules if applicable"]
PriceCalc --> UpdateCart["Update state + localStorage"]
UpdateCart --> Recalc["Recalculate totals"]
Recalc --> CouponApply["Apply coupon (optional)"]
CouponApply --> Ready["Ready for checkout"]
```

**Diagram sources**
- [CartContext.js:151-192](file://client/src/contexts/CartContext.js#L151-L192)
- [CartContext.js:134-149](file://client/src/contexts/CartContext.js#L134-L149)
- [CartContext.js:230-270](file://client/src/contexts/CartContext.js#L230-L270)

**Section sources**
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)

### Checkout Process and Order Lifecycle
- Order Creation: Validates items against stock, computes pricing (including dealer pricing), calculates tax/shipping, persists order, decrements stock, increments sold count, updates user spending, emits admin notification.
- Cancellation: Allowed only for pending orders; reverts stock and sold counts.
- Tracking: Timeline with status steps and delivery estimates.
- Invoice: Returns invoice-like structure for the order.
- Reorder: Checks availability and returns items eligible for reordering.

```mermaid
sequenceDiagram
participant C as "Client"
participant CC as "CartContext"
participant OR as "Orders Routes"
participant PM as "Product Model"
participant OM as "Order Model"
participant UM as "User Model"
C->>CC : "Place Order"
CC->>OR : "POST /api/orders"
OR->>PM : "Validate stock per item"
OR->>OM : "Create order with totals"
OR->>PM : "Decrement stock, increment soldCount"
OR->>UM : "Increment totalSpent"
OR-->>CC : "Order created"
```

**Diagram sources**
- [orders.js:57-165](file://routes/orders.js#L57-L165)
- [Order.js:66-74](file://models/Order.js#L66-L74)
- [Product.js:14-15](file://models/Product.js#L14-L15)

**Section sources**
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Product.js:1-71](file://models/Product.js#L1-L71)

### User Dashboard and Admin Panels
- Customer Dashboard: Placeholder layout for stats and future analytics.
- Admin Dashboard: Placeholder with charts and metrics; integrates with analytics endpoints.
- Order/Product/User Management: Placeholder tables for admin operations.

**Section sources**
- [Dashboard.js:1-27](file://client/src/pages/Dashboard.js#L1-L27)
- [AdminDashboard.js:1-190](file://client/src/pages/Admin/components/AdminDashboard.js#L1-L190)
- [OrderManagement.js:1-34](file://client/src/pages/Admin/components/OrderManagement.js#L1-L34)
- [ProductManagement.js:1-35](file://client/src/pages/Admin/components/ProductManagement.js#L1-L35)
- [UserManagement.js:1-35](file://client/src/pages/Admin/components/UserManagement.js#L1-L35)

## Dependency Analysis
- Routes depend on models and middleware:
  - Auth routes depend on User model and JWT.
  - Products routes depend on Product, Category, Brand models.
  - Orders routes depend on Order, Product, User models and auth middleware.
- Frontend contexts depend on routes:
  - AuthContext orchestrates auth flows and persists token.
  - CartContext orchestrates cart operations and totals.
- Middleware enforces authentication across protected routes.

```mermaid
graph LR
AC["AuthContext.js"] --> AR["routes/auth.js"]
CC["CartContext.js"] --> OR["routes/orders.js"]
AR --> UM["models/User.js"]
PR["routes/products.js"] --> PM["models/Product.js"]
OR --> OM["models/Order.js"]
MW["middleware/auth.js"] --> UM
OR --> PM
OR --> UM
```

**Diagram sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [CartContext.js:1-336](file://client/src/contexts/CartContext.js#L1-L336)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [products.js:1-275](file://routes/products.js#L1-L275)
- [orders.js:1-356](file://routes/orders.js#L1-L356)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)

## Performance Considerations
- Indexing: Product text search index improves advanced search performance.
- Population: Route handlers populate category/brand selectively; avoid unnecessary fields.
- Aggregation: Price range endpoint uses aggregation for efficient min/max retrieval.
- Middleware: JWT verification and user lookup occur once per protected route.
- Frontend: Local cart reduces server round trips; totals computed client-side with periodic recalculation.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication failures:
  - Missing or invalid Bearer token leads to 401 responses.
  - Inactive user blocked by middleware.
- Registration errors:
  - Duplicate email triggers a conflict response.
- Login errors:
  - Nonexistent user or incorrect password rejected.
- Cart issues:
  - Adding more than available stock prevented; adjust quantity.
  - Coupon validation errors surfaced from API response.
- Order creation:
  - Out-of-stock items cause rejection; verify product stock before checkout.
  - Cancellation only allowed for pending orders.
- Dashboard placeholders:
  - Admin/customer dashboards are demos; connect to real endpoints for live data.

**Section sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [auth.js:13-17](file://routes/auth.js#L13-L17)
- [auth.js:58-73](file://routes/auth.js#L58-L73)
- [CartContext.js:154-166](file://client/src/contexts/CartContext.js#L154-L166)
- [orders.js:69-81](file://routes/orders.js#L69-L81)
- [orders.js:181-184](file://routes/orders.js#L181-L184)

## Conclusion
The system implements a solid foundation for e-commerce operations: secure user management, a searchable and SEO-ready product catalog, a practical cart with pricing rules, and a robust order lifecycle with tracking and administrative controls. The frontend contexts provide a responsive user experience, while backend models and routes enforce business rules and data integrity.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices
- Business Rules Summary
  - Authentication: JWT-based, Bearer token required for protected routes.
  - Pricing: Base price or sale price; dealer pricing overrides with special prices or discount rate.
  - Tax: 18% applied to subtotal.
  - Shipping: Free above threshold; otherwise fixed fee.
  - Stock: Strict enforcement during order placement; cancellations restore stock.
  - SEO: Product slug derived from name; text index supports search.
  - Roles: customer, admin, dealer with differentiated pricing and access.

[No sources needed since this section provides general guidance]