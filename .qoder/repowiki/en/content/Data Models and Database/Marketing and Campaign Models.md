# Marketing and Campaign Models

<cite>
**Referenced Files in This Document**
- [Campaign.js](file://models/Campaign.js)
- [Banner.js](file://models/Banner.js)
- [marketing.js](file://routes/marketing.js)
- [admin.js](file://routes/admin.js)
- [emailService.js](file://utils/emailService.js)
- [User.js](file://models/User.js)
- [Product.js](file://models/Product.js)
- [Order.js](file://models/Order.js)
- [server.js](file://server.js)
- [Home.js](file://client/src/pages/Home.js)
- [BannerManagement.js](file://client/src/pages/Admin/components/BannerManagement.js)
- [CampaignManagement.js](file://client/src/pages/Admin/components/CampaignManagement.js)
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
This document provides comprehensive data model documentation for Marketing and Campaign entities within an e-commerce platform. It covers the Campaign schema (including campaign types, targeting, scheduling, budget controls, and automation triggers), the Banner schema (content, placements, targeting, scheduling, and analytics), and the relationships among campaigns, banners, products, and user segments. It also explains validation rules, scheduling mechanisms, and integration patterns with email services and analytics platforms.

## Project Structure
The marketing and campaign functionality spans backend data models, API routes, email service utilities, and frontend admin components. The server exposes marketing endpoints under `/api/marketing` and admin endpoints under `/api/admin`. Email delivery is handled via a dedicated email service utility supporting multiple templates and providers.

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
R1["Routes: marketing.js"]
R2["Routes: admin.js"]
end
subgraph "Models"
M1["Campaign.js"]
M2["Banner.js"]
M3["User.js"]
M4["Product.js"]
M5["Order.js"]
end
subgraph "Utilities"
U1["emailService.js"]
end
subgraph "Client Admin"
C1["BannerManagement.js"]
C2["CampaignManagement.js"]
end
S --> R1
S --> R2
R1 --> M1
R1 --> M2
R1 --> M3
R1 --> M4
R1 --> M5
R2 --> M1
R2 --> M2
R1 --> U1
C1 --> S
C2 --> S
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [admin.js:300-391](file://routes/admin.js#L300-L391)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Product.js:1-71](file://models/Product.js#L1-L71)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [admin.js:300-391](file://routes/admin.js#L300-L391)

## Core Components
This section documents the two primary marketing data models and their associated APIs.

### Campaign Model
The Campaign model defines promotional offers with flexible discount types, product/category/brand targeting, user group filters, geographic targeting, scheduling, usage limits, and automation flags.

Key attributes and behaviors:
- Campaign types: percentage, fixed, buy_x_get_y, free_shipping, category_discount, brand_discount
- Conditions: min/max amount, min/max quantity, targeted products/categories/brands, users, user groups, first order flag, city-based targeting
- Discount rules: buy/get quantities and application scope (cheapest, most expensive, all)
- Scheduling: start/end dates, active flag, priority
- Budget and usage: global usage limit, per-user usage limit, used count
- Automation: coupon code, auto-apply flag
- Validation: validity method checks active status, date range, and usage limits

Validation and scheduling logic:
- isValidNow method ensures campaign is active, within date range, and under usage limits.

Integration points:
- Populated conditions for products, categories, and brands in marketing endpoints
- Coupon validation endpoint checks usage limits and conditions against cart items and user profile

**Section sources**
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)

### Banner Model
The Banner model represents promotional visuals and CTAs with placement targeting, scheduling, and analytics counters.

Key attributes and behaviors:
- Content: title, subtitle, image, optional mobile image, link, button text
- Placement: position enum (hero, sidebar, category, product, footer), page targeting, order
- Scheduling: start/end dates, active flag
- Targeting: user groups, cities, age range, gender
- Analytics: views, clicks, conversions
- Validation: isActiveNow method checks active status and date boundaries

Placement and targeting logic:
- Position enum restricts placement locations
- Target audience supports demographic and geographic targeting
- Analytics counters track engagement metrics

**Section sources**
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)

## Architecture Overview
The marketing system integrates data models, API endpoints, and email services to deliver dynamic promotions and collect analytics. Admin routes support creation and management of campaigns and banners. Frontend admin panels provide CRUD interfaces for marketing assets.

```mermaid
sequenceDiagram
participant Client as "Admin Client"
participant AdminRoute as "Admin Routes (admin.js)"
participant CampaignModel as "Campaign Model"
participant BannerModel as "Banner Model"
Client->>AdminRoute : POST /api/admin/campaigns
AdminRoute->>CampaignModel : Create campaign
CampaignModel-->>AdminRoute : Saved campaign
AdminRoute-->>Client : Campaign data
Client->>AdminRoute : POST /api/admin/banners
AdminRoute->>BannerModel : Create banner
BannerModel-->>AdminRoute : Saved banner
AdminRoute-->>Client : Banner data
```

**Diagram sources**
- [admin.js:306-334](file://routes/admin.js#L306-L334)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

**Section sources**
- [admin.js:300-391](file://routes/admin.js#L300-L391)
- [server.js:61-72](file://server.js#L61-L72)

## Detailed Component Analysis

### Campaign Schema Analysis
The Campaign schema encapsulates promotional logic with strong validation and population support for related entities.

```mermaid
classDiagram
class Campaign {
+string name
+string description
+enum type
+number value
+object conditions
+object discountRules
+date startDate
+date endDate
+number usageLimit
+number usageLimitPerUser
+number usedCount
+boolean isActive
+number priority
+string couponCode
+boolean autoApply
+date createdAt
+isValidNow() boolean
}
class Conditions {
+number minAmount
+number maxAmount
+number minQuantity
+number maxQuantity
+ObjectId[] products
+ObjectId[] categories
+ObjectId[] brands
+ObjectId[] users
+string[] userGroups
+boolean firstOrder
+string[] cities
}
class DiscountRules {
+number buyQuantity
+number getQuantity
+string applyTo
}
Campaign --> Conditions : "has"
Campaign --> DiscountRules : "has"
```

**Diagram sources**
- [Campaign.js:3-49](file://models/Campaign.js#L3-L49)

**Section sources**
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)

### Banner Schema Analysis
The Banner schema models promotional content with placement, targeting, and analytics.

```mermaid
classDiagram
class Banner {
+string title
+string subtitle
+string image
+string mobileImage
+string link
+string buttonText
+enum position
+string page
+number order
+boolean isActive
+date startDate
+date endDate
+object targetAudience
+object analytics
+date createdAt
+isActiveNow() boolean
}
class TargetAudience {
+string[] userGroups
+string[] cities
+object ageRange
+string gender
}
class Analytics {
+number views
+number clicks
+number conversions
}
Banner --> TargetAudience : "has"
Banner --> Analytics : "has"
```

**Diagram sources**
- [Banner.js:3-43](file://models/Banner.js#L3-L43)

**Section sources**
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

### Coupon Validation Workflow
The coupon validation endpoint performs eligibility checks and computes discount amounts.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Marketing as "Marketing Routes"
participant Campaign as "Campaign Model"
participant Order as "Order Model"
participant Product as "Product Model"
Client->>Marketing : POST /api/marketing/coupons/validate
Marketing->>Campaign : Find active campaign by coupon code
Campaign-->>Marketing : Campaign with populated conditions
Marketing->>Order : Count user's prior orders with coupon
Marketing->>Marketing : Validate usage limits and user group
Marketing->>Marketing : Filter items by products/categories/brands
Marketing->>Marketing : Compute eligible total and discount
Marketing-->>Client : {valid, discountAmount, type, description}
```

**Diagram sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [Campaign.js:12-29](file://models/Campaign.js#L12-L29)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [Product.js:1-71](file://models/Product.js#L1-L71)

**Section sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)

### Email Integration for Campaigns
The email service supports sending campaign emails with templating and variable substitution.

```mermaid
sequenceDiagram
participant Admin as "Admin"
participant EmailSvc as "EmailService"
participant Provider as "Email Provider"
Admin->>EmailSvc : sendCampaignEmail(user, campaign)
EmailSvc->>EmailSvc : Load newsletter template
EmailSvc->>EmailSvc : Replace template variables
EmailSvc->>Provider : Send email
Provider-->>EmailSvc : Delivery result
EmailSvc-->>Admin : Email sent confirmation
```

**Diagram sources**
- [emailService.js:345-385](file://utils/emailService.js#L345-L385)

**Section sources**
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)

### Frontend Integration and Admin Panels
Admin panels provide CRUD interfaces for managing campaigns and banners, while the home page showcases banners.

```mermaid
graph LR
AM["Admin Panel<br/>BannerManagement.js"] --> API["Admin Routes<br/>admin.js"]
AC["Admin Panel<br/>CampaignManagement.js"] --> API
API --> CM["Campaign Model<br/>Campaign.js"]
API --> BM["Banner Model<br/>Banner.js"]
HM["Home Page<br/>Home.js"] --> BM
```

**Diagram sources**
- [BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [admin.js:306-334](file://routes/admin.js#L306-L334)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [Home.js:55-114](file://client/src/pages/Home.js#L55-L114)

**Section sources**
- [BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [admin.js:300-391](file://routes/admin.js#L300-L391)
- [Home.js:55-114](file://client/src/pages/Home.js#L55-L114)

## Dependency Analysis
The marketing system exhibits clear separation of concerns with models, routes, utilities, and client components.

```mermaid
graph TB
M["marketing.js"] --> C["Campaign.js"]
M --> B["Banner.js"]
M --> U["User.js"]
M --> P["Product.js"]
M --> O["Order.js"]
M --> E["emailService.js"]
A["admin.js"] --> C
A --> B
H["Home.js"] --> B
EM["EmailService"] --> Provider["SMTP/Gmail Provider"]
```

**Diagram sources**
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [admin.js:300-391](file://routes/admin.js#L300-L391)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [Home.js:55-114](file://client/src/pages/Home.js#L55-L114)

**Section sources**
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [admin.js:300-391](file://routes/admin.js#L300-L391)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)

## Performance Considerations
- Indexing and queries: Campaign retrieval sorts by priority and populates related entities; ensure indexes on frequently queried fields (e.g., isActive, startDate, endDate).
- Aggregation efficiency: Coupon validation filters items and computes totals; consider precomputing eligible items to reduce runtime filtering.
- Email throughput: Bulk email sending includes rate limiting; tune delays and concurrency for provider quotas.
- Banner scheduling: isActiveNow checks avoid rendering inactive or expired banners; ensure proper timezone handling for scheduling.

## Troubleshooting Guide
Common issues and resolutions:
- Coupon validation failures:
  - Verify campaign is active and within date range.
  - Confirm usage limits (global and per-user) are not exceeded.
  - Ensure cart items match campaign conditions (products/categories/brands).
  - Check user group and first-order constraints.
- Banner visibility:
  - Confirm isActive flag and date range.
  - Verify placement position and page targeting.
- Email delivery:
  - Validate provider credentials and template availability.
  - Check rate limits and provider-specific constraints.

**Section sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [Banner.js:37-43](file://models/Banner.js#L37-L43)
- [emailService.js:11-33](file://utils/emailService.js#L11-L33)

## Conclusion
The marketing and campaign models provide a robust foundation for managing promotional campaigns and banners, with strong validation, scheduling, and integration capabilities. The system supports flexible targeting, usage controls, and automated workflows, while the admin interface and email service streamline operational tasks. Extending the models with additional analytics hooks and A/B testing frameworks would further enhance marketing automation capabilities.