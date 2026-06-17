# Marketing Automation

<cite>
**Referenced Files in This Document**
- [BannerShowcase.js](file://client/src/components/Marketing/BannerShowcase.js)
- [ExitIntentModal.js](file://client/src/components/Marketing/ExitIntentModal.js)
- [CartReminderModal.js](file://client/src/components/Marketing/CartReminderModal.js)
- [Banner.js](file://models/Banner.js)
- [Campaign.js](file://models/Campaign.js)
- [marketing.js](file://routes/marketing.js)
- [integrations.js](file://routes/integrations.js)
- [emailService.js](file://utils/emailService.js)
- [CampaignManagement.js](file://client/src/pages/Admin/components/CampaignManagement.js)
- [BannerManagement.js](file://client/src/pages/Admin/components/BannerManagement.js)
- [Analytics.js](file://client/src/pages/Admin/components/Analytics.js)
- [analytics.js](file://routes/analytics.js)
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
This document explains the marketing automation features for customer engagement and retention. It covers:
- Banner showcase functionality
- Exit-intent campaign implementation
- Cart abandonment recovery systems
- Campaign management, modal display logic, and user behavior tracking
- Integration with external marketing platforms and analytics systems
- Configuration options, targeting criteria, and performance metrics
- Examples of campaign setup, A/B testing capabilities, and conversion optimization strategies
- Personalization features and customer segmentation approaches

## Project Structure
The marketing automation spans frontend components, backend routes, domain models, and utilities:
- Frontend marketing components: Banner showcase, exit-intent modal, and cart reminder modal
- Backend marketing routes: campaign retrieval, coupon validation, exit offers, recommendations, points, and cart reminders
- Domain models: Campaign and Banner schemas with validity checks and targeting fields
- Integrations: Marketplace sync and feeds for external platforms
- Email service: templated emails for cart abandonment and campaigns
- Admin UI: campaign and banner management dashboards
- Analytics: overview, sales trends, top products, category performance, and customer analysis

```mermaid
graph TB
subgraph "Frontend"
BS["BannerShowcase.js"]
EIM["ExitIntentModal.js"]
CRM["CartReminderModal.js"]
CAMGM["CampaignManagement.js"]
BANM["BannerManagement.js"]
ANA["Analytics.js"]
end
subgraph "Backend"
MR["routes/marketing.js"]
IN["routes/integrations.js"]
AN["routes/analytics.js"]
end
subgraph "Domain Models"
CAM["models/Campaign.js"]
BNR["models/Banner.js"]
end
subgraph "Utilities"
EMAIL["utils/emailService.js"]
end
BS --> MR
EIM --> MR
CRM --> MR
CAMGM --> MR
BANM --> MR
ANA --> AN
MR --> CAM
MR --> BNR
MR --> EMAIL
IN --> CAM
IN --> BNR
AN --> CAM
```

**Diagram sources**
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

**Section sources**
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)

## Core Components
- Banner showcase: Renders promotional banners with color themes and descriptions.
- Exit-intent modal: Placeholder for exit-intent triggered modals.
- Cart reminder modal: Placeholder for cart abandonment reminders.
- Campaign model: Defines discount types, conditions, usage limits, and validity checks.
- Banner model: Defines targeting (audience, city, age, gender), scheduling, and analytics counters.
- Marketing routes: Expose endpoints for campaigns, coupons, exit offers, recommendations, points, and cart reminders.
- Email service: Provides templated emails for cart abandonment and campaigns.
- Admin dashboards: Campaign and banner management UIs.
- Analytics routes: Sales overview, sales trends, top products, category performance, and customer analysis.

**Section sources**
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [CartReminderModal.js:1-3](file://client/src/components/Marketing/CartReminderModal.js#L1-L3)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)
- [BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)

## Architecture Overview
The marketing automation system integrates frontend UI components with backend APIs, domain models, and external integrations. The flow below illustrates how campaigns, banners, and user actions connect to backend services and analytics.

```mermaid
sequenceDiagram
participant UI as "Client UI"
participant API as "Marketing Routes"
participant CAM as "Campaign Model"
participant BNR as "Banner Model"
participant EMAIL as "Email Service"
UI->>API : GET /marketing/campaigns
API->>CAM : Find active campaigns (date range, priority)
CAM-->>API : Campaign documents
API-->>UI : Campaign list
UI->>API : POST /marketing/cart-reminder
API->>EMAIL : sendCartAbandonmentEmail(user, cartData)
EMAIL-->>API : Send result
API-->>UI : { reminderSent }
UI->>API : POST /marketing/exit-offer
API-->>UI : Offer { discountCode, validUntil, minAmount }
UI->>API : GET /marketing/recommendations
API->>CAM : Aggregate user orders and preferences
API-->>UI : Recommendations + preferences
```

**Diagram sources**
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [marketing.js:210-273](file://routes/marketing.js#L210-L273)
- [Campaign.js:42-49](file://models/Campaign.js#L42-L49)
- [Banner.js:37-43](file://models/Banner.js#L37-L43)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)

## Detailed Component Analysis

### Banner Showcase
- Purpose: Display promotional banners with titles, descriptions, and background colors.
- Data: Uses a static demo array for demonstration; in production, fetch banners from backend.
- Styling: Material UI Paper and Typography for responsive layout.

```mermaid
flowchart TD
Start(["Render BannerShowcase"]) --> Fetch["Fetch active banners from backend"]
Fetch --> Map["Map banners to Paper + Typography"]
Map --> Render["Render colored banner cards"]
Render --> End(["Done"])
```

**Diagram sources**
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [Banner.js:37-43](file://models/Banner.js#L37-L43)

**Section sources**
- [BannerShowcase.js:1-17](file://client/src/components/Marketing/BannerShowcase.js#L1-L17)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

### Exit-Intent Campaign Implementation
- Purpose: Trigger exit-intent modals with dynamic offers based on cart totals.
- Logic: Computes discount percentage tiers and generates a temporary discount code with expiration and minimum purchase requirements.
- Future enhancements: Integrate mouseleave detection, session storage for eligibility, and backend offer persistence.

```mermaid
flowchart TD
Start(["User attempts to leave page"]) --> Detect["Detect exit intent"]
Detect --> Compute["Compute offer percentage by cart total"]
Compute --> Build["Build offer payload {discountCode, validUntil, minAmount}"]
Build --> Show["Display exit-intent modal"]
Show --> End(["Done"])
```

**Diagram sources**
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)

**Section sources**
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)

### Cart Abandonment Recovery System
- Purpose: Recover carts via email reminders and optional frontend modal.
- Backend endpoint: Accepts cart items and triggers email sending via the email service.
- Email template: Uses a dedicated cart abandonment template with cart link and summary.

```mermaid
sequenceDiagram
participant UI as "Client UI"
participant API as "Marketing Routes"
participant EMAIL as "Email Service"
UI->>API : POST /marketing/cart-reminder { cartItems }
API->>EMAIL : sendCartAbandonmentEmail(user, cartData)
EMAIL-->>API : Delivery result
API-->>UI : { reminderSent : true }
```

**Diagram sources**
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)

**Section sources**
- [marketing.js:164-179](file://routes/marketing.js#L164-L179)
- [emailService.js:264-293](file://utils/emailService.js#L264-L293)

### Campaign Management
- Purpose: Define and manage discount campaigns with flexible targeting and conditions.
- Schema highlights:
  - Types: percentage, fixed, buy_x_get_y, free_shipping, category_discount, brand_discount
  - Conditions: min/max amount/quantity, product/category/brand filters, user groups, first order, city targeting
  - Discount rules: buy/get quantities and application scope
  - Validation: active dates, usage limits, per-user limits
  - Auto-apply and coupon code support

```mermaid
classDiagram
class Campaign {
+string name
+string description
+string type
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
+isValidNow() boolean
}
```

**Diagram sources**
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)

**Section sources**
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)

### Banner Management and Targeting
- Purpose: Manage banners with scheduling, positions, pages, and audience targeting.
- Schema highlights:
  - Position: hero, sidebar, category, product, footer
  - Target audience: user groups, cities, age range, gender
  - Analytics: views, clicks, conversions
  - ActiveNow check for scheduling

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
+isActiveNow() boolean
}
```

**Diagram sources**
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

**Section sources**
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [BannerManagement.js:1-33](file://client/src/pages/Admin/components/BannerManagement.js#L1-L33)

### Personalization and Recommendations
- Purpose: Provide personalized product recommendations based on user purchase history.
- Logic: Aggregates past orders, computes category/brand/tag preferences, and retrieves top-performing products in preferred categories.

```mermaid
flowchart TD
Start(["GET /marketing/recommendations"]) --> Load["Load user orders"]
Load --> Analyze["Analyze category/brand/tag preferences"]
Analyze --> TopCats["Select top categories"]
TopCats --> Query["Find products in top categories"]
Query --> Sort["Sort by sales and rating"]
Sort --> Return["Return recommendations + preferences"]
Return --> End(["Done"])
```

**Diagram sources**
- [marketing.js:210-273](file://routes/marketing.js#L210-L273)

**Section sources**
- [marketing.js:210-273](file://routes/marketing.js#L210-L273)

### Coupon Validation and Discount Calculation
- Purpose: Validate coupon codes and compute applicable discounts based on cart contents and campaign conditions.
- Validation steps: Active dates, usage limits, per-user usage, min/max amounts, product/category/brand eligibility, user group, first order, and discount type.

```mermaid
flowchart TD
Start(["POST /marketing/coupons/validate"]) --> Find["Find active campaign by code"]
Find --> Limits["Check global and per-user usage limits"]
Limits --> Conditions["Validate min/max amounts and filters"]
Conditions --> Eligible["Filter items matching conditions"]
Eligible --> Calc["Compute discount by type"]
Calc --> Return["Return { valid, discountAmount, type }"]
Return --> End(["Done"])
```

**Diagram sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)

**Section sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)

### Integration with External Marketing Platforms
- Marketplace sync: Sync products to Trendyol, N11, and Hepsiburada with marketplace-specific formats and update last sync timestamps.
- Price comparison XML: Generate XML feeds for Cimri, Akakçe, and Epey.
- Google Merchant Center and Facebook Catalog feeds: RSS/XML feeds for product catalogs.
- Marketplace orders sync: Simulated order ingestion from marketplaces.
- Stock sync: Update stock levels across marketplaces.

```mermaid
graph TB
SYNC["routes/integrations.js"] --> T1["Trendyol sync"]
SYNC --> N1["N11 sync"]
SYNC --> H1["Hepsiburada sync"]
SYNC --> PC["Price comparison XML"]
SYNC --> GM["Google Merchant feed"]
SYNC --> FB["Facebook Catalog feed"]
SYNC --> ORD["Marketplace orders sync"]
SYNC --> STOCK["Stock sync"]
```

**Diagram sources**
- [integrations.js:12-515](file://routes/integrations.js#L12-L515)

**Section sources**
- [integrations.js:12-515](file://routes/integrations.js#L12-L515)

### Analytics and Performance Metrics
- Overview: Revenue, orders, customers, products, growth percentages, and average order value.
- Sales trends: Daily revenue and order counts over a selected period.
- Top products: Best-selling products by quantity and revenue.
- Category performance: Revenue and units sold by category.
- Customer analysis: New vs returning customers, top spenders, and customer distribution by city.

```mermaid
graph TB
ANA["routes/analytics.js"] --> OVER["Overview stats"]
ANA --> TRENDS["Sales trends"]
ANA --> TOP["Top products"]
ANA --> CAT["Category performance"]
ANA --> CUST["Customer analysis"]
```

**Diagram sources**
- [analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

**Section sources**
- [analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

## Dependency Analysis
- Frontend components depend on backend marketing routes for data and actions.
- Marketing routes depend on domain models for validation and population of related entities.
- Email service depends on environment configuration for transport and templates.
- Integrations route depends on product and order models and marketplace configurations.
- Analytics route aggregates data from orders, products, and users.

```mermaid
graph LR
UI["Frontend Components"] --> MR["routes/marketing.js"]
MR --> CAM["models/Campaign.js"]
MR --> BNR["models/Banner.js"]
MR --> EMAIL["utils/emailService.js"]
IN["routes/integrations.js"] --> CAM
IN --> BNR
AN["routes/analytics.js"] --> CAM
AN --> BNR
```

**Diagram sources**
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)

**Section sources**
- [marketing.js:1-391](file://routes/marketing.js#L1-L391)
- [integrations.js:1-515](file://routes/integrations.js#L1-L515)
- [analytics.js:1-279](file://routes/analytics.js#L1-L279)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)
- [emailService.js:1-450](file://utils/emailService.js#L1-L450)

## Performance Considerations
- Campaign retrieval: Populate related entities (products, categories, brands) and sort by priority to optimize frontend rendering.
- Coupon validation: Early exits on limits and condition mismatches reduce unnecessary computation.
- Recommendations: Limit top categories and product queries to reduce aggregation cost.
- Email delivery: Batch sends with rate limiting improve reliability and avoid throttling.
- Marketplaces: Use bulk operations and pagination to handle large product catalogs efficiently.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Coupon validation errors: Verify campaign dates, usage limits, per-user usage, and item eligibility filters.
- Email delivery failures: Check transport configuration (service or SMTP), credentials, and template availability.
- Marketplace sync errors: Confirm marketplace credentials, product existence, and API response handling.
- Analytics timeouts: Reduce aggregation window or add indexes on frequently queried fields.

**Section sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [emailService.js:11-33](file://utils/emailService.js#L11-L33)
- [integrations.js:13-90](file://routes/integrations.js#L13-L90)
- [analytics.js:14-84](file://routes/analytics.js#L14-L84)

## Conclusion
The marketing automation system provides a foundation for engaging customers through banners, exit-intent campaigns, and cart abandonment recovery. It supports robust campaign management, personalization, and integration with external platforms. Extending the frontend modals, adding behavioral tracking, and implementing A/B testing will further enhance conversion optimization and retention.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Configuration Options and Targeting Criteria
- Campaign
  - Type: percentage, fixed, buy_x_get_y, free_shipping, category_discount, brand_discount
  - Conditions: min/max amount/quantity, product/category/brand filters, user groups, first order, cities
  - Discount rules: buy/get quantities and application scope
  - Limits: global usage, per-user usage, used count
  - Priority and coupon code
- Banner
  - Position: hero, sidebar, category, product, footer
  - Page targeting
  - Audience: user groups, cities, age range, gender
  - Analytics counters: views, clicks, conversions
  - Scheduling: start/end dates

**Section sources**
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

### Example Campaign Setup
- Create a percentage discount campaign with min purchase threshold and category filters.
- Set coupon code and auto-apply flag for streamlined checkout.
- Schedule banner promotions aligned with campaign periods and target specific cities or user groups.

**Section sources**
- [marketing.js:28-162](file://routes/marketing.js#L28-L162)
- [Banner.js:1-45](file://models/Banner.js#L1-L45)

### A/B Testing and Conversion Optimization
- Test exit-intent offer percentages and modal copy variations.
- Compare recommendation algorithms by segmenting by category preferences.
- Monitor coupon redemption rates and cart abandonment recovery via analytics.

**Section sources**
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [marketing.js:210-273](file://routes/marketing.js#L210-L273)
- [analytics.js:14-279](file://routes/analytics.js#L14-L279)

### Personalization and Segmentation
- Segment users by purchase history (categories, brands, tags).
- Deliver targeted campaigns and banners to specific cities and demographics.
- Use points system to incentivize repeat purchases and referrals.

**Section sources**
- [marketing.js:210-340](file://routes/marketing.js#L210-L340)
- [Banner.js:20-28](file://models/Banner.js#L20-L28)