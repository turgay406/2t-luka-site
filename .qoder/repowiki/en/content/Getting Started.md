# Getting Started

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [INSTALLATION.md](file://INSTALLATION.md)
- [package.json](file://package.json)
- [client/package.json](file://client/package.json)
- [config.example.js](file://config.example.js)
- [server.js](file://server.js)
- [routes/auth.js](file://routes/auth.js)
- [models/User.js](file://models/User.js)
- [server-standalone.js](file://server-standalone.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Installation Steps](#installation-steps)
4. [Environment Configuration](#environment-configuration)
5. [Database Setup](#database-setup)
6. [Initial Admin Account Creation](#initial-admin-account-creation)
7. [Verification Steps](#verification-steps)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Next Steps](#next-steps)

## Introduction
This guide helps you install and set up the e-commerce platform locally for development. It covers prerequisites, step-by-step installation for both backend and frontend, environment configuration, database setup, initial admin account creation, and verification steps to ensure everything works correctly.

## Prerequisites
Before installing the platform, ensure your system meets the following requirements:
- Node.js v16 or higher
- MongoDB v5.0 or higher
- Git (for cloning the repository)
- npm or yarn (recommended)

These requirements are essential for running both the backend API and the React frontend.

**Section sources**
- [README.md:88-91](file://README.md#L88-L91)
- [INSTALLATION.md:5-11](file://INSTALLATION.md#L5-L11)

## Installation Steps

### Step 1: Clone the Repository
Clone the repository to your local machine and navigate into the project folder.

```bash
git clone <repository-url>
cd 2t-site-luka
```

**Section sources**
- [README.md:93-97](file://README.md#L93-L97)
- [INSTALLATION.md:20-24](file://INSTALLATION.md#L20-L24)

### Step 2: Install Backend Dependencies
Navigate to the root directory and install backend dependencies.

```bash
npm install
```

This installs all server-side packages defined in the root package.json.

**Section sources**
- [README.md:99-102](file://README.md#L99-L102)
- [INSTALLATION.md:26-35](file://INSTALLATION.md#L26-L35)
- [package.json:14-40](file://package.json#L14-L40)

### Step 3: Install Frontend Dependencies
Navigate to the client directory and install frontend dependencies.

```bash
cd client
npm install
cd ..
```

This installs all React dependencies defined in the client package.json.

**Section sources**
- [README.md:104-109](file://README.md#L104-L109)
- [INSTALLATION.md:26-35](file://INSTALLATION.md#L26-L35)
- [client/package.json:5-35](file://client/package.json#L5-L35)

### Step 4: Start MongoDB
Ensure MongoDB is installed and running on your system. You can start it locally using:

```bash
mongod
```

If you prefer using MongoDB Atlas (cloud), follow the steps outlined in the installation guide.

**Section sources**
- [README.md:139-142](file://README.md#L139-L142)
- [INSTALLATION.md:45-51](file://INSTALLATION.md#L45-L51)

### Step 5: Run the Application
Choose one of the following options to run the application:

- Development mode (both backend and frontend):
  ```bash
  npm run dev
  ```

- Backend only:
  ```bash
  npm run server
  ```

- Frontend only:
  ```bash
  npm run client
  ```

The backend runs on port 5000, and the frontend runs on port 3000.

**Section sources**
- [README.md:144-159](file://README.md#L144-L159)
- [INSTALLATION.md:53-61](file://INSTALLATION.md#L53-L61)
- [package.json:6-12](file://package.json#L6-L12)
- [client/package.json:60](file://client/package.json#L60)

## Environment Configuration

### Create Environment Configuration
Copy the example configuration file to create your own configuration:

```bash
cp config.example.js config.js
```

Then edit config.js to set your actual values for all required services (database, JWT, email, payment gateways, etc.).

**Section sources**
- [INSTALLATION.md:37-43](file://INSTALLATION.md#L37-L43)
- [config.example.js:1-152](file://config.example.js#L1-L152)

### Environment Variables Reference
Below are the key environment variables you may configure. These are loaded from config.js and used by the backend:

- Server
  - NODE_ENV: development or production
  - PORT: server port (default 5000)
  - SITE_URL: frontend base URL
  - SITE_NAME: store name

- Database
  - MONGODB_URI: MongoDB connection string
  - DB_NAME: database name

- Authentication
  - JWT_SECRET: secret key for JWT tokens
  - JWT_EXPIRE: token expiration period

- Email
  - EMAIL_SERVICE: email provider (e.g., gmail)
  - EMAIL_USER: sender email
  - EMAIL_PASS: app password
  - SMTP_HOST: SMTP host
  - SMTP_PORT: SMTP port

- Payments
  - STRIPE_SECRET_KEY: Stripe secret key
  - STRIPE_WEBHOOK_SECRET: Stripe webhook secret
  - IYZICO_* keys: Iyzico integration credentials
  - PAYTR_* keys: PayTR integration credentials

- Marketplaces
  - TRENDYOL_* keys: Trendyol API credentials
  - N11_* keys: N11 API credentials
  - HEPSIBURADA_* keys: Hepsiburada credentials

- Google Services
  - GOOGLE_ANALYTICS_ID: GA measurement ID
  - GOOGLE_SEARCH_CONSOLE_SITE_URL: site URL for verification
  - GOOGLE_MERCHANT_CENTER_ID: merchant center ID
  - GOOGLE_SITE_VERIFICATION: site verification code

- Facebook/Meta
  - FACEBOOK_APP_ID: app ID
  - FACEBOOK_APP_SECRET: app secret
  - FACEBOOK_PAGE_ACCESS_TOKEN: page access token
  - FACEBOOK_DOMAIN_VERIFICATION: domain verification code

- SMS
  - SMS_PROVIDER: provider name (e.g., netgsm)
  - NETGSM_* keys: Netgsm credentials

- Cargo/Shipping
  - YURTICI_API_KEY: Yurtiçi Kargo API key
  - MNG_API_KEY: MNG Kargo API key
  - UPS_API_KEY: UPS API key
  - ARAS_API_KEY: Aras Kargo API key
  - JETIZZ_API_KEY: Jetizz API key

- WhatsApp Business API
  - WHATSAPP_TOKEN: business token
  - WHATSAPP_PHONE_NUMBER_ID: phone number ID
  - WHATSAPP_WEBHOOK_VERIFY_TOKEN: webhook verify token

- File Storage
  - CLOUDINARY_CLOUD_NAME: Cloudinary cloud name
  - CLOUDINARY_API_KEY: Cloudinary API key
  - CLOUDINARY_API_SECRET: Cloudinary API secret

- Redis
  - REDIS_URL: Redis connection URL

- Security
  - RATE_LIMIT_MAX: rate limit max requests
  - RATE_LIMIT_WINDOW_MS: rate limit window in milliseconds

- Elasticsearch
  - ELASTICSEARCH_URL: Elasticsearch URL

- SSL/HTTPS
  - SSL_CERT_PATH: SSL certificate path
  - SSL_KEY_PATH: SSL private key path

**Section sources**
- [config.example.js:3-152](file://config.example.js#L3-L152)

## Database Setup

### Local MongoDB
Start MongoDB locally and ensure it is running. The backend connects to the database using the MONGODB_URI environment variable.

```bash
mongod
```

If you prefer using MongoDB Atlas (cloud), follow the steps in the installation guide to create a cluster, configure network access, and obtain the connection string.

**Section sources**
- [README.md:139-142](file://README.md#L139-L142)
- [INSTALLATION.md:119-125](file://INSTALLATION.md#L119-L125)

### Using the Standalone Server (Optional)
If you want to run the backend without MongoDB, you can use the standalone server. It simulates API responses using in-memory data and does not require a database.

```bash
node server-standalone.js
```

This server provides demo endpoints and can be useful for frontend development or testing without a live database.

**Section sources**
- [server-standalone.js:1-391](file://server-standalone.js#L1-L391)

## Initial Admin Account Creation

### Manual Admin Creation (MongoDB Required)
If you are using the real backend with MongoDB, create an initial admin account manually in the database. Use the MongoDB shell to insert a user with the admin role.

```javascript
use ecommerce-platform

db.users.insertOne({
  email: "admin@example.com",
  password: "$2a$12$hashed_password_here", // bcrypt hashed password
  firstName: "Admin",
  lastName: "User",
  role: "admin",
  isActive: true,
  emailVerified: true,
  createdAt: new Date()
})
```

This ensures you have a valid admin account to access the admin panel.

**Section sources**
- [README.md:202-220](file://README.md#L202-L220)
- [models/User.js:10](file://models/User.js#L10)

## Verification Steps

After completing installation and configuration, verify that everything is working:

- Backend health check
  - Open your browser and go to: http://localhost:5000/health
  - You should receive a JSON response indicating the server is healthy.

- API endpoints
  - Visit: http://localhost:5000/
  - You should see a JSON response listing available API endpoints.

- Frontend
  - Open your browser and go to: http://localhost:3000
  - You should see the React application running.

- Admin panel
  - Go to: http://localhost:3000/admin
  - Use your admin credentials to log in.

- Standalone server (optional)
  - If using the standalone server, visit: http://localhost:5000/
  - You should see a message indicating the standalone mode and available endpoints.

**Section sources**
- [server.js:51-59](file://server.js#L51-L59)
- [server.js:29-49](file://server.js#L29-L49)
- [README.md:161-164](file://README.md#L161-L164)
- [server-standalone.js:108-143](file://server-standalone.js#L108-L143)

## Troubleshooting Guide

### MongoDB Connection Issues
- Verify MongoDB is running:
  - On Linux/macOS: sudo systemctl status mongod
  - On Windows: Ensure MongoDB service is started
- If MongoDB is not running, start it:
  - mongod

**Section sources**
- [INSTALLATION.md:341-348](file://INSTALLATION.md#L341-L348)

### Port Conflicts
- Check which process is using port 5000:
  - sudo netstat -tlnp | grep :5000
- Kill the conflicting process:
  - sudo kill -9 PID

**Section sources**
- [INSTALLATION.md:350-357](file://INSTALLATION.md#L350-L357)

### NPM Package Installation Issues
- Clear node_modules and reinstall:
  - rm -rf node_modules package-lock.json
  - npm cache clean --force
  - npm install

**Section sources**
- [INSTALLATION.md:359-365](file://INSTALLATION.md#L359-L365)

### Permission Issues
- Fix NPM permissions:
  - sudo chown -R $(whoami) ~/.npm
  - sudo chown -R $(whoami) /usr/local/lib/node_modules

**Section sources**
- [INSTALLATION.md:367-372](file://INSTALLATION.md#L367-L372)

### Debug Mode
- Enable debug logging:
  - DEBUG=* npm start
  - DEBUG=app:* npm start

**Section sources**
- [INSTALLATION.md:380-387](file://INSTALLATION.md#L380-L387)

## Next Steps
Once everything is installed and verified, you can:
- Explore the admin panel at http://localhost:3000/admin
- Review API endpoints documented in the README
- Customize environment variables in config.js for production
- Deploy the application using the production deployment guide

**Section sources**
- [README.md:222-247](file://README.md#L222-L247)
- [README.md:292-309](file://README.md#L292-L309)