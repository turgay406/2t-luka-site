# Authentication API

<cite>
**Referenced Files in This Document**
- [server.js](file://server.js)
- [config.example.js](file://config.example.js)
- [routes/auth.js](file://routes/auth.js)
- [middleware/auth.js](file://middleware/auth.js)
- [middleware/adminAuth.js](file://middleware/adminAuth.js)
- [models/User.js](file://models/User.js)
- [client/src/contexts/AuthContext.js](file://client/src/contexts/AuthContext.js)
- [client/src/pages/Auth/Login.js](file://client/src/pages/Auth/Login.js)
- [client/src/pages/Auth/Register.js](file://client/src/pages/Auth/Register.js)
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
This document provides comprehensive API documentation for the authentication endpoints of the platform. It covers user registration, login, profile management, password updates, and address management. It also documents JWT token generation, middleware requirements, role-based access control, security headers, and client-side integration patterns. Where applicable, it outlines token lifecycle, logout procedures, rate limiting, and security best practices.

## Project Structure
The authentication system spans backend routes, middleware, and a MongoDB-backed user model, with a frontend React client integrating via a shared authentication context.

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
RAuth["Routes: /api/auth<br/>routes/auth.js"]
MAuth["Auth Middleware<br/>middleware/auth.js"]
MAdmin["Admin Middleware<br/>middleware/adminAuth.js"]
UModel["User Model<br/>models/User.js"]
end
subgraph "Client"
Ctx["AuthContext<br/>client/src/contexts/AuthContext.js"]
Login["Login Page<br/>client/src/pages/Auth/Login.js"]
Register["Register Page<br/>client/src/pages/Auth/Register.js"]
end
S --> RAuth
RAuth --> MAuth
RAuth --> MAdmin
RAuth --> UModel
Ctx --> S
Login --> Ctx
Register --> Ctx
```

**Diagram sources**
- [server.js:62](file://server.js#L62)
- [routes/auth.js:1](file://routes/auth.js#L1)
- [middleware/auth.js:1](file://middleware/auth.js#L1)
- [middleware/adminAuth.js:1](file://middleware/adminAuth.js#L1)
- [models/User.js:1](file://models/User.js#L1)
- [client/src/contexts/AuthContext.js:53](file://client/src/contexts/AuthContext.js#L53)
- [client/src/pages/Auth/Login.js:1](file://client/src/pages/Auth/Login.js#L1)
- [client/src/pages/Auth/Register.js:1](file://client/src/pages/Auth/Register.js#L1)

**Section sources**
- [server.js:62](file://server.js#L62)
- [routes/auth.js:1](file://routes/auth.js#L1)
- [middleware/auth.js:1](file://middleware/auth.js#L1)
- [middleware/adminAuth.js:1](file://middleware/adminAuth.js#L1)
- [models/User.js:1](file://models/User.js#L1)
- [client/src/contexts/AuthContext.js:53](file://client/src/contexts/AuthContext.js#L53)
- [client/src/pages/Auth/Login.js:1](file://client/src/pages/Auth/Login.js#L1)
- [client/src/pages/Auth/Register.js:1](file://client/src/pages/Auth/Register.js#L1)

## Core Components
- Authentication routes: Registration, login, profile retrieval/update, password change, address CRUD, and token verification.
- JWT-based authentication middleware validating Authorization headers and user activation status.
- Admin-only middleware enforcing role-based access control.
- User model with password hashing, comparison, and profile/address fields.
- Frontend authentication context managing tokens, requests, and state synchronization.

**Section sources**
- [routes/auth.js:8](file://routes/auth.js#L8)
- [middleware/auth.js:4](file://middleware/auth.js#L4)
- [middleware/adminAuth.js:1](file://middleware/adminAuth.js#L1)
- [models/User.js:52](file://models/User.js#L52)
- [client/src/contexts/AuthContext.js:56](file://client/src/contexts/AuthContext.js#L56)

## Architecture Overview
The authentication flow integrates client requests, server routes, middleware validation, and the user model. The server applies global security headers and rate limiting.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Ctx as "AuthContext"
participant Server as "Express Server"
participant Route as "Auth Routes"
participant MW as "Auth Middleware"
participant Model as "User Model"
Client->>Ctx : "login(email, password)"
Ctx->>Server : "POST /api/auth/login"
Server->>Route : "Dispatch to /api/auth/login"
Route->>Model : "Find user by email"
Model-->>Route : "User found"
Route->>Model : "comparePassword()"
Model-->>Route : "Match?"
Route->>Route : "Generate JWT (expires in 7d)"
Route-->>Ctx : "{token, user}"
Ctx->>Ctx : "Persist token in localStorage"
Ctx->>Server : "Subsequent requests with Authorization : Bearer <token>"
Server->>MW : "Verify token and user isActive"
MW-->>Server : "req.user set"
Server-->>Client : "200 OK with protected data"
```

**Diagram sources**
- [client/src/contexts/AuthContext.js:102](file://client/src/contexts/AuthContext.js#L102)
- [routes/auth.js:54](file://routes/auth.js#L54)
- [models/User.js:58](file://models/User.js#L58)
- [middleware/auth.js:12](file://middleware/auth.js#L12)
- [server.js:11](file://server.js#L11)

## Detailed Component Analysis

### Authentication Endpoints

#### POST /api/auth/register
- Purpose: Register a new customer account.
- Request body:
  - email: string (required)
  - password: string (required)
  - firstName: string (required)
  - lastName: string (required)
  - phone: string (optional)
- Response:
  - message: string
  - token: string (JWT)
  - user: object
    - id: string
    - email: string
    - firstName: string
    - lastName: string
    - role: string ("customer")
- Status codes:
  - 201 Created on success
  - 400 Bad Request if email exists
  - 500 Internal Server Error on failure
- curl example:
  - curl -X POST https://example.com/api/auth/register -H "Content-Type: application/json" -d '{"email":"john@example.com","password":"SecurePass!2024","firstName":"John","lastName":"Doe","phone":"+905551234567"}'

**Section sources**
- [routes/auth.js:8](file://routes/auth.js#L8)
- [routes/auth.js:37](file://routes/auth.js#L37)

#### POST /api/auth/login
- Purpose: Authenticate a user and issue a JWT.
- Request body:
  - email: string (required)
  - password: string (required)
- Response:
  - message: string
  - token: string (JWT, expires in 7 days)
  - user: object
    - id: string
    - email: string
    - firstName: string
    - lastName: string
    - role: string
    - points: number
    - totalSpent: number
- Status codes:
  - 200 OK on success
  - 400 Bad Request if credentials invalid or account inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -X POST https://example.com/api/auth/login -H "Content-Type: application/json" -d '{"email":"john@example.com","password":"SecurePass!2024"}'

**Section sources**
- [routes/auth.js:53](file://routes/auth.js#L53)
- [routes/auth.js:86](file://routes/auth.js#L86)

#### GET /api/auth/profile
- Purpose: Retrieve authenticated user’s profile (excluding sensitive fields).
- Authentication: Required (Authorization: Bearer <token>)
- Response: User object without password
- Status codes:
  - 200 OK on success
  - 401 Unauthorized if missing/invalid token or inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -H "Authorization: Bearer $TOKEN" https://example.com/api/auth/profile

**Section sources**
- [routes/auth.js:104](file://routes/auth.js#L104)
- [middleware/auth.js:4](file://middleware/auth.js#L4)

#### PUT /api/auth/profile
- Purpose: Update profile fields (firstName, lastName, phone, preferences).
- Authentication: Required
- Request body: Partial profile fields
- Response:
  - message: string
  - user: updated profile (without password)
- Status codes:
  - 200 OK on success
  - 401 Unauthorized if missing/invalid token or inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -X PUT -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"firstName":"Johnny","preferences":{"language":"en"}}' https://example.com/api/auth/profile

**Section sources**
- [routes/auth.js:115](file://routes/auth.js#L115)
- [middleware/auth.js:4](file://middleware/auth.js#L4)

#### PUT /api/auth/change-password
- Purpose: Change the current password after verifying the current password.
- Authentication: Required
- Request body:
  - currentPassword: string (required)
  - newPassword: string (required)
- Response: message indicating success
- Status codes:
  - 200 OK on success
  - 400 Bad Request if current password incorrect
  - 401 Unauthorized if missing/invalid token or inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -X PUT -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"currentPassword":"OldPass!","newPassword":"NewPass!2024"}' https://example.com/api/auth/change-password

**Section sources**
- [routes/auth.js:132](file://routes/auth.js#L132)
- [models/User.js:58](file://models/User.js#L58)

#### POST /api/auth/address
- Purpose: Add a new address; first address becomes default automatically.
- Authentication: Required
- Request body: Address fields (title, firstName, lastName, company, address, city, district, postalCode, country, phone, isDefault)
- Response:
  - message: string
  - addresses: array of user addresses
- Status codes:
  - 200 OK on success
  - 401 Unauthorized if missing/invalid token or inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"title":"Home","address":"123 Main St","city":"Istanbul","district":"Maltepe","postalCode":"34893","phone":"+905551234567","isDefault":true}' https://example.com/api/auth/address

**Section sources**
- [routes/auth.js:155](file://routes/auth.js#L155)

#### PUT /api/auth/address/:addressId
- Purpose: Update an existing address by ID.
- Authentication: Required
- Path params: addressId (ObjectId)
- Request body: Address fields to update
- Response:
  - message: string
  - addresses: updated array
- Status codes:
  - 200 OK on success
  - 404 Not Found if address not found
  - 401 Unauthorized if missing/invalid token or inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -X PUT -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"phone":"+905559876543"}' https://example.com/api/auth/address/ADDRESS_ID

**Section sources**
- [routes/auth.js:174](file://routes/auth.js#L174)

#### DELETE /api/auth/address/:addressId
- Purpose: Delete an address by ID.
- Authentication: Required
- Path params: addressId (ObjectId)
- Response:
  - message: string
  - addresses: remaining array
- Status codes:
  - 200 OK on success
  - 401 Unauthorized if missing/invalid token or inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -X DELETE -H "Authorization: Bearer $TOKEN" https://example.com/api/auth/address/ADDRESS_ID

**Section sources**
- [routes/auth.js:193](file://routes/auth.js#L193)

#### GET /api/auth/verify
- Purpose: Verify the validity of the current JWT and return user info.
- Authentication: Required
- Response:
  - valid: boolean
  - user: object (without password)
- Status codes:
  - 200 OK on success
  - 401 Unauthorized if missing/invalid token or inactive
  - 500 Internal Server Error on failure
- curl example:
  - curl -H "Authorization: Bearer $TOKEN" https://example.com/api/auth/verify

**Section sources**
- [routes/auth.js:205](file://routes/auth.js#L205)
- [middleware/auth.js:4](file://middleware/auth.js#L4)

### JWT Token Generation and Expiration
- Token signing:
  - Algorithm: HS256 (default for jsonwebtoken)
  - Secret: Environment variable JWT_SECRET or fallback value
  - Expiration: 7 days
- Token placement:
  - Client stores token in localStorage upon successful login/register
  - Subsequent requests include Authorization header: Bearer <token>
- Logout:
  - Client removes token from localStorage and clears Authorization header
  - No server-side blacklist is implemented; expired tokens remain valid until expiry

```mermaid
flowchart TD
Start(["Client receives token"]) --> Store["Store token in localStorage"]
Store --> NextReq["Next request sets Authorization: Bearer <token>"]
NextReq --> Verify["Server verifies token signature and checks user.isActive"]
Verify --> Valid{"Valid and active?"}
Valid --> |Yes| Proceed["Proceed to protected route"]
Valid --> |No| Reject["Return 401 Unauthorized"]
Proceed --> End(["Response sent"])
Reject --> End
```

**Diagram sources**
- [client/src/contexts/AuthContext.js:24](file://client/src/contexts/AuthContext.js#L24)
- [middleware/auth.js:12](file://middleware/auth.js#L12)
- [routes/auth.js:79](file://routes/auth.js#L79)

**Section sources**
- [routes/auth.js:31](file://routes/auth.js#L31)
- [routes/auth.js:79](file://routes/auth.js#L79)
- [client/src/contexts/AuthContext.js:56](file://client/src/contexts/AuthContext.js#L56)
- [middleware/auth.js:4](file://middleware/auth.js#L4)

### Role-Based Access Control (RBAC)
- Roles:
  - customer (default)
  - admin
  - dealer
- Admin-only enforcement:
  - Admin middleware checks req.user.role === 'admin'
  - Returns 403 Forbidden if not admin
- Usage:
  - Apply adminAuth after auth middleware on admin-protected routes

```mermaid
flowchart TD
A["Route requires admin"] --> B["auth middleware"]
B --> C{"req.user.role === 'admin'?"}
C --> |Yes| D["next()"]
C --> |No| E["403 Forbidden"]
```

**Diagram sources**
- [middleware/adminAuth.js:7](file://middleware/adminAuth.js#L7)
- [models/User.js:10](file://models/User.js#L10)

**Section sources**
- [middleware/adminAuth.js:1](file://middleware/adminAuth.js#L1)
- [models/User.js:10](file://models/User.js#L10)

### Security Headers and Global Protections
- Helmet is enabled to set secure defaults for HTTP headers.
- Rate limiting is configured globally to prevent abuse (window 15 minutes, max 1000 per IP).
- CORS is enabled for cross-origin requests.

**Section sources**
- [server.js:11](file://server.js#L11)
- [server.js:16](file://server.js#L16)

### Client-Side Integration Patterns
- AuthContext manages:
  - Token persistence in localStorage
  - Authorization header injection for all axios requests
  - User loading via /api/auth/verify
  - Actions: register, login, logout, updateProfile, changePassword, addAddress
- Pages:
  - Login and Register pages provide form scaffolding for authentication actions

```mermaid
sequenceDiagram
participant UI as "Login Page"
participant Ctx as "AuthContext"
participant API as "Auth Routes"
participant MW as "Auth Middleware"
UI->>Ctx : "login(email, password)"
Ctx->>API : "POST /api/auth/login"
API-->>Ctx : "{token, user}"
Ctx->>Ctx : "localStorage.setItem('token')"
Ctx->>API : "GET /api/auth/verify"
API->>MW : "Verify token"
MW-->>API : "req.user"
API-->>Ctx : "{user}"
Ctx-->>UI : "Authenticated state updated"
```

**Diagram sources**
- [client/src/pages/Auth/Login.js:1](file://client/src/pages/Auth/Login.js#L1)
- [client/src/contexts/AuthContext.js:102](file://client/src/contexts/AuthContext.js#L102)
- [routes/auth.js:205](file://routes/auth.js#L205)
- [middleware/auth.js:4](file://middleware/auth.js#L4)

**Section sources**
- [client/src/contexts/AuthContext.js:56](file://client/src/contexts/AuthContext.js#L56)
- [client/src/pages/Auth/Login.js:1](file://client/src/pages/Auth/Login.js#L1)
- [client/src/pages/Auth/Register.js:1](file://client/src/pages/Auth/Register.js#L1)

## Dependency Analysis
- Routes depend on:
  - Auth middleware for protected endpoints
  - Admin middleware for admin-protected endpoints
  - User model for data access and password operations
- Client depends on:
  - Axios defaults for Authorization header
  - AuthContext for centralized auth state and actions

```mermaid
graph LR
R["routes/auth.js"] --> M1["middleware/auth.js"]
R --> M2["middleware/adminAuth.js"]
R --> U["models/User.js"]
C["client/src/contexts/AuthContext.js"] --> R
L["client/src/pages/Auth/Login.js"] --> C
Reg["client/src/pages/Auth/Register.js"] --> C
```

**Diagram sources**
- [routes/auth.js:1](file://routes/auth.js#L1)
- [middleware/auth.js:1](file://middleware/auth.js#L1)
- [middleware/adminAuth.js:1](file://middleware/adminAuth.js#L1)
- [models/User.js:1](file://models/User.js#L1)
- [client/src/contexts/AuthContext.js:53](file://client/src/contexts/AuthContext.js#L53)
- [client/src/pages/Auth/Login.js:1](file://client/src/pages/Auth/Login.js#L1)
- [client/src/pages/Auth/Register.js:1](file://client/src/pages/Auth/Register.js#L1)

**Section sources**
- [routes/auth.js:1](file://routes/auth.js#L1)
- [middleware/auth.js:1](file://middleware/auth.js#L1)
- [middleware/adminAuth.js:1](file://middleware/adminAuth.js#L1)
- [models/User.js:1](file://models/User.js#L1)
- [client/src/contexts/AuthContext.js:53](file://client/src/contexts/AuthContext.js#L53)
- [client/src/pages/Auth/Login.js:1](file://client/src/pages/Auth/Login.js#L1)
- [client/src/pages/Auth/Register.js:1](file://client/src/pages/Auth/Register.js#L1)

## Performance Considerations
- Token lifetime: 7-day expiration balances usability and security. Consider shorter expirations with a refresh mechanism if needed.
- Rate limiting: 1000 requests per 15 minutes per IP helps mitigate abuse but may need tuning for production traffic.
- Password hashing: bcrypt cost is applied during save hooks; avoid excessive re-hashing by minimizing unnecessary saves.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- 401 Unauthorized:
  - Missing Authorization header or malformed Bearer token
  - Token verification fails or user marked inactive
- 400 Bad Request:
  - Invalid credentials during login
  - Duplicate email during registration
  - Incorrect current password when changing
- 403 Forbidden:
  - Attempting admin-protected operations without admin role
- 404 Not Found:
  - Address not found when updating/deleting
- 500 Internal Server Error:
  - Unexpected errors in route handlers or model operations

**Section sources**
- [middleware/auth.js:8](file://middleware/auth.js#L8)
- [middleware/auth.js:15](file://middleware/auth.js#L15)
- [routes/auth.js:15](file://routes/auth.js#L15)
- [routes/auth.js:60](file://routes/auth.js#L60)
- [routes/auth.js:139](file://routes/auth.js#L139)
- [routes/auth.js:179](file://routes/auth.js#L179)
- [middleware/adminAuth.js:7](file://middleware/adminAuth.js#L7)

## Conclusion
The authentication system provides a solid foundation with JWT-based sessions, middleware-driven protection, and RBAC for admin features. Clients integrate seamlessly via a shared context that manages tokens and requests. For production hardening, consider adding refresh tokens, server-side token blacklisting, stricter password policies, and optional two-factor authentication.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Request/Response Schemas

- POST /api/auth/register
  - Request: { email, password, firstName, lastName, phone }
  - Response: { message, token, user: { id, email, firstName, lastName, role } }

- POST /api/auth/login
  - Request: { email, password }
  - Response: { message, token, user: { id, email, firstName, lastName, role, points, totalSpent } }

- GET /api/auth/profile
  - Response: User object without password

- PUT /api/auth/profile
  - Request: { firstName, lastName, phone, preferences }
  - Response: { message, user }

- PUT /api/auth/change-password
  - Request: { currentPassword, newPassword }
  - Response: { message }

- POST /api/auth/address
  - Request: Address fields
  - Response: { message, addresses }

- PUT /api/auth/address/:addressId
  - Request: Address fields
  - Response: { message, addresses }

- DELETE /api/auth/address/:addressId
  - Response: { message, addresses }

- GET /api/auth/verify
  - Response: { valid, user }

**Section sources**
- [routes/auth.js:8](file://routes/auth.js#L8)
- [routes/auth.js:54](file://routes/auth.js#L54)
- [routes/auth.js:104](file://routes/auth.js#L104)
- [routes/auth.js:115](file://routes/auth.js#L115)
- [routes/auth.js:132](file://routes/auth.js#L132)
- [routes/auth.js:155](file://routes/auth.js#L155)
- [routes/auth.js:174](file://routes/auth.js#L174)
- [routes/auth.js:193](file://routes/auth.js#L193)
- [routes/auth.js:205](file://routes/auth.js#L205)

### Security Best Practices
- Use HTTPS in production to protect tokens in transit.
- Rotate JWT_SECRET regularly and manage via environment variables.
- Enforce strong password policies and consider multi-factor authentication.
- Implement rate limiting per endpoint for login/register to mitigate brute force attacks.
- Consider refresh tokens and server-side token blacklisting for tighter control.

[No sources needed since this section provides general guidance]