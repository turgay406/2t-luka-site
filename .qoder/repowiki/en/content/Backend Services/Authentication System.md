# Authentication System

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [auth.js](file://middleware/auth.js)
- [adminAuth.js](file://middleware/adminAuth.js)
- [auth.js](file://routes/auth.js)
- [users.js](file://routes/users.js)
- [admin.js](file://routes/admin.js)
- [User.js](file://models/User.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [Login.js](file://client/src/pages/Auth/Login.js)
- [Register.js](file://client/src/pages/Auth/Register.js)
- [package.json](file://package.json)
- [config.example.js](file://config.example.js)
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
This document provides comprehensive documentation for the JWT-based authentication system in the e-commerce platform. It covers authentication middleware, token verification, role-based access control, password hashing with bcrypt, session management, and complete API documentation for login, registration, logout, and profile endpoints. It also details token refresh mechanisms, security best practices, and common authentication patterns with examples of protected route implementation and error handling strategies.

## Project Structure
The authentication system spans backend middleware, routes, models, and frontend context management:

```mermaid
graph TB
subgraph "Server"
S["server.js"]
RAuth["routes/auth.js"]
RUsers["routes/users.js"]
RAdmin["routes/admin.js"]
end
subgraph "Middleware"
MAuth["middleware/auth.js"]
MAdmin["middleware/adminAuth.js"]
end
subgraph "Models"
U["models/User.js"]
end
subgraph "Client"
Ctx["client/src/contexts/AuthContext.js"]
Login["client/src/pages/Auth/Login.js"]
Register["client/src/pages/Auth/Register.js"]
end
S --> RAuth
S --> RUsers
S --> RAdmin
RAuth --> MAuth
RUsers --> MAuth
RAdmin --> MAuth
RAdmin --> MAdmin
MAuth --> U
MAdmin --> U
Ctx --> RAuth
Login --> Ctx
Register --> Ctx
```

**Diagram sources**
- [server.js:1-91](file://server.js#L1-L91)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [admin.js:1-391](file://routes/admin.js#L1-L391)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

## Core Components
- JWT Authentication Middleware: Validates Authorization header tokens and attaches user to request.
- Admin Authorization Middleware: Ensures only users with role 'admin' can access admin routes.
- User Model: Implements bcrypt password hashing and comparison, and includes user roles and preferences.
- Authentication Routes: Registration, login, profile management, password change, and address management.
- Client Authentication Context: Manages token persistence, axios defaults, and user state.

**Section sources**
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

## Architecture Overview
The authentication architecture follows a layered approach:
- Frontend uses AuthContext to manage authentication state and axios defaults.
- Backend routes apply middleware to enforce authentication and authorization.
- JWT tokens are stored in localStorage and sent via Authorization header.
- Passwords are hashed using bcrypt with a cost factor of 12.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant AuthRoute as "Auth Routes"
participant AuthMW as "Auth Middleware"
participant UserModel as "User Model"
participant JWT as "JWT Service"
Client->>AuthRoute : POST /api/auth/login
AuthRoute->>AuthRoute : Validate credentials
AuthRoute->>UserModel : comparePassword()
UserModel-->>AuthRoute : Match result
AuthRoute->>JWT : sign({id}, secret, {expiresIn})
JWT-->>AuthRoute : token
AuthRoute-->>Client : {token, user}
Client->>AuthRoute : GET /api/auth/profile
AuthRoute->>AuthMW : verify(token)
AuthMW->>UserModel : findById(decoded.id).select(-password)
UserModel-->>AuthMW : user
AuthMW-->>AuthRoute : attach user
AuthRoute-->>Client : user profile
```

**Diagram sources**
- [auth.js:54-102](file://routes/auth.js#L54-L102)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [User.js:52-60](file://models/User.js#L52-L60)

## Detailed Component Analysis

### JWT Authentication Middleware
The middleware extracts the Bearer token from the Authorization header, verifies it against the configured JWT secret, and loads the user from the database. It enforces account activation status and attaches the user object to the request.

```mermaid
flowchart TD
Start(["Request Received"]) --> Extract["Extract Bearer Token"]
Extract --> HasToken{"Token Present?"}
HasToken --> |No| Unauthorized["401: Token Required"]
HasToken --> |Yes| Verify["jwt.verify(token, secret)"]
Verify --> Verified{"Valid Token?"}
Verified --> |No| InvalidToken["401: Invalid Token"]
Verified --> |Yes| LoadUser["User.findById(decoded.id).select(-password)"]
LoadUser --> UserFound{"User Found?"}
UserFound --> |No| InvalidToken
UserFound --> Active{"User Active?"}
Active --> |No| Disabled["401: Account Disabled"]
Active --> |Yes| Attach["Attach user to req.user"]
Attach --> Next["Call next()"]
Unauthorized --> End(["Response Sent"])
InvalidToken --> End
Disabled --> End
Next --> End
```

**Diagram sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)

**Section sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)

### Admin Authorization Middleware
This middleware ensures that requests have passed the authentication middleware and checks that the user has the 'admin' role.

```mermaid
flowchart TD
Start(["Request with Auth"]) --> HasUser{"req.user exists?"}
HasUser --> |No| RequireAuth["401: Must login first"]
HasUser --> |Yes| IsAdmin{"req.user.role === 'admin'?"}
IsAdmin --> |No| Forbidden["403: Admin required"]
IsAdmin --> |Yes| Next["Call next()"]
RequireAuth --> End(["Response Sent"])
Forbidden --> End
Next --> End
```

**Diagram sources**
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

**Section sources**
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### User Model and Password Hashing
The User model implements bcrypt password hashing during save hooks and provides a method to compare passwords. The schema defines roles ('customer', 'admin', 'dealer'), preferences, and various user attributes.

```mermaid
classDiagram
class User {
+string email
+string password
+string firstName
+string lastName
+string phone
+string role
+Address[] addresses
+DealerInfo dealerInfo
+Preferences preferences
+number points
+number totalSpent
+Date lastLogin
+boolean isActive
+boolean emailVerified
+boolean phoneVerified
+Date createdAt
+pre("save") hashPassword()
+comparePassword(password) bool
}
class Address {
+string title
+string firstName
+string lastName
+string company
+string address
+string city
+string district
+string postalCode
+string country
+string phone
+boolean isDefault
}
class DealerInfo {
+string companyName
+string taxNumber
+string taxOffice
+number discountRate
+SpecialPrice[] specialPrices
}
class Preferences {
+string language
+string currency
+Notifications notifications
}
class Notifications {
+boolean email
+boolean sms
+boolean push
}
User --> Address : "has many"
User --> DealerInfo : "has one"
User --> Preferences : "has one"
Preferences --> Notifications : "has one"
```

**Diagram sources**
- [User.js:4-62](file://models/User.js#L4-L62)

**Section sources**
- [User.js:4-62](file://models/User.js#L4-L62)

### Authentication Routes API
The authentication routes provide comprehensive user management with JWT-based protection.

```mermaid
sequenceDiagram
participant Client as "Client"
participant AuthRoute as "Auth Routes"
participant AuthMW as "Auth Middleware"
participant UserModel as "User Model"
participant JWT as "JWT Service"
Client->>AuthRoute : POST /api/auth/register
AuthRoute->>AuthRoute : Check existing user
AuthRoute->>UserModel : Save new user
UserModel-->>AuthRoute : Saved user
AuthRoute->>JWT : sign({id}, secret, {expiresIn})
JWT-->>AuthRoute : token
AuthRoute-->>Client : {token, user}
Client->>AuthRoute : POST /api/auth/login
AuthRoute->>AuthRoute : Find user by email
AuthRoute->>UserModel : comparePassword()
UserModel-->>AuthRoute : Match result
AuthRoute->>UserModel : Update lastLogin
AuthRoute->>JWT : sign({id}, secret, {expiresIn})
JWT-->>AuthRoute : token
AuthRoute-->>Client : {token, user}
Client->>AuthRoute : GET /api/auth/profile
AuthRoute->>AuthMW : verify(token)
AuthMW->>UserModel : findById(decoded.id).select(-password)
UserModel-->>AuthMW : user
AuthMW-->>AuthRoute : attach user
AuthRoute-->>Client : user profile
```

**Diagram sources**
- [auth.js:8-112](file://routes/auth.js#L8-L112)
- [auth.js:105-129](file://routes/auth.js#L105-L129)

**Section sources**
- [auth.js:8-112](file://routes/auth.js#L8-L112)
- [auth.js:105-129](file://routes/auth.js#L105-L129)

### Protected Route Implementation Examples
Protected routes are implemented by applying the authentication middleware to route handlers. Admin-only routes additionally apply the admin authorization middleware.

```mermaid
flowchart TD
RouteStart["Route Handler"] --> ApplyAuth["Apply auth middleware"]
ApplyAuth --> AuthSuccess{"Auth Success?"}
AuthSuccess --> |No| AuthError["401 Unauthorized"]
AuthSuccess --> |Yes| ApplyAdmin["Apply admin middleware (optional)"]
ApplyAdmin --> AdminSuccess{"Admin Check?"}
AdminSuccess --> |No| AdminError["403 Forbidden"]
AdminSuccess --> |Yes| Controller["Execute controller logic"]
AuthError --> RouteEnd["Response Sent"]
AdminError --> RouteEnd
Controller --> RouteEnd
```

**Diagram sources**
- [users.js:11-24](file://routes/users.js#L11-L24)
- [admin.js:15-17](file://routes/admin.js#L15-L17)

**Section sources**
- [users.js:11-24](file://routes/users.js#L11-L24)
- [admin.js:15-17](file://routes/admin.js#L15-L17)

### Client Authentication Context
The frontend authentication context manages token persistence, axios defaults, and user state synchronization.

```mermaid
flowchart TD
Init["App Mount"] --> CheckToken["Check localStorage for token"]
CheckToken --> HasToken{"Token exists?"}
HasToken --> |Yes| SetAxios["Set axios Authorization header"]
HasToken --> |No| NoAuth["Set isAuthenticated=false"]
SetAxios --> LoadUser["GET /api/auth/verify"]
LoadUser --> VerifySuccess{"Verify success?"}
VerifySuccess --> |Yes| LoadSuccess["Dispatch USER_LOADED"]
VerifySuccess --> |No| AuthError["Dispatch AUTH_ERROR"]
LoadSuccess --> Ready["Ready"]
AuthError --> Ready
NoAuth --> Ready
```

**Diagram sources**
- [AuthContext.js:53-76](file://client/src/contexts/AuthContext.js#L53-L76)

**Section sources**
- [AuthContext.js:53-76](file://client/src/contexts/AuthContext.js#L53-L76)

## Dependency Analysis
The authentication system relies on several key dependencies and configurations:

```mermaid
graph TB
subgraph "Runtime Dependencies"
Express["express"]
JWT["jsonwebtoken"]
Bcrypt["bcryptjs"]
Mongoose["mongoose"]
Helmet["helmet"]
CORS["cors"]
RateLimit["express-rate-limit"]
end
subgraph "Configuration"
Dotenv["dotenv"]
Config["config.example.js"]
end
subgraph "Security"
Helmet --> Express
RateLimit --> Express
end
subgraph "Authentication"
JWT --> Express
Bcrypt --> Mongoose
Mongoose --> User["User Model"]
end
Dotenv --> Config
Config --> JWT
Config --> Mongoose
```

**Diagram sources**
- [package.json:14-36](file://package.json#L14-L36)
- [config.example.js:18-22](file://config.example.js#L18-L22)

**Section sources**
- [package.json:14-36](file://package.json#L14-L36)
- [config.example.js:18-22](file://config.example.js#L18-L22)

## Performance Considerations
- Token Expiration: JWT tokens are set to expire in 7 days, balancing security and user experience.
- Password Hashing Cost: bcrypt cost factor of 12 provides strong security while maintaining reasonable performance.
- Database Queries: User queries exclude password field using select('-password').
- Rate Limiting: Express rate limiter limits requests per IP to prevent abuse.
- Middleware Efficiency: Authentication middleware performs minimal operations and short-circuits on errors.

## Troubleshooting Guide
Common authentication issues and resolutions:

### Token Validation Failures
- **Symptom**: 401 Invalid token responses
- **Causes**: Expired tokens, incorrect JWT_SECRET, malformed Authorization header
- **Resolutions**: Regenerate tokens, verify JWT_SECRET environment variable, ensure 'Bearer ' prefix

### Account Disabled Issues
- **Symptom**: 401 Account disabled responses
- **Causes**: User marked inactive in database
- **Resolutions**: Contact administrator to reactivate account

### Admin Access Denied
- **Symptom**: 403 Admin required responses
- **Causes**: Non-admin user attempting admin routes
- **Resolutions**: Verify user role is 'admin'

### Password Change Errors
- **Symptom**: 400 Invalid current password
- **Causes**: Incorrect current password provided
- **Resolutions**: Ensure correct current password before changing

**Section sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [auth.js:132-152](file://routes/auth.js#L132-L152)

## Conclusion
The authentication system provides robust JWT-based authentication with comprehensive middleware protection, role-based access control, secure password handling, and complete API coverage for user management. The implementation balances security with usability through appropriate token expiration, efficient middleware, and clear error handling. The frontend context seamlessly integrates with backend APIs to provide a cohesive authentication experience.