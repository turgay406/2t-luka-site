# Campaign Analytics and Performance

<cite>
**Referenced Files in This Document**
- [Campaign.js](file://models/Campaign.js)
- [marketing.js](file://routes/marketing.js)
- [analytics.js](file://routes/analytics.js)
- [admin.js](file://routes/admin.js)
- [emailService.js](file://utils/emailService.js)
- [Order.js](file://models/Order.js)
- [User.js](file://models/User.js)
- [Banner.js](file://models/Banner.js)
- [server.js](file://server.js)
- [CampaignManagement.js](file://client/src/pages/Admin/components/CampaignManagement.js)
- [Analytics.js](file://client/src/pages/Admin/components/Analytics.js)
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
This document explains how campaign analytics and performance tracking are implemented in the platform, focusing on measuring marketing effectiveness and return on investment (ROI). It covers analytics data collection mechanisms, conversion tracking, performance metrics calculation, the Campaign model’s analytics fields, event logging, and reporting capabilities. It also documents integration with email service analytics, click-through rates, and conversion funnels, and provides examples of campaign performance dashboards, A/B testing results, and attribution modeling. Privacy considerations, analytics API integration, and real-time performance monitoring guidelines are included, along with campaign optimization best practices and cross-channel attribution strategies.

## Project Structure
The analytics and campaign tracking system spans backend models, routes, and frontend admin components:
- Backend models define campaign, order, user, and banner schemas with built-in analytics counters.
- Backend routes expose endpoints for campaign validation, coupon usage, analytics reports, and admin dashboards.
- Frontend admin components present campaign management and analytics dashboards.

```mermaid
graph TB
subgraph "Backend"
S["Server Entrypoint<br/>server.js"]
R1["Marketing Routes<br/>routes/marketing.js"]
R2["Analytics Routes<br/>routes/analytics.js"]
R3["Admin Routes<br/>routes/admin.js"]
M1["Campaign Model<br/>models/Campaign.js"]
M2["Order Model<br/>models/Order.js"]
M3["User Model<br/>models/User.js"]
M4["Banner Model<br/>models/Banner.js"]
U1["Email Service<br/>utils/emailService.js"]
end
subgraph "Frontend Admin"
C1["Campaign Management<br/>client/.../CampaignManagement.js"]
C2["Analytics Dashboard<br/>client/.../Analytics.js"]
end
S --> R1
S --> R2
S --> R3
R1 --> M1
R1 --> M2
R1 --> M3
R2 --> M2
R2 --> M3
R3 --> M1
R3 --> M2
R3 --> M4
R1 --> U1
C1 --> R3
C2 --> R2
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Order.js:1-74](file://models/Order.js#L1-L74)
- [User.js:1-62](file://models/User.js#L1-L62)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

## Core Components
- Campaign model: Defines campaign types, conditions, limits, validity checks, and usage counters. It supports discount rules and coupon codes.
- Marketing routes: Expose campaign listing, coupon validation, cart reminder emails, exit-intent offers, personalized recommendations, points system, and WhatsApp order processing.
- Analytics routes: Provide overview statistics, sales trends, top products, category performance, and customer analysis.
- Admin routes: Offer dashboard summaries, sales analytics, product analytics, and management of campaigns and banners.
- Email service: Provides templated email delivery for campaigns, reminders, confirmations, and bulk newsletters.
- Frontend admin components: Present campaign management and analytics dashboards.

**Section sources**
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

## Architecture Overview
The system integrates frontend admin dashboards with backend APIs that query MongoDB collections and compute analytics via aggregation pipelines. Campaigns and banners include embedded analytics counters for views, clicks, and conversions. Email service integrates with marketing endpoints to send targeted campaign emails.

```mermaid
sequenceDiagram
participant Admin as "Admin UI<br/>Analytics.js"
participant API as "Analytics Routes<br/>routes/analytics.js"
participant DB as "MongoDB Collections"
participant Orders as "Order Aggregation"
Admin->>API : GET /api/analytics/overview
API->>DB : Aggregate orders, users, products
DB-->>API : Aggregated stats
API-->>Admin : JSON overview metrics
Admin->>API : GET /api/analytics/sales-trend?period=30
API->>Orders : Group by date, sum revenue/orders
Orders-->>API : Sales trend data
API-->>Admin : Daily sales series
```

**Diagram sources**
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [analytics.js:87-110](file://routes/analytics.js#L87-L110)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [analytics.js:14-183](file://routes/analytics.js#L14-L183)
- [Order.js:1-74](file://models/Order.js#L1-L74)

## Detailed Component Analysis

### Campaign Model Analytics Fields
The Campaign model includes fields for campaign lifecycle and usage tracking:
- Lifecycle: name, type, value, startDate, endDate, isActive, priority, couponCode, autoApply
- Conditions: min/max amount/quantity, product/category/brand targeting, user groups, firstOrder flag, city targeting
- Discount rules: buy/get quantities and allocation method
- Limits: usageLimit, usageLimitPerUser, usedCount
- Validation helper: isValidNow checks active dates and usage caps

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
```

**Diagram sources**
- [Campaign.js:3-49](file://models/Campaign.js#L3-L49)

**Section sources**
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)

### Coupon Validation and Conversion Tracking
Coupon validation endpoint evaluates campaign eligibility against cart contents and user constraints, then calculates discount amounts. Conversion tracking occurs implicitly through order creation and coupon application.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Marketing as "routes/marketing.js"
participant Campaign as "models/Campaign.js"
participant Order as "models/Order.js"
Client->>Marketing : POST /api/marketing/coupons/validate
Marketing->>Campaign : Find active campaign by couponCode
Campaign-->>Marketing : Campaign document
Marketing->>Marketing : Check usage limits and conditions
Marketing->>Order : Count user usage if per-user limit exists
Marketing-->>Client : {valid, discountAmount, type, description}
```

**Diagram sources**
- [marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [Campaign.js:3-49](file://models/Campaign.js#L3-L49)
- [Order.js:1-74](file://models/Order.js#L1-L74)

**Section sources**
- [marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [Campaign.js:3-49](file://models/Campaign.js#L3-L49)
- [Order.js:1-74](file://models/Order.js#L1-L74)

### Email Service Integration for Campaigns
The email service supports sending campaign emails with dynamic content and unsubscribe links. It loads templates, replaces variables, and sends HTML emails via configured transporters.

```mermaid
sequenceDiagram
participant Marketing as "routes/marketing.js"
participant Email as "utils/emailService.js"
participant User as "models/User.js"
Marketing->>Email : sendCampaignEmail(user, campaign)
Email->>Email : loadTemplate("newsletter")
Email->>Email : replaceTemplateVariables(...)
Email-->>Marketing : Transport result
```

**Diagram sources**
- [marketing.js:342-389](file://routes/marketing.js#L342-L389)
- [emailService.js:345-385](file://utils/emailService.js#L345-L385)
- [User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [marketing.js:342-389](file://routes/marketing.js#L342-L389)
- [emailService.js:345-385](file://utils/emailService.js#L345-L385)
- [User.js:1-62](file://models/User.js#L1-L62)

### Analytics Reporting Endpoints
Analytics routes compute:
- Overview: total revenue, orders, customers, products, growth percentages, AOV
- Sales trend: daily revenue/orders over a selected period
- Top products: units sold and revenue by product
- Category performance: revenue by category
- Customer analysis: new vs returning customers, top spenders, location distribution

```mermaid
flowchart TD
Start(["Analytics Request"]) --> Period["Parse period query"]
Period --> Build["Build date range"]
Build --> Aggregations["Run aggregations on orders/users/products"]
Aggregations --> Growth["Compute growth vs previous period"]
Growth --> Metrics["Assemble metrics and ratios"]
Metrics --> End(["Return JSON"])
```

**Diagram sources**
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [analytics.js:87-110](file://routes/analytics.js#L87-L110)
- [analytics.js:113-143](file://routes/analytics.js#L113-L143)
- [analytics.js:146-183](file://routes/analytics.js#L146-L183)
- [analytics.js:185-277](file://routes/analytics.js#L185-L277)

**Section sources**
- [analytics.js:14-277](file://routes/analytics.js#L14-L277)

### Admin Dashboard and Campaign Management
Admin routes provide:
- Dashboard summary: totals, monthly/weekly metrics, top products, recent orders
- Sales analytics: daily sales trend
- Product analytics: top selling products
- Campaign and banner management endpoints

```mermaid
sequenceDiagram
participant AdminUI as "Admin UI"
participant AdminRoutes as "routes/admin.js"
participant DB as "MongoDB"
AdminUI->>AdminRoutes : GET /api/admin/dashboard
AdminRoutes->>DB : Aggregate counts and top products
DB-->>AdminRoutes : Stats and top products
AdminRoutes-->>AdminUI : Dashboard payload
AdminUI->>AdminRoutes : GET /api/admin/analytics/sales?period=30
AdminRoutes->>DB : Group orders by date
DB-->>AdminRoutes : Sales series
AdminRoutes-->>AdminUI : Sales trend
```

**Diagram sources**
- [admin.js:19-73](file://routes/admin.js#L19-L73)
- [admin.js:336-360](file://routes/admin.js#L336-L360)
- [admin.js:362-389](file://routes/admin.js#L362-L389)

**Section sources**
- [admin.js:19-73](file://routes/admin.js#L19-L73)
- [admin.js:336-389](file://routes/admin.js#L336-L389)

### Banner Analytics and Click-Through Rates
The Banner model includes analytics counters for views, clicks, and conversions. These fields enable measuring engagement and conversion impact for promotional placements.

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
}
class Analytics {
+number views
+number clicks
+number conversions
}
Banner --> Analytics : "contains"
```

**Diagram sources**
- [Banner.js:3-35](file://models/Banner.js#L3-L35)

**Section sources**
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

### Conversion Funnel and Attribution Modeling
Current implementation tracks:
- Coupon usage and discount application during checkout
- Order creation and payment status transitions
- Email campaign delivery and potential click-through via links

Attribution modeling can be extended by:
- Recording campaign identifiers on orders (e.g., appliedCoupons)
- Capturing channel/source metadata during cart abandonment and reminders
- Tracking banner impressions and clicks with analytics fields

```mermaid
flowchart TD
Impression["Banner Impression"] --> Click["Click Through"]
Click --> Visit["Site Visit"]
Visit --> AddToCart["Add to Cart"]
AddToCart --> Coupon["Coupon Validation"]
Coupon --> Purchase["Purchase"]
Purchase --> Revenue["Revenue Recorded"]
subgraph "Attribution Touchpoints"
Impression
Click
Visit
AddToCart
Coupon
Purchase
end
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

## Dependency Analysis
The system exhibits clear separation of concerns:
- Routes depend on models for data access and on utilities for email delivery.
- Analytics routes rely on aggregation pipelines over orders and users.
- Admin routes depend on models and expose dashboard and report endpoints.
- Frontend admin components consume backend endpoints.

```mermaid
graph LR
Marketing["routes/marketing.js"] --> CampaignModel["models/Campaign.js"]
Marketing --> OrderModel["models/Order.js"]
Marketing --> UserModel["models/User.js"]
Marketing --> EmailService["utils/emailService.js"]
Analytics["routes/analytics.js"] --> OrderModel
Analytics --> UserModel
Admin["routes/admin.js"] --> CampaignModel
Admin --> OrderModel
Admin --> BannerModel["models/Banner.js"]
Server["server.js"] --> Marketing
Server --> Analytics
Server --> Admin
```

**Diagram sources**
- [marketing.js:1-6](file://routes/marketing.js#L1-L6)
- [analytics.js:1-7](file://routes/analytics.js#L1-L7)
- [admin.js:1-9](file://routes/admin.js#L1-L9)
- [server.js:62-72](file://server.js#L62-L72)

**Section sources**
- [marketing.js:1-6](file://routes/marketing.js#L1-L6)
- [analytics.js:1-7](file://routes/analytics.js#L1-L7)
- [admin.js:1-9](file://routes/admin.js#L1-L9)
- [server.js:62-72](file://server.js#L62-L72)

## Performance Considerations
- Use database indexes on frequently queried fields (e.g., order createdAt, user role, campaign couponCode).
- Optimize aggregation queries with appropriate match stages and projections.
- Consider caching high-frequency dashboard metrics.
- Monitor API response sizes and paginate heavy lists.
- Apply rate limiting and input validation to protect endpoints.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Coupon validation errors: Verify campaign isActive, dates, usage limits, and cart eligibility rules.
- Email delivery failures: Check SMTP configuration and template loading.
- Analytics endpoint timeouts: Confirm aggregation pipeline efficiency and database connectivity.
- Admin dashboard inconsistencies: Ensure proper middleware authentication and admin roles.

**Section sources**
- [marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [admin.js:15-17](file://routes/admin.js#L15-L17)

## Conclusion
The platform provides a solid foundation for campaign analytics and performance tracking through structured models, robust routes, and email integration. By leveraging coupon validation, order analytics, and banner analytics counters, teams can measure marketing effectiveness and ROI. Extending attribution modeling and real-time monitoring will further enhance decision-making and campaign optimization.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Campaign Performance Dashboard Examples
- Overview metrics: total revenue, orders, customers, products, growth percentages, average order value.
- Sales trend: daily revenue and order counts over configurable periods.
- Top products and category performance: revenue and units sold by category.
- Customer analysis: new vs returning customers, top spenders, and geographic distribution.

**Section sources**
- [analytics.js:14-183](file://routes/analytics.js#L14-L183)
- [admin.js:336-389](file://routes/admin.js#L336-L389)

### A/B Testing Results and Attribution Modeling
- A/B testing: Track separate campaigns with distinct coupon codes and compare conversion rates and revenue.
- Attribution: Record campaign identifiers on orders and capture channel/source metadata to build multi-touch attribution models.

[No sources needed since this section provides general guidance]

### Data Privacy Considerations
- Minimize personal data exposure in analytics payloads.
- Ensure compliance with privacy regulations when collecting and processing user data.
- Provide opt-out mechanisms (e.g., unsubscribe links in emails).

[No sources needed since this section provides general guidance]

### Analytics API Integration and Real-Time Monitoring
- Integrate frontend dashboards with backend analytics endpoints.
- Implement real-time monitoring using logs and health checks.
- Use rate limiting and input validation to maintain API stability.

**Section sources**
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:16-21](file://server.js#L16-L21)