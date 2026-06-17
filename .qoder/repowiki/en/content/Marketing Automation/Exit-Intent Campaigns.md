# Exit-Intent Campaigns

<cite>
**Referenced Files in This Document**
- [ExitIntentModal.js](file://client/src/components/Marketing/ExitIntentModal.js)
- [index.css](file://client/src/index.css)
- [marketing.js](file://routes/marketing.js)
- [Campaign.js](file://models/Campaign.js)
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
10. [Appendices](#appendices)

## Introduction
This document explains the exit-intent campaign system designed to capture user attention during page departure. It covers the detection mechanism, modal trigger logic, user behavior tracking, and the ExitIntentModal component’s overlay effects, animations, and responsive design. It also documents campaign configuration options, targeting criteria, timing controls, examples of exit-intent triggers, modal content customization, conversion optimization strategies, performance considerations for event listeners, UX best practices, and analytics integration for measuring campaign effectiveness.

## Project Structure
The exit-intent system spans frontend and backend components:
- Frontend: ExitIntentModal component and supporting styles/animations
- Backend: Campaign model and marketing routes for dynamic offers and campaign retrieval

```mermaid
graph TB
subgraph "Frontend"
EIM["ExitIntentModal.js"]
CSS["index.css<br/>Animations & Responsive"]
end
subgraph "Backend"
CAM["Campaign.js<br/>Model Schema"]
MR["routes/marketing.js<br/>GET /campaigns<br/>POST /exit-offer"]
end
EIM --> |"Triggers modal on exit intent"| EIM
EIM --> CSS
EIM --> |"HTTP requests"| MR
MR --> CAM
```

**Diagram sources**
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [index.css:123-183](file://client/src/index.css#L123-L183)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)

**Section sources**
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [index.css:123-183](file://client/src/index.css#L123-L183)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)

## Core Components
- ExitIntentModal: Placeholder component for the exit-intent modal UI. The current implementation renders a static element and requires extension with detection logic, overlay effects, animations, and content rendering.
- Campaign model: Defines campaign schema, targeting conditions, validity checks, and discount rules used by the backend.
- Marketing routes: Provide endpoints to fetch active campaigns and generate dynamic exit offers based on cart totals and user info.

Key responsibilities:
- Detect exit intent and trigger modal display
- Apply overlay and animations via CSS classes
- Respect campaign targeting and timing constraints
- Integrate with backend for dynamic offers and campaign data

**Section sources**
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [Campaign.js:3-49](file://models/Campaign.js#L3-L49)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)

## Architecture Overview
The exit-intent flow integrates frontend detection with backend campaign logic and dynamic offer generation.

```mermaid
sequenceDiagram
participant U as "User"
participant D as "Document"
participant F as "ExitIntentModal"
participant R as "routes/marketing.js"
participant M as "models/Campaign.js"
U->>D : Mouse leaves viewport
D-->>F : Trigger exit-intent handler
F->>R : GET /campaigns
R->>M : Query active campaigns
M-->>R : Campaign list
R-->>F : Active campaigns
F->>R : POST /exit-offer {cartTotal, userInfo}
R-->>F : Dynamic exit offer
F-->>U : Render modal with overlay and animation
```

**Diagram sources**
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [Campaign.js:42-49](file://models/Campaign.js#L42-L49)
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)

## Detailed Component Analysis

### ExitIntentModal Component
The ExitIntentModal component currently serves as a placeholder. To implement the full exit-intent system, integrate:
- Exit-intent detection: Track mouseleave events near the viewport boundary
- Overlay effect: Display a semi-transparent backdrop behind the modal
- Animation triggers: Apply fade-in or slide-in CSS animations
- Responsive design: Ensure modal adapts to mobile and desktop layouts
- Content rendering: Fetch and render campaign data and dynamic offers

Recommended implementation steps:
- Add event listener for mouseleave to detect exit intent
- Fetch active campaigns and generate dynamic exit offer
- Render modal with overlay and animated entrance
- Close modal on user action or timeout

Overlay and animation references:
- Overlay/backdrop: Use a dark semi-transparent background
- Animations: Utilize existing CSS keyframes for fade-in and slide-in transitions
- Responsive breakpoints: Leverage media queries for mobile/desktop layouts

**Section sources**
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [index.css:123-183](file://client/src/index.css#L123-L183)
- [index.css:303-337](file://client/src/index.css#L303-L337)

### Campaign Model and Targeting
The Campaign model defines:
- Basic attributes: name, description, type, value, coupon code, auto-apply flag
- Conditions: min/max amount, min/max quantity, product/category/brand targeting, user/group targeting, first order flag, city targeting
- Discount rules: buy-X-get-Y configurations
- Timing: start/end dates, usage limits, per-user usage limits
- Validation: method to check if a campaign is currently valid

These fields enable precise targeting and timing controls for exit-intent campaigns.

**Section sources**
- [Campaign.js:3-49](file://models/Campaign.js#L3-L49)

### Backend Routes for Campaigns and Offers
- GET /campaigns: Returns active campaigns within date range, sorted by priority, with populated conditions
- POST /exit-offer: Generates a dynamic exit offer based on cart total and validity window

These endpoints support the frontend modal by providing campaign data and personalized offers.

**Section sources**
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)

### Admin Campaign Management
The CampaignManagement component provides a table view of campaigns and actions for editing and adding new campaigns. While not directly part of the exit-intent logic, it supports campaign configuration and targeting.

**Section sources**
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)

## Dependency Analysis
The exit-intent system depends on:
- Frontend: ExitIntentModal component and CSS animations/responsive styles
- Backend: Campaign model and marketing routes for campaign data and dynamic offers

```mermaid
graph LR
EIM["ExitIntentModal.js"] --> CSS["index.css"]
EIM --> MR["routes/marketing.js"]
MR --> CAM["models/Campaign.js"]
CM["CampaignManagement.js"] --> MR
```

**Diagram sources**
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [index.css:123-183](file://client/src/index.css#L123-L183)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)

**Section sources**
- [ExitIntentModal.js:1-3](file://client/src/components/Marketing/ExitIntentModal.js#L1-L3)
- [index.css:123-183](file://client/src/index.css#L123-L183)
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [Campaign.js:1-51](file://models/Campaign.js#L1-L51)
- [CampaignManagement.js:1-35](file://client/src/pages/Admin/components/CampaignManagement.js#L1-L35)

## Performance Considerations
- Event listener optimization: Debounce or throttle mouseleave handlers to avoid excessive reflows and redundant computations
- Conditional rendering: Only mount the modal when exit-intent conditions are met and campaigns are available
- CSS animations: Prefer transform and opacity for GPU-accelerated animations; avoid layout-affecting properties
- Network requests: Cache active campaigns and dynamic offers; invalidate cache on campaign updates
- Memory management: Remove event listeners on unmount to prevent memory leaks

## Troubleshooting Guide
Common issues and resolutions:
- Modal does not appear: Verify exit-intent detection logic and ensure the component mounts on mouseleave events
- Overlay not visible: Confirm backdrop styles and z-index stacking context
- Animations not playing: Check CSS class application and keyframe definitions
- Campaigns not loading: Validate GET /campaigns endpoint and database query filters
- Dynamic offer errors: Inspect POST /exit-offer payload and backend validation logic

**Section sources**
- [marketing.js:8-26](file://routes/marketing.js#L8-L26)
- [marketing.js:181-208](file://routes/marketing.js#L181-L208)
- [index.css:123-183](file://client/src/index.css#L123-L183)

## Conclusion
The exit-intent campaign system combines frontend detection with backend campaign logic to deliver timely, targeted offers. By implementing robust detection, overlay effects, animations, and responsive design, and by leveraging precise targeting and timing controls, the system can significantly improve conversion rates while maintaining excellent user experience.

## Appendices

### Exit-Intent Detection Mechanism
- Trigger condition: Mouse leaving the browser viewport near the top or close to the page boundary
- Thresholds: Define sensitivity thresholds to minimize false positives
- Cooldown: Prevent repeated triggers within a short time window

### Modal Trigger Logic
- Fetch active campaigns and dynamic offers before rendering
- Apply overlay and animation classes upon successful data retrieval
- Provide clear dismissal options (button, click outside, escape key)

### User Behavior Tracking
- Track modal impressions, clicks, and conversions
- Attribute conversions to specific campaigns and offers
- Measure time-to-trigger and engagement metrics

### Campaign Configuration Options
- Type and value: Percentage, fixed amount, free shipping, buy-X-get-Y
- Conditions: Spend thresholds, quantity limits, product/category/brand targeting
- Timing: Start/end dates, usage limits, per-user limits
- Targeting: Users, user groups, first-time buyers, geographic regions

### Timing Controls
- Campaign validity: Check active status, date range, and usage limits
- Offer validity: Short-term expiration windows for urgency
- Frequency caps: Limit how often a user sees the same offer

### Examples of Exit-Intent Triggers
- Returning visitor with items in cart
- New user browsing premium products
- Abandoning checkout after entering payment details

### Modal Content Customization
- Personalized messaging based on cart total and product categories
- Dynamic discount codes with expiration reminders
- Upsell suggestions aligned with user preferences

### Conversion Optimization Strategies
- Use scarcity and urgency (time-sensitive offers)
- Offer complementary products or free shipping
- Minimize friction with one-click redemption
- Test different copy, visuals, and CTAs to optimize conversion