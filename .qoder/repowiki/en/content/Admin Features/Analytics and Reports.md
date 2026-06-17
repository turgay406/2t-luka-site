# Analytics and Reports

<cite>
**Referenced Files in This Document**
- [routes/analytics.js](file://routes/analytics.js)
- [client/src/pages/Admin/components/Analytics.js](file://client/src/pages/Admin/components/Analytics.js)
- [client/src/pages/Admin/components/AdminDashboard.js](file://client/src/pages/Admin/components/AdminDashboard.js)
- [models/Order.js](file://models/Order.js)
- [models/Product.js](file://models/Product.js)
- [models/User.js](file://models/User.js)
- [models/Category.js](file://models/Category.js)
- [models/Brand.js](file://models/Brand.js)
- [utils/emailService.js](file://utils/emailService.js)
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
This document describes the analytics and reporting system for business intelligence and performance metrics. It explains how sales reports, revenue tracking, and conversion analytics are structured, how customer behavior and product performance are measured, and how dashboards and KPIs can be visualized. It also outlines customizable report generation, export possibilities, automated reporting schedules, and forecasting opportunities. The system is built around MongoDB aggregation pipelines for efficient analytics and Material UI with Recharts for visualization in the admin frontend.

## Project Structure
The analytics system spans backend API endpoints, data models, and an admin UI:
- Backend routes expose analytics endpoints for overview, sales trends, top products, category performance, and customer analysis.
- Frontend admin dashboards fetch and render analytics data.
- Data models define the entities used in analytics (orders, products, users, categories, brands).

```mermaid
graph TB
subgraph "Admin UI"
AD["AdminDashboard<br/>fetches /api/admin/analytics/sales"]
AN["Analytics Page<br/>shows demo cards"]
end
subgraph "Backend Routes"
RT["/routes/analytics.js<br/>GET /overview<br/>GET /sales-trend<br/>GET /top-products<br/>GET /category-performance<br/>GET /customer-analysis"]
end
subgraph "Data Models"
OR["Order model"]
PR["Product model"]
US["User model"]
CT["Category model"]
BR["Brand model"]
end
AD --> RT
AN --> RT
RT --> OR
RT --> PR
RT --> US
RT --> CT
RT --> BR
```

**Diagram sources**
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)

**Section sources**
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)

## Core Components
- Analytics API endpoints:
  - Overview: total revenue, orders, customers, products, growth rates, and average order value.
  - Sales trend: daily revenue and order counts over a selected period.
  - Top products: best-selling SKUs with revenue and units sold.
  - Category performance: revenue and units per category.
  - Customer analysis: new vs returning customers, top spenders, and location distribution.
- Admin UI:
  - AdminDashboard fetches sales trend data and renders charts.
  - Analytics page displays demo cards for KPIs.
- Data models:
  - Order, Product, User, Category, Brand provide the foundation for aggregations and joins.

**Section sources**
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)

## Architecture Overview
The analytics pipeline follows a request-response pattern:
- Admin UI requests analytics via HTTP GET endpoints.
- Backend routes compute aggregations using MongoDB pipelines.
- Responses are JSON payloads consumed by the UI for rendering charts and KPI cards.

```mermaid
sequenceDiagram
participant UI as "AdminDashboard"
participant API as "Analytics Routes"
participant DB as "MongoDB"
UI->>API : GET /api/admin/analytics/sales?period=30
API->>DB : Aggregate orders (daily grouping, filters)
DB-->>API : Aggregated series (date, revenue, orders)
API-->>UI : JSON array of daily stats
UI->>UI : Render LineChart/PieChart/BarChart
```

**Diagram sources**
- [client/src/pages/Admin/components/AdminDashboard.js:81-90](file://client/src/pages/Admin/components/AdminDashboard.js#L81-L90)
- [routes/analytics.js:86-110](file://routes/analytics.js#L86-L110)

**Section sources**
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [routes/analytics.js:86-110](file://routes/analytics.js#L86-L110)

## Detailed Component Analysis

### Overview Endpoint
Purpose:
- Compute high-level KPIs and growth metrics for a selected period.

Key computations:
- Total revenue (excluding cancelled orders).
- Total orders and customers within the period.
- Total active products.
- Revenue and order growth vs. the previous identical period window.
- Average order value.

```mermaid
flowchart TD
Start(["GET /api/admin/analytics/overview"]) --> Parse["Parse period query param"]
Parse --> Window["Compute start date (now - period)"]
Window --> Fetch["Run concurrent aggregations:<br/>- Total revenue<br/>- Total orders<br/>- New customers<br/>- Active products<br/>- Previous period totals"]
Fetch --> Calc["Compute growth percentages and AOV"]
Calc --> Respond["Return JSON with totals and growth"]
Respond --> End(["Done"])
```

**Diagram sources**
- [routes/analytics.js:14-84](file://routes/analytics.js#L14-L84)

**Section sources**
- [routes/analytics.js:14-84](file://routes/analytics.js#L14-L84)

### Sales Trend Endpoint
Purpose:
- Provide daily sales trend for revenue and order volume.

Processing logic:
- Filter orders by date range and non-cancelled status.
- Group by formatted date, sum revenue and count orders.
- Sort ascending by date.

```mermaid
flowchart TD
Start(["GET /api/admin/analytics/sales-trend"]) --> Parse["Parse period"]
Parse --> Range["Compute date range"]
Range --> Match["Match orders in range (non-cancelled)"]
Match --> Group["Group by date, sum revenue and count orders"]
Group --> Sort["Sort ascending by date"]
Sort --> Return["Return series"]
Return --> End(["Done"])
```

**Diagram sources**
- [routes/analytics.js:86-110](file://routes/analytics.js#L86-L110)

**Section sources**
- [routes/analytics.js:86-110](file://routes/analytics.js#L86-L110)

### Top Products Endpoint
Purpose:
- Rank products by units sold and revenue.

Processing logic:
- Unwind order items.
- Group by product ObjectId, sum quantities and derived revenue.
- Sort descending by quantity, limit results.
- Join with Product collection to enrich with product metadata.

```mermaid
flowchart TD
Start(["GET /api/admin/analytics/top-products"]) --> Limit["Parse limit"]
Limit --> Unwind["Unwind order.items"]
Unwind --> Group["Group by product._id<br/>sum quantity and revenue"]
Group --> Sort["Sort by quantity desc"]
Sort --> Take["Limit results"]
Take --> Lookup["Lookup product metadata"]
Lookup --> Return["Return enriched list"]
Return --> End(["Done"])
```

**Diagram sources**
- [routes/analytics.js:112-143](file://routes/analytics.js#L112-L143)

**Section sources**
- [routes/analytics.js:112-143](file://routes/analytics.js#L112-L143)

### Category Performance Endpoint
Purpose:
- Measure revenue and units per category.

Processing logic:
- Unwind order items.
- Lookup product by item product ID.
- Lookup category by product category.
- Group by category, sum quantities and revenue.
- Sort by revenue descending.

```mermaid
flowchart TD
Start(["GET /api/admin/analytics/category-performance"]) --> Unwind["Unwind order.items"]
Unwind --> LookupProd["Lookup product"]
LookupProd --> LookupCat["Lookup category"]
LookupCat --> Group["Group by category<br/>sum quantity and revenue"]
Group --> Sort["Sort by revenue desc"]
Sort --> Return["Return ranked categories"]
Return --> End(["Done"])
```

**Diagram sources**
- [routes/analytics.js:145-183](file://routes/analytics.js#L145-L183)

**Section sources**
- [routes/analytics.js:145-183](file://routes/analytics.js#L145-L183)

### Customer Analysis Endpoint
Purpose:
- Provide new vs returning customers, top spenders, and city-wise distribution.

Processing logic:
- New customers: users with at least one order in the recent window.
- Returning customers: distinct users with more than one order.
- Top customers: group by user, sum spent and order count, sort and limit.
- City distribution: group by shipping city, deduplicate users, count orders.

```mermaid
flowchart TD
Start(["GET /api/admin/analytics/customer-analysis"]) --> Parallel["Run queries in parallel:<br/>- New customers<br/>- Returning customers<br/>- Top customers<br/>- Customers by city"]
Parallel --> Merge["Merge results into single payload"]
Merge --> Return["Return analysis"]
Return --> End(["Done"])
```

**Diagram sources**
- [routes/analytics.js:185-279](file://routes/analytics.js#L185-L279)

**Section sources**
- [routes/analytics.js:185-279](file://routes/analytics.js#L185-L279)

### Admin Dashboard and Visualization
- Fetches sales trend data and renders charts using Recharts.
- Uses Material UI components for layout and KPI cards.
- Demonstrates integration points for future real-time updates.

```mermaid
sequenceDiagram
participant UI as "AdminDashboard"
participant API as "Analytics Routes"
participant Charts as "Recharts"
UI->>API : GET /api/admin/analytics/sales?period=30
API-->>UI : Daily series (revenue/orders)
UI->>Charts : Render LineChart/BarChart/PieChart
Charts-->>UI : Visualized KPIs
```

**Diagram sources**
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [client/src/pages/Admin/components/AdminDashboard.js:92-136](file://client/src/pages/Admin/components/AdminDashboard.js#L92-L136)

**Section sources**
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [client/src/pages/Admin/components/AdminDashboard.js:92-136](file://client/src/pages/Admin/components/AdminDashboard.js#L92-L136)

### Demo Analytics Page
- Shows placeholder KPI cards for visitors, cart additions, conversion rate, and top viewed product.
- Intended to be replaced with live data.

**Section sources**
- [client/src/pages/Admin/components/Analytics.js:1-25](file://client/src/pages/Admin/components/Analytics.js#L1-L25)

## Dependency Analysis
- Routes depend on models for aggregation:
  - Order model for sales and customer data.
  - Product model for product-level metrics.
  - User model for customer segmentation.
  - Category and Brand models for product hierarchy and performance.
- Admin UI depends on routes for data and Recharts for visualization.

```mermaid
graph LR
AD["AdminDashboard.js"] --> API["routes/analytics.js"]
API --> OM["models/Order.js"]
API --> PM["models/Product.js"]
API --> UM["models/User.js"]
API --> CM["models/Category.js"]
API --> BM["models/Brand.js"]
```

**Diagram sources**
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)

**Section sources**
- [client/src/pages/Admin/components/AdminDashboard.js:67-90](file://client/src/pages/Admin/components/AdminDashboard.js#L67-L90)
- [routes/analytics.js:14-279](file://routes/analytics.js#L14-L279)
- [models/Order.js:1-74](file://models/Order.js#L1-L74)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Category.js:1-24](file://models/Category.js#L1-L24)
- [models/Brand.js:1-29](file://models/Brand.js#L1-L29)

## Performance Considerations
- Aggregation efficiency:
  - Use indexed fields (e.g., createdAt) to speed up date-range filtering.
  - Prefer pipeline stages in the order: match → project/group → sort → limit to minimize memory usage.
- Concurrency:
  - Parallelize independent aggregations (e.g., overview metrics) to reduce latency.
- Data volume:
  - Limit result sets (e.g., top N products) and apply pagination for large datasets.
- Caching:
  - Cache frequently accessed overview KPIs for short intervals to reduce DB load.
- Network:
  - Batch chart requests and avoid excessive re-renders by debouncing chart updates.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Error responses:
  - Endpoints return structured errors when aggregation fails, aiding quick diagnosis.
- Common issues:
  - Missing or invalid query parameters (e.g., period) can cause unexpected ranges; validate inputs.
  - Empty result sets indicate no matching data for the selected period; adjust filters.
  - UI loading states help detect network or backend failures during data fetch.
- Logging:
  - Add logging around aggregation steps for debugging complex pipelines.

**Section sources**
- [routes/analytics.js:81-83](file://routes/analytics.js#L81-L83)
- [routes/analytics.js:107-109](file://routes/analytics.js#L107-L109)
- [routes/analytics.js:140-142](file://routes/analytics.js#L140-L142)
- [routes/analytics.js:180-182](file://routes/analytics.js#L180-L182)
- [routes/analytics.js:274-276](file://routes/analytics.js#L274-L276)

## Conclusion
The analytics and reporting system provides a solid foundation for business intelligence:
- Real-time KPIs and growth metrics.
- Sales trends, product performance, and customer insights.
- A flexible admin dashboard ready for visualization and expansion.
Future enhancements can include export capabilities, scheduled reports, and forecasting models built on historical trends.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Dashboard Widgets and KPI Tracking
- Example widgets:
  - Total Revenue, Total Orders, New Customers, Active Products.
  - Revenue Growth, Order Growth, Average Order Value.
  - Daily Sales Trend Chart (line/bar).
  - Top Products (table/chart).
  - Category Performance (pie/bar).
  - Customer Segmentation (new/returning, top spenders).
- Implementation pointers:
  - Use Recharts components in AdminDashboard to render the above.
  - Fetch data from analytics endpoints and normalize for chart consumption.

**Section sources**
- [client/src/pages/Admin/components/AdminDashboard.js:92-136](file://client/src/pages/Admin/components/AdminDashboard.js#L92-L136)
- [routes/analytics.js:14-84](file://routes/analytics.js#L14-L84)
- [routes/analytics.js:86-110](file://routes/analytics.js#L86-L110)
- [routes/analytics.js:112-143](file://routes/analytics.js#L112-L143)
- [routes/analytics.js:145-183](file://routes/analytics.js#L145-L183)
- [routes/analytics.js:185-279](file://routes/analytics.js#L185-L279)

### Export Functionality and Automated Reporting
- Export ideas:
  - CSV/XLSX export of sales trends, top products, and customer analysis.
  - PDF/KPI summary snapshots for executive dashboards.
- Automated reporting:
  - Schedule periodic report generation and delivery via email.
  - Use the email service to send aggregated reports to stakeholders.
- Forecasting:
  - Use historical sales trends to estimate future performance (e.g., moving averages, seasonal decomposition).

**Section sources**
- [utils/emailService.js:1-407](file://utils/emailService.js#L1-L407)