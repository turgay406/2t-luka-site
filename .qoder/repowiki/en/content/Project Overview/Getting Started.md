# Getting Started

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [INSTALLATION.md](file://INSTALLATION.md)
- [package.json](file://package.json)
- [client/package.json](file://client/package.json)
- [config.example.js](file://config.example.js)
- [server.js](file://server.js)
- [server-standalone.js](file://server-standalone.js)
- [routes/auth.js](file://routes/auth.js)
- [routes/admin.js](file://routes/admin.js)
- [models/User.js](file://models/User.js)
- [models/Product.js](file://models/Product.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Installation Steps](#installation-steps)
4. [Environment Configuration](#environment-configuration)
5. [Starting the Application](#starting-the-application)
6. [Initial Access URLs](#initial-access-urls)
7. [Manual Admin Account Creation](#manual-admin-account-creation)
8. [Architecture Overview](#architecture-overview)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Verification Checklist](#verification-checklist)
11. [Conclusion](#conclusion)

## Introduction
This guide helps you set up and run the Ultimate E-commerce Platform locally. It covers prerequisites, installation, environment configuration, database setup, application startup, and initial access. It also explains how to create an admin account manually and provides troubleshooting tips for common issues.

## Prerequisites
Ensure your system meets the following requirements before installation:
- Node.js: v16 or higher
- MongoDB: v5 or higher
- Package manager: npm or yarn
- Git (recommended for cloning repositories)

These requirements are confirmed by the project documentation and scripts.

**Section sources**
- [README.md:88-91](file://README.md#L88-L91)
- [INSTALLATION.md:7-11](file://INSTALLATION.md#L7-L11)

## Installation Steps
Follow these steps to install the platform locally:

1. Clone the repository
   - Use your preferred Git client to clone the repository and navigate into the project folder.

2. Install backend dependencies
   - Run the installation command in the root directory of the project.

3. Install frontend dependencies
   - Navigate into the client directory and install dependencies for the React frontend.

4. Configure environment variables
   - Copy the example configuration file to create your environment configuration file and edit it with your values.

5. Start MongoDB
   - Launch your local MongoDB instance or configure a connection string for a hosted database.

6. Start the application
   - Choose one of the following options:
     - Development mode: runs both backend and frontend concurrently
     - Backend only: starts the Express server
     - Frontend only: starts the React development server

7. Access the application
   - Open the provided URLs in your browser to access the frontend, backend API, and admin panel.

**Section sources**
- [README.md:93-164](file://README.md#L93-L164)
- [INSTALLATION.md:20-61](file://INSTALLATION.md#L20-L61)
- [package.json:6-12](file://package.json#L6-L12)
- [client/package.json:37-40](file://client/package.json#L37-L40)

## Environment Configuration
Configure your environment variables to connect to MongoDB, enable authentication, and integrate third-party services.

- Copy the configuration template to create your environment configuration file.
- Fill in the required values for:
  - Server settings (port, environment, site URL)
  - Database connection (MongoDB URI and database name)
  - Authentication (JWT secret and expiration)
  - Email service (SMTP settings)
  - Payment gateways (Stripe keys)
  - Marketplaces (Trendyol, N11, Hepsiburada credentials)
  - Google services (Analytics, Search Console, Merchant Center)
  - Social platforms (Facebook/Meta)
  - SMS providers (Netgsm)
  - Shipping providers (Yurtiçi, MNG, UPS, Aras, Jetizz)
  - WhatsApp Business API
  - File storage (Cloudinary)
  - Optional services (Redis, Elasticsearch, SSL paths)

Notes:
- The backend server reads environment variables from the configuration file and connects to MongoDB using the configured URI.
- The frontend proxy is pre-configured to forward API requests to the backend server.

**Section sources**
- [INSTALLATION.md:37-43](file://INSTALLATION.md#L37-L43)
- [config.example.js:3-152](file://config.example.js#L3-L152)
- [server.js:24-27](file://server.js#L24-L27)
- [client/package.json:60](file://client/package.json#L60)

## Starting the Application
Choose the startup mode that fits your workflow:

- Development mode
  - Runs the backend and frontend concurrently using the development script.

- Backend only
  - Starts the Express server independently.

- Frontend only
  - Starts the React development server independently.

Additional startup options:
- Standalone server (no MongoDB required)
  - A standalone server is available for testing without a database, exposing demo endpoints and mock data.

**Section sources**
- [package.json:7-12](file://package.json#L7-L12)
- [server-standalone.js:379-391](file://server-standalone.js#L379-L391)

## Initial Access URLs
After starting the application, access the following endpoints:

- Frontend application
  - Default URL for the React app.

- Backend API
  - Base API endpoint with health check and endpoint listings.

- Admin Panel
  - Access the admin interface at the designated admin URL.

- Additional endpoints
  - Explore available API endpoints such as authentication, products, orders, users, admin, analytics, marketing, integrations, SEO, shipping, and payments.

**Section sources**
- [README.md:161-164](file://README.md#L161-L164)
- [server.js:30-49](file://server.js#L30-L49)
- [README.md:222-247](file://README.md#L222-L247)

## Manual Admin Account Creation
To create the first admin account, insert a user record directly into the MongoDB collection using the database shell. The user model enforces roles and password hashing, so ensure the inserted record matches the schema and includes a properly hashed password.

Steps:
1. Connect to your MongoDB instance and select the appropriate database.
2. Insert a user document with the admin role and verified status.
3. Verify the user was created successfully.

Security note:
- The user model applies password hashing automatically during save operations. When creating accounts manually, ensure the password field contains a bcrypt hash.

**Section sources**
- [README.md:202-220](file://README.md#L202-L220)
- [models/User.js:52-60](file://models/User.js#L52-L60)

## Architecture Overview
The platform consists of:
- Backend server built with Express.js
- MongoDB for data persistence
- React-based frontend
- Socket.IO for real-time features
- JWT-based authentication
- Modular routing and middleware

High-level flow:
- The backend initializes security middleware, connects to MongoDB, registers API routes, and starts a Socket.IO server.
- The frontend communicates with the backend via HTTP and Socket.IO connections.
- Admin endpoints require authenticated admin access.

```mermaid
graph TB
subgraph "Backend"
S["Express Server<br/>server.js"]
R_AUTH["Routes<br/>auth.js"]
R_ADMIN["Routes<br/>admin.js"]
MONGO["MongoDB"]
end
subgraph "Frontend"
UI["React App<br/>client/"]
end
UI --> |"HTTP API"| S
S --> |"Database"| MONGO
S --> |"Real-time"| UI
S --> R_AUTH
S --> R_ADMIN
```

**Diagram sources**
- [server.js:10-83](file://server.js#L10-L83)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)

**Section sources**
- [server.js:10-83](file://server.js#L10-L83)
- [routes/auth.js:1-210](file://routes/auth.js#L1-L210)
- [routes/admin.js:1-391](file://routes/admin.js#L1-L391)
- [models/User.js:1-62](file://models/User.js#L1-L62)
- [models/Product.js:1-71](file://models/Product.js#L1-L71)

## Troubleshooting Guide
Common issues and resolutions:

- MongoDB connection errors
  - Verify MongoDB is running and accessible.
  - Check the connection string in your environment configuration.

- Port conflicts
  - Identify which process is using the conflicting port and terminate it if appropriate.

- NPM package installation failures
  - Clear node_modules and lock files, refresh the npm cache, and reinstall dependencies.

- Permission errors
  - Adjust ownership of npm directories to your user account.

- CORS or proxy issues
  - Confirm the frontend proxy is configured to forward API requests to the backend port.

- Authentication problems
  - Ensure JWT secret is set and consistent across environments.
  - Verify user roles and verification status when logging in.

- Socket.IO connectivity
  - Confirm the Socket.IO server is initialized and listening on the expected port.

**Section sources**
- [INSTALLATION.md:339-373](file://INSTALLATION.md#L339-L373)
- [client/package.json:60](file://client/package.json#L60)
- [server.js:75-83](file://server.js#L75-L83)

## Verification Checklist
After completing installation and startup, verify the following:

- Backend health check
  - Access the health endpoint to confirm the server is running.

- Database connectivity
  - Confirm the backend can connect to MongoDB using the configured URI.

- API endpoints
  - Test key endpoints such as authentication, products, orders, and admin dashboard.

- Frontend availability
  - Load the React app and confirm it connects to the backend API.

- Admin access
  - Log in to the admin panel using the credentials you created.

- Real-time features
  - Test live support or notification features powered by Socket.IO.

**Section sources**
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:62-72](file://server.js#L62-L72)
- [README.md:222-247](file://README.md#L222-L247)

## Conclusion
You now have the Ultimate E-commerce Platform running locally. Use the provided URLs to explore the frontend and backend APIs, create an admin account, and begin configuring your environment. For production deployment, follow the dedicated deployment steps and security recommendations outlined in the project documentation.