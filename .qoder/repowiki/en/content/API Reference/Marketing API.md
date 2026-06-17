# Marketing API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [routes/marketing.js](file://routes/marketing.js)
- [routes/analytics.js](file://routes/analytics.js)
- [routes/integrations.js](file://routes/integrations.js)
- [models/Campaign.js](file://models/Campaign.js)
- [models/Banner.js](file://models/Banner.js)
- [utils/emailService.js](file://utils/emailService.js)
- [utils/cloudinary.js](file://utils/cloudinary.js)
- [client/src/components/Marketing/BannerShowcase.js](file://client/src/components/Marketing/BannerShowcase.js)
- [client/src/pages/Admin/components/CampaignManagement.js](file://client/src/pages/Admin/components/CampaignManagement.js)
- [client/src/pages/Admin/components/BannerManagement.js](file://client/src/pages/Admin/components/BannerManagement.js)
- [client/src/pages/Admin/components/Analytics.js](file://client/src/pages/Admin/components/Analytics.js)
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
This document provides comprehensive API documentation for marketing automation endpoints. It covers campaign management, banner management, exit-intent detection, cart abandonment recovery, email marketing integration, performance tracking, and personalization workflows. The API exposes endpoints for campaign creation, targeting rules, performance analytics, A/B testing foundations, banner display logic, promotional content management, and marketing automation integrations.

## Project Structure
The marketing automation system is organized around Express routes grouped by domain:
- Marketing routes handle campaigns, coupons, exit offers, recommendations, points, and WhatsApp orders.
- Analytics routes expose performance metrics and reporting.
- Integrations routes support marketplace sync and feeds.
- Email utilities manage transactional and bulk email delivery.
- Cloudinary utility supports image upload and transformation.
- Client-side admin components demonstrate UI for campaign, banner, and analytics management.

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
end
subgraph "Routes"
R1["/api/marketing<br/>routes/marketing.js"]
R2["/api/analytics<br/>routes/analytics.js"]
R3["/api/integrations<br/>routes/integrations.js"]
end
subgraph "Models"
M1["Campaign<br/>models/Campaign.js"]
M2["Banner<br/>models/Banner.js"]
end
subgraph "Utilities"
U1["EmailService<br/>utils/emailService.js"]
U2["Cloudinary Upload<br/>utils/cloudinary.js"]
end
S --> R1
S --> R2
S --> R3
R1 --> M1
R1 --> M2
R1 --> U1
R1 --> U2
R2 --> M1
R2 --> M2
```

**Diagram sources**
- [server.js:61-72](file://server.js#L61-L72)
- [routes/marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [routes/analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [routes/integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [models/Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [models/Banner.js:1-45](file://models/Banner.js#L1-L45)
- [utils/emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)

**Section sources**
- [server.js:61-72](file://server.js#L61-L72)

## Core Components
- Marketing API: Exposes endpoints for active campaigns retrieval, coupon validation, cart reminder emails, exit offers, personalized recommendations, points management, and WhatsApp order creation.
- Analytics API: Provides overview statistics, sales trends, top products, category performance, and customer analysis.
- Integrations API: Supports marketplace synchronization and feed generation for price comparison and advertising platforms.
- Email Service: Manages transactional emails (welcome, order confirmation, shipping, password reset, cart abandonment, newsletters) and bulk email dispatch.
- Cloudinary Utility: Handles image uploads, transformations, and fallbacks for banners and promotional assets.
- Admin UI Components: Demonstrate campaign, banner, and analytics management interfaces.

**Section sources**
- [routes/marketing.js:8-391](file://routes/marketing.js#L8-L391)
- [routes/analytics.js:14-277](file://routes/analytics.js#L14-L277)
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)
- [utils/emailService.js:5-450](file://utils/emailService.js#L5-L450)
- [utils/cloudinary.js:1-122](file://utils/cloudinary.js#L1-L122)
- [client/src/pages/Admin/components/CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [client/src/pages/Admin/components/BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

## Architecture Overview
The marketing automation API follows a layered architecture:
- Entry points: Express routes under /api/marketing, /api/analytics, and /api/integrations.
- Business logic: Route handlers orchestrate model queries, email dispatch, and external integrations.
- Data models: Campaign and Banner schemas define structure and validity helpers.
- Utilities: EmailService encapsulates email templates and transport; Cloudinary handles media assets.
- Admin UI: React components demonstrate management surfaces for campaigns, banners, and analytics.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server"
participant Marketing as "Marketing Routes"
participant Email as "EmailService"
participant Model as "Models"
Client->>Server : "GET /api/marketing/campaigns"
Server->>Marketing : "Route handler"
Marketing->>Model : "Find active campaigns"
Model-->>Marketing : "Campaign documents"
Marketing-->>Server : "JSON response"
Server-->>Client : "Active campaigns"
Client->>Server : "POST /api/marketing/cart-reminder"
Server->>Marketing : "Route handler"
Marketing->>Email : "sendCartAbandonmentEmail(user, cartData)"
Email-->>Marketing : "Send result"
Marketing-->>Server : "Success response"
Server-->>Client : "Reminder sent"
```

**Diagram sources**
- [routes/marketing.js:9-26](file://routes/marketing.js#L9-L26)
- [routes/marketing.js:165-179](file://routes/marketing.js#L165-L179)
- [utils/emailService.js:264-293](file://utils/emailService.js#L264-L293)

## Detailed Component Analysis

### Campaign Management Endpoints
Endpoints enable retrieving active campaigns, validating coupons with complex targeting rules, and managing campaign lifecycle.

- GET /api/marketing/campaigns
  - Retrieves active campaigns within their date range, sorted by priority, and populates related product/category/brand conditions.
  - Response: Array of campaign documents with populated fields.

- POST /api/marketing/coupons/validate
  - Validates coupon code against active campaigns, usage limits, user groups, first-order constraints, and basket eligibility by products/categories/brands/min/max amounts.
  - Request body: code, cartTotal, items.
  - Response: { valid, discountAmount, type, description } or validation error messages.

- Campaign Model
  - Fields include name, description, type (percentage, fixed, buy_x_get_y, free_shipping, category_discount, brand_discount), value, conditions (minAmount, maxAmount, minQuantity, maxQuantity, products[], categories[], brands[], users[], userGroups[], firstOrder, cities[]), discountRules (buyQuantity, getQuantity, applyTo), dates, usage limits, priority, couponCode, autoApply, and isActive.
  - Helper: isValidNow checks activation, date range, and usage limit.

```mermaid
flowchart TD
Start(["Coupon Validation Entry"]) --> FindCampaign["Find active campaign by coupon code"]
FindCampaign --> Found{"Campaign found?"}
Found --> |No| ReturnInvalid["Return invalid coupon"]
Found --> |Yes| CheckLimits["Check usage limits and per-user usage"]
CheckLimits --> LimitsOK{"Within limits?"}
LimitsOK --> |No| ReturnLimitError["Return usage limit error"]
LimitsOK --> |Yes| CheckMinAmount["Check minimum amount"]
CheckMinAmount --> MinOK{"Meets min amount?"}
MinOK --> |No| ReturnMinError["Return min amount error"]
MinOK --> |Yes| FilterItems["Filter items by products/categories/brands"]
FilterItems --> Eligible{"Any eligible items?"}
Eligible --> |No| ReturnEligibilityError["Return eligibility error"]
Eligible --> |Yes| CheckUserGroup["Check user group and first order constraints"]
CheckUserGroup --> GroupOK{"Constraints satisfied?"}
GroupOK --> |No| ReturnGroupError["Return group/first order error"]
GroupOK --> CalcDiscount["Calculate discount by type"]
CalcDiscount --> ReturnValid["Return valid with discount details"]
```

**Diagram sources**
- [routes/marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [models/Campaign.js:3-49](file://models/Campaign.js#L3-L49)

**Section sources**
- [routes/marketing.js:9-26](file://routes/marketing.js#L9-L26)
- [routes/marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [models/Campaign.js:3-49](file://models/Campaign.js#L3-L49)

### Banner Management Endpoints
Endpoints support banner retrieval, targeting, and analytics tracking. Banner display logic considers position, page, audience targeting, and active date range.

- Banner Model
  - Fields include title, subtitle, image, mobileImage, link, buttonText, position (hero, sidebar, category, product, footer), page, order, isActive, startDate, endDate, targetAudience (userGroups, cities, ageRange, gender), and analytics (views, clicks, conversions).
  - Helper: isActiveNow checks activation and date range.

- Banner UI Showcase
  - Demo component renders promotional banners for presentation.

```mermaid
classDiagram
class Banner {
+string title
+string subtitle
+string image
+string mobileImage
+string link
+string buttonText
+string position
+string page
+number order
+boolean isActive
+date startDate
+date endDate
+object targetAudience
+object analytics
+boolean isActiveNow()
}
```

**Diagram sources**
- [models/Banner.js:3-43](file://models/Banner.js#L3-L43)

**Section sources**
- [models/Banner.js:3-43](file://models/Banner.js#L3-L43)
- [client/src/components/Marketing/BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)

### Exit-Intent Detection and Cart Abandonment Recovery
- POST /api/marketing/exit-offer
  - Generates a dynamic exit offer based on cart total with a time-bound discount code and minimum purchase threshold.
  - Request body: cartTotal, userInfo.
  - Response: Offer details including title, message, discountCode, discountPercentage, validUntil, and minAmount.

- POST /api/marketing/cart-reminder
  - Placeholder endpoint for sending cart abandonment reminders via email service.
  - Request body: cartItems.
  - Response: Success indicator and reminderSent flag.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server"
participant Marketing as "Marketing Routes"
participant Email as "EmailService"
Client->>Server : "POST /api/marketing/exit-offer"
Server->>Marketing : "Route handler"
Marketing->>Marketing : "Compute offer percentage by cart total"
Marketing-->>Server : "Offer object"
Server-->>Client : "Exit offer details"
Client->>Server : "POST /api/marketing/cart-reminder"
Server->>Marketing : "Route handler"
Marketing->>Email : "sendCartAbandonmentEmail(user, cartData)"
Email-->>Marketing : "Send result"
Marketing-->>Server : "Success response"
Server-->>Client : "Reminder sent"
```

**Diagram sources**
- [routes/marketing.js:182-208](file://routes/marketing.js#L182-L208)
- [routes/marketing.js:165-179](file://routes/marketing.js#L165-L179)
- [utils/emailService.js:264-293](file://utils/emailService.js#L264-L293)

**Section sources**
- [routes/marketing.js:182-208](file://routes/marketing.js#L182-L208)
- [routes/marketing.js:165-179](file://routes/marketing.js#L165-L179)
- [utils/emailService.js:264-293](file://utils/emailService.js#L264-L293)

### Personalization and Recommendations
- GET /api/marketing/recommendations
  - Returns personalized product recommendations for authenticated users based on past orders and preference analysis (categories, brands, tags).
  - Response: recommendations array and preferences summary.

- Points System
  - POST /api/marketing/points/earn: Earn points based on purchase value, review, or referral actions.
  - POST /api/marketing/points/redeem: Redeem points for discounts.

```mermaid
flowchart TD
Start(["Recommendations Entry"]) --> FetchOrders["Fetch user orders"]
FetchOrders --> AnalyzePrefs["Analyze category/brand/tag preferences"]
AnalyzePrefs --> TopCats["Select top categories"]
TopCats --> QueryProducts["Query products in top categories"]
QueryProducts --> SortProducts["Sort by popularity/rating"]
SortProducts --> ReturnRecs["Return recommendations and preferences"]
```

**Diagram sources**
- [routes/marketing.js:211-273](file://routes/marketing.js#L211-L273)

**Section sources**
- [routes/marketing.js:211-273](file://routes/marketing.js#L211-L273)
- [routes/marketing.js:276-340](file://routes/marketing.js#L276-L340)

### Email Marketing Integration
- EmailService capabilities:
  - Templates: welcome, orderConfirmed, orderShipped, passwordReset, cartAbandonment, newsletter.
  - Methods: sendWelcomeEmail, sendOrderConfirmationEmail, sendShippingEmail, sendPasswordResetEmail, sendCartAbandonmentEmail, sendBulkEmail, sendCampaignEmail, sendDealerCredentials, sendTestEmail.
  - Transport: Gmail/SMTP configuration and template variable replacement.

- Integration points:
  - Coupon validation triggers discount calculation and messaging.
  - Cart abandonment reminders leverage cartAbandonment template.
  - Campaign emails use newsletter template with campaign-specific content.

```mermaid
classDiagram
class EmailService {
+createTransporter()
+loadTemplate(templateName)
+getDefaultTemplate(templateName)
+replaceTemplateVariables(template, variables)
+sendWelcomeEmail(user)
+sendOrderConfirmationEmail(order, user)
+sendShippingEmail(order, user)
+sendPasswordResetEmail(user, resetToken)
+sendCartAbandonmentEmail(user, cartData)
+sendBulkEmail(recipients, subject, content, unsubscribeLink)
+sendCampaignEmail(user, campaign)
+sendDealerCredentials(dealer, tempPassword)
+sendTestEmail(to)
}
```

**Diagram sources**
- [utils/emailService.js:5-450](file://utils/emailService.js#L5-L450)

**Section sources**
- [utils/emailService.js:5-450](file://utils/emailService.js#L5-L450)
- [routes/marketing.js:29-162](file://routes/marketing.js#L29-L162)
- [routes/marketing.js:165-179](file://routes/marketing.js#L165-L179)

### Marketing Analytics Endpoints
- Overview statistics: total revenue, orders, customers, products, growth percentages, and average order value.
- Sales trends: daily revenue and order counts over a selected period.
- Top products: best-selling items by quantity and revenue.
- Category performance: revenue and units sold by category.
- Customer analysis: new vs returning customers, top spenders, and location distribution.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server"
participant Analytics as "Analytics Routes"
participant Model as "Models"
Client->>Server : "GET /api/analytics/overview?period=30"
Server->>Analytics : "Route handler"
Analytics->>Model : "Aggregate stats and growth"
Model-->>Analytics : "Aggregated data"
Analytics-->>Server : "Overview JSON"
Server-->>Client : "Statistics"
```

**Diagram sources**
- [routes/analytics.js:14-84](file://routes/analytics.js#L14-L84)

**Section sources**
- [routes/analytics.js:14-277](file://routes/analytics.js#L14-L277)

### A/B Testing Foundations
- Campaign model supports multiple discount types and conditions suitable for A/B tests:
  - Types: percentage, fixed, buy_x_get_y, free_shipping, category_discount, brand_discount.
  - Conditions: min/max amounts, quantities, product/category/brand targeting, user groups, first order, city targeting.
  - Priority and coupon code enable controlled rollout and experimentation.
- Recommendation engine demonstrates behavioral targeting via user purchase history.

**Section sources**
- [models/Campaign.js:6-39](file://models/Campaign.js#L6-L39)
- [routes/marketing.js:211-273](file://routes/marketing.js#L211-L273)

### Admin Management UI
- Campaign Management: Lists campaigns with name, discount, active status, and edit controls.
- Banner Management: Lists banners with title, active status, and edit controls.
- Analytics: Displays overview metrics in a grid layout.

**Section sources**
- [client/src/pages/Admin/components/CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [client/src/pages/Admin/components/BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

## Dependency Analysis
- Marketing routes depend on Campaign and Banner models for data access and validation helpers.
- EmailService is invoked by marketing endpoints for cart abandonment and campaign emails.
- Cloudinary utility supports image uploads for banners and promotional assets.
- Analytics routes rely on Order, Product, and User models for aggregations.

```mermaid
graph LR
Marketing["routes/marketing.js"] --> CampaignModel["models/Campaign.js"]
Marketing --> BannerModel["models/Banner.js"]
Marketing --> EmailService["utils/emailService.js"]
Marketing --> Cloudinary["utils/cloudinary.js"]
Analytics["routes/analytics.js"] --> OrderModel["models/Order.js"]
Analytics --> UserModel["models/User.js"]
Analytics --> ProductModel["models/Product.js"]
Integrations["routes/integrations.js"] --> ProductModel
Integrations --> OrderModel
```

**Diagram sources**
- [routes/marketing.js:1-6](file://routes/marketing.js#L1-L6)
- [routes/analytics.js:1-7](file://routes/analytics.js#L1-L7)
- [routes/integrations.js:1-6](file://routes/integrations.js#L1-L6)
- [models/Campaign.js:1-2](file://models/Campaign.js#L1-L2)
- [models/Banner.js:1-2](file://models/Banner.js#L1-L2)
- [utils/emailService.js:1-4](file://utils/emailService.js#L1-L4)
- [utils/cloudinary.js:1-4](file://utils/cloudinary.js#L1-L4)

**Section sources**
- [routes/marketing.js:1-6](file://routes/marketing.js#L1-L6)
- [routes/analytics.js:1-7](file://routes/analytics.js#L1-L7)
- [routes/integrations.js:1-6](file://routes/integrations.js#L1-L6)

## Performance Considerations
- Coupon validation performs multiple database queries and filtering; consider indexing product/category/brand references and user roles to optimize performance.
- Recommendations aggregation scans user order history; ensure proper indexing on order and item fields.
- Email sending uses rate limiting and batch processing; avoid excessive concurrent sends to prevent throttling.
- Analytics aggregations use MongoDB aggregation pipelines; ensure appropriate indexes on date and status fields for trend and performance queries.

## Troubleshooting Guide
- Coupon validation errors:
  - Invalid coupon code, usage limit reached, user group mismatch, first-order constraint violation, or ineligible items in cart.
  - Verify campaign isActive, dates, and conditions match the request payload.

- Email delivery failures:
  - Check transporter configuration (Gmail/SMTP), credentials, and template loading.
  - Review bulk email results for individual failures and adjust rate limiting.

- Banner visibility issues:
  - Confirm isActive flag and date range; verify position and page targeting align with the intended display context.

- Analytics discrepancies:
  - Validate date range parameters and status filters; ensure cancelled orders are excluded from revenue calculations.

**Section sources**
- [routes/marketing.js:43-130](file://routes/marketing.js#L43-L130)
- [utils/emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [models/Banner.js:38-43](file://models/Banner.js#L38-L43)
- [routes/analytics.js:30-60](file://routes/analytics.js#L30-L60)

## Conclusion
The Marketing API provides a robust foundation for campaign management, targeted promotions, exit-intent offers, cart abandonment recovery, personalization, and analytics. With structured models, modular utilities, and admin UI components, teams can build scalable marketing automation workflows while maintaining flexibility for A/B testing and performance optimization.

## Appendices

### Endpoint Reference Summary
- GET /api/marketing/campaigns
  - Purpose: Retrieve active, scheduled campaigns with populated targeting data.
  - Auth: Not specified in route; consider adding authentication middleware as needed.

- POST /api/marketing/coupons/validate
  - Purpose: Validate coupon code and compute discount with eligibility checks.
  - Auth: Requires authenticated user.

- POST /api/marketing/cart-reminder
  - Purpose: Trigger cart abandonment reminder email.
  - Auth: Requires authenticated user.

- POST /api/marketing/exit-offer
  - Purpose: Generate dynamic exit offer based on cart total.
  - Auth: Public endpoint.

- GET /api/marketing/recommendations
  - Purpose: Return personalized product recommendations.
  - Auth: Requires authenticated user.

- POST /api/marketing/points/earn
  - Purpose: Award points for purchases, reviews, or referrals.
  - Auth: Requires authenticated user.

- POST /api/marketing/points/redeem
  - Purpose: Redeem points for discounts.
  - Auth: Requires authenticated user.

- POST /api/marketing/whatsapp-order
  - Purpose: Simulate WhatsApp order intake and notification.
  - Auth: Public endpoint.

- GET /api/analytics/overview
  - Purpose: Overview statistics and growth metrics.
  - Auth: Requires admin middleware.

- GET /api/analytics/sales-trend
  - Purpose: Daily sales trend data.
  - Auth: Requires admin middleware.

- GET /api/analytics/top-products
  - Purpose: Best-selling products by quantity and revenue.
  - Auth: Requires admin middleware.

- GET /api/analytics/category-performance
  - Purpose: Revenue and units sold by category.
  - Auth: Requires admin middleware.

- GET /api/analytics/customer-analysis
  - Purpose: New vs returning customers, top spenders, and location distribution.
  - Auth: Requires admin middleware.

- Additional integrations endpoints:
  - Marketplace sync and feed generation endpoints are available under /api/integrations.

**Section sources**
- [routes/marketing.js:9-391](file://routes/marketing.js#L9-L391)
- [routes/analytics.js:14-277](file://routes/analytics.js#L14-L277)
- [routes/integrations.js:12-515](file://routes/integrations.js#L12-L515)