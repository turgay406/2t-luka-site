# User Management

<cite>
**Referenced Files in This Document**
- [User.js](file://models/User.js)
- [auth.js](file://routes/auth.js)
- [users.js](file://routes/users.js)
- [auth.js](file://middleware/auth.js)
- [adminAuth.js](file://middleware/adminAuth.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [Login.js](file://client/src/pages/Auth/Login.js)
- [Register.js](file://client/src/pages/Auth/Register.js)
- [Profile.js](file://client/src/pages/Profile.js)
- [UserManagement.js](file://client/src/pages/Admin/components/UserManagement.js)
- [server.js](file://server.js)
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
8. [Security Considerations](#security-considerations)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
This document describes the user management system covering customer and administrative account functionality. It explains user registration, authentication, and authorization, including JWT token lifecycle, password hashing, and role-based access control. It also documents user profile management, address book operations, preferences, and the dealer system with company information, tax details, and special pricing capabilities. Implementation details for the user context provider, authentication middleware, and secure session handling are included, along with security considerations, validation rules, and UX patterns for login, registration, and account management.

## Project Structure
The system is organized into backend routes and middleware, a MongoDB model for users, and a React-based frontend with an authentication context provider. The backend server exposes REST endpoints under /api/*, while the frontend consumes these endpoints via Axios and maintains authentication state in a global context.

```mermaid
graph TB
subgraph "Server"
S["Express Server<br/>server.js"]
R_AUTH["Routes: /api/auth<br/>auth.js"]
R_USERS["Routes: /api/users<br/>users.js"]
M_AUTH["Middleware: auth<br/>auth.js"]
M_ADMIN["Middleware: adminAuth<br/>adminAuth.js"]
MODEL["Model: User<br/>User.js"]
end
subgraph "Client"
C_AUTHCTX["AuthContext Provider<br/>AuthContext.js"]
P_LOGIN["Page: Login<br/>Login.js"]
P_REGISTER["Page: Register<br/>Register.js"]
P_PROFILE["Page: Profile<br/>Profile.js"]
P_ADMIN_USERS["Admin: UserManagement<br/>UserManagement.js"]
end
S --> R_AUTH
S --> R_USERS
R_AUTH --> M_AUTH
R_USERS --> M_AUTH
R_USERS --> M_ADMIN
R_AUTH --> MODEL
R_USERS --> MODEL
C_AUTHCTX --> R_AUTH
C_AUTHCTX --> R_USERS
P_LOGIN --> C_AUTHCTX
P_REGISTER --> C_AUTHCTX
P_PROFILE --> C_AUTHCTX
P_ADMIN_USERS --> R_USERS
```

**Diagram sources**
- [server.js:62-72](file://server.js#L62-L72)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)
- [Profile.js:1-38](file://client/src/pages/Profile.js#L1-L38)
- [UserManagement.js:1-35](file://client/src/pages/Admin/components/UserManagement.js#L1-L35)

**Section sources**
- [server.js:1-91](file://server.js#L1-L91)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)
- [Profile.js:1-38](file://client/src/pages/Profile.js#L1-L38)
- [UserManagement.js:1-35](file://client/src/pages/Admin/components/UserManagement.js#L1-L35)

## Core Components
- User Model: Defines schema for customers, admins, and dealers, including roles, addresses, preferences, dealer info, and verification flags. Password hashing is handled via a pre-save hook.
- Authentication Routes: Registration and login endpoints with JWT token issuance and profile endpoints for authenticated users.
- User Management Routes: Profile updates, password changes, address CRUD, order history, favorites, and admin-managed user listing and dealer creation/update.
- Authentication Middleware: Validates JWT tokens and ensures accounts are active.
- Admin Authorization Middleware: Ensures requests originate from admin users.
- Frontend Auth Context: Centralized authentication state, token persistence, and API calls for login/register/logout/profile/address/password operations.

**Section sources**
- [User.js:1-62](file://models/User.js#L1-L62)
- [auth.js:8-102](file://routes/auth.js#L8-L102)
- [users.js:11-272](file://routes/users.js#L11-L272)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-15](file://middleware/adminAuth.js#L1-L15)
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)

## Architecture Overview
The system follows a layered architecture:
- Presentation Layer: React pages and context manage UI state and user actions.
- Application Layer: Express routes handle HTTP requests and orchestrate business logic.
- Domain Layer: Mongoose model encapsulates user data and password hashing.
- Infrastructure Layer: JWT middleware validates tokens; rate limiting and Helmet protect the server.

```mermaid
sequenceDiagram
participant FE as "Frontend<br/>AuthContext"
participant API as "Auth Routes<br/>/api/auth"
participant MW as "Auth Middleware<br/>auth.js"
participant DB as "User Model<br/>User.js"
FE->>API : POST /api/auth/register
API->>DB : Save new user (hashed password)
API-->>FE : {token, user}
FE->>API : POST /api/auth/login
API->>DB : Find user by email
API->>DB : comparePassword()
API->>DB : Update lastLogin
API-->>FE : {token, user}
FE->>API : GET /api/auth/verify
API->>MW : Verify JWT
MW->>DB : Load user by decoded id
MW-->>API : Attach user to req
API-->>FE : {valid : true, user}
```

**Diagram sources**
- [auth.js:8-102](file://routes/auth.js#L8-L102)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [User.js:52-60](file://models/User.js#L52-L60)
- [AuthContext.js:78-124](file://client/src/contexts/AuthContext.js#L78-L124)

## Detailed Component Analysis

### User Model and Data Schema
The User schema supports three roles: customer, admin, and dealer. It includes:
- Basic profile: email, password, firstName, lastName, phone
- Role field with default customer
- Addresses array with defaults and optional fields
- Dealer info: company, tax number/office, discount rate, special prices per product
- Preferences: language, currency, notification channels
- Stats: points, totalSpent, lastLogin, activity flags, timestamps

Password hashing is enforced via a pre-save hook using bcrypt. A method compares passwords during login.

```mermaid
erDiagram
USER {
string email
string password
string firstName
string lastName
string phone
enum role
array addresses
object dealerInfo
object preferences
number points
number totalSpent
date lastLogin
boolean isActive
boolean emailVerified
boolean phoneVerified
date createdAt
}
ADDRESS {
string title
string firstName
string lastName
string company
string address
string city
string district
string postalCode
string country
string phone
boolean isDefault
}
DEALER_INFO {
string companyName
string taxNumber
string taxOffice
number discountRate
}
SPECIAL_PRICE {
object product
number price
}
USER ||--o{ ADDRESS : "has many"
USER ||--o{ SPECIAL_PRICE : "has many"
USER ||--|| DEALER_INFO : "contains"
```

**Diagram sources**
- [User.js:4-50](file://models/User.js#L4-L50)

**Section sources**
- [User.js:1-62](file://models/User.js#L1-L62)

### Authentication and Authorization
- JWT Issuance: Registration and login endpoints issue a signed token with a configurable expiry.
- Token Validation: The auth middleware extracts the Bearer token, verifies it, loads the user, and ensures the account is active.
- Admin Access: The adminAuth middleware checks that the authenticated user has role admin.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> Extract["Extract Authorization header"]
Extract --> HasToken{"Token present?"}
HasToken --> |No| Unauthorized["401: No token"]
HasToken --> |Yes| Verify["jwt.verify(token)"]
Verify --> Verified{"Valid & user exists?"}
Verified --> |No| InvalidToken["401: Invalid token"]
Verified --> |Yes| Active{"user.isActive?"}
Active --> |No| Disabled["401: Account disabled"]
Active --> |Yes| Attach["Attach user to req"]
Attach --> Next["Call next()"]
```

**Diagram sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)

**Section sources**
- [auth.js:30-84](file://routes/auth.js#L30-L84)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-15](file://middleware/adminAuth.js#L1-L15)

### Registration Workflow
- Input validation occurs at the route level (e.g., unique email).
- New user is saved; password is hashed by the model hook.
- A JWT token is issued and returned with user metadata.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "POST /api/auth/register"
participant DB as "User Model"
FE->>API : {email, password, firstName, lastName, phone}
API->>DB : findOne(email)
API->>DB : save(new User)
API->>API : sign JWT
API-->>FE : {token, user}
```

**Diagram sources**
- [auth.js:9-51](file://routes/auth.js#L9-L51)
- [User.js:52-56](file://models/User.js#L52-L56)

**Section sources**
- [auth.js:9-51](file://routes/auth.js#L9-L51)

### Login Workflow
- Finds user by email, compares password using model method.
- Updates lastLogin and issues a JWT token.
- Returns user profile and stats.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "POST /api/auth/login"
participant DB as "User Model"
FE->>API : {email, password}
API->>DB : findOne(email)
API->>DB : comparePassword()
API->>DB : update lastLogin
API->>API : sign JWT
API-->>FE : {token, user}
```

**Diagram sources**
- [auth.js:54-102](file://routes/auth.js#L54-L102)
- [User.js:58-60](file://models/User.js#L58-L60)

**Section sources**
- [auth.js:54-102](file://routes/auth.js#L54-L102)

### Profile Management
- Retrieve profile: GET /api/auth/profile or GET /api/users/profile (both protected by auth).
- Update profile: PUT /api/auth/profile or PUT /api/users/profile (unique email enforcement).
- Change password: PUT /api/auth/change-password or PUT /api/users/change-password (current password verification).

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Profile Routes"
participant MW as "auth.js"
participant DB as "User Model"
FE->>API : GET /api/auth/profile
API->>MW : require auth
MW->>DB : findById(decoded.id)
MW-->>API : req.user
API-->>FE : user profile
FE->>API : PUT /api/auth/profile
API->>DB : findOne({email, _id : {$ne : id}})
API->>DB : findByIdAndUpdate(...)
API-->>FE : updated user
```

**Diagram sources**
- [auth.js:105-129](file://routes/auth.js#L105-L129)
- [users.js:27-74](file://routes/users.js#L27-L74)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)

**Section sources**
- [auth.js:105-129](file://routes/auth.js#L105-L129)
- [users.js:27-74](file://routes/users.js#L27-L74)

### Address Book Functionality
- Add address: POST /api/auth/address or POST /api/users/addresses (defaulting isDefault if first address).
- Update address: PUT /api/auth/address/:id or PUT /api/users/addresses/:id (toggle other defaults if setting default).
- Delete address: DELETE /api/auth/address/:id or DELETE /api/users/addresses/:id.

```mermaid
flowchart TD
Start(["POST /api/users/addresses"]) --> Load["Load user by auth context"]
Load --> Build["Build address object"]
Build --> IsDefault{"isDefault?"}
IsDefault --> |Yes| ClearDefaults["Set other addresses.isDefault=false"]
IsDefault --> |No| Save["Push to addresses"]
ClearDefaults --> Save
Save --> Persist["await user.save()"]
Persist --> Done(["Return success"])
```

**Diagram sources**
- [users.js:117-154](file://routes/users.js#L117-L154)

**Section sources**
- [users.js:117-217](file://routes/users.js#L117-L217)

### Preferences Settings
- Preferences include language, currency, and notification channels.
- Updated via profile update endpoints; stored in user.preferences.

**Section sources**
- [User.js:34-42](file://models/User.js#L34-L42)
- [users.js:27-74](file://routes/users.js#L27-L74)

### Dealer System
- Create dealer: POST /api/users/create-dealer (admin-only). Generates temporary password and stores dealer info.
- Update dealer: PUT /api/users/dealer/:userId (admin-only). Updates discount rate, activity flag, and general fields.
- List users: GET /api/users (admin-only) with filtering and pagination.
- User stats: GET /api/users/stats/overview (admin-only).

```mermaid
sequenceDiagram
participant Admin as "Admin Client"
participant API as "Admin User Routes"
participant MW1 as "auth.js"
participant MW2 as "adminAuth.js"
participant DB as "User Model"
Admin->>API : POST /api/users/create-dealer
API->>MW1 : require auth
API->>MW2 : require admin
API->>DB : findOne(email)
API->>DB : save(dealer with role=dealer)
API-->>Admin : {dealer, tempPassword}
```

**Diagram sources**
- [users.js:400-457](file://routes/users.js#L400-L457)
- [users.js:324-361](file://routes/users.js#L324-L361)
- [users.js:562-592](file://routes/users.js#L562-L592)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-15](file://middleware/adminAuth.js#L1-L15)

**Section sources**
- [users.js:400-500](file://routes/users.js#L400-L500)
- [users.js:324-361](file://routes/users.js#L324-L361)
- [users.js:562-592](file://routes/users.js#L562-L592)

### Frontend Authentication Context Provider
- Stores token in localStorage and attaches Authorization header globally.
- Provides actions: register, login, logout, loadUser, updateProfile, changePassword, addAddress.
- Dispatches state transitions for authentication lifecycle.

```mermaid
classDiagram
class AuthContextProvider {
+state : object
+register(userData) object
+login(email, password) object
+logout() void
+loadUser() void
+updateProfile(data) object
+changePassword(old, new) object
+addAddress(data) object
}
class Axios {
+defaults.headers.common.Authorization
+post(url, data, config)
+put(url, data, config)
+get(url)
}
AuthContextProvider --> Axios : "uses"
```

**Diagram sources**
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)

**Section sources**
- [AuthContext.js:53-223](file://client/src/contexts/AuthContext.js#L53-L223)

### Admin User Management UI
- Displays users with role and actions.
- Intended to integrate with admin routes for listing, editing, and deleting users.

**Section sources**
- [UserManagement.js:1-35](file://client/src/pages/Admin/components/UserManagement.js#L1-L35)

## Dependency Analysis
- Routes depend on the User model for data access and on middleware for auth/admin checks.
- Auth context depends on routes for API calls and persists tokens for subsequent requests.
- Server mounts routes and applies security middleware globally.

```mermaid
graph LR
AUTH_ROUTE["/api/auth"] --> AUTH_MW["auth.js"]
USERS_ROUTE["/api/users"] --> AUTH_MW
USERS_ROUTE --> ADMIN_MW["adminAuth.js"]
AUTH_ROUTE --> MODEL["User.js"]
USERS_ROUTE --> MODEL
AUTH_CONTEXT["AuthContext.js"] --> AUTH_ROUTE
AUTH_CONTEXT --> USERS_ROUTE
SERVER["server.js"] --> AUTH_ROUTE
SERVER --> USERS_ROUTE
```

**Diagram sources**
- [server.js:62-72](file://server.js#L62-L72)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

**Section sources**
- [server.js:62-72](file://server.js#L62-L72)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)

## Performance Considerations
- Token verification is lightweight; ensure JWT secret is strong and environment-specific.
- Password hashing uses bcrypt; consider tuning rounds for your workload.
- Pagination is implemented for listing users and orders to avoid large payloads.
- Rate limiting is enabled at the server level to mitigate abuse.

[No sources needed since this section provides general guidance]

## Security Considerations
- JWT Secret: Configure a strong secret via environment variable or config file.
- Token Transport: Authorization header uses Bearer token; ensure HTTPS in production.
- Password Hashing: Enforced by model hooks; do not store plaintext passwords.
- Role Checks: Admin-only endpoints validated by adminAuth middleware.
- Input Validation: Email uniqueness and required fields are checked at route level.
- Account Status: Auth middleware rejects inactive accounts.
- CORS and Helmet: Applied at server startup for basic protections.

**Section sources**
- [config.example.js:18-22](file://config.example.js#L18-L22)
- [auth.js:12](file://middleware/auth.js#L12)
- [User.js:52-60](file://models/User.js#L52-L60)
- [users.js:414-418](file://routes/users.js#L414-L418)
- [server.js:10-21](file://server.js#L10-L21)

## Troubleshooting Guide
- 401 Unauthorized on protected routes:
  - Ensure Authorization header is set with Bearer token.
  - Confirm token is valid and user.isActive is true.
- 403 Forbidden for admin routes:
  - Verify the authenticated user has role admin.
- Registration errors:
  - Unique email constraint violation returns a 400 error.
- Login errors:
  - Invalid credentials or disabled account return 400 errors.
- Profile update errors:
  - Non-unique email returns 400; missing user returns 404.
- Address operations:
  - Non-existent address ID returns 404; ensure proper ObjectId format.

**Section sources**
- [auth.js:8-27](file://middleware/auth.js#L8-L27)
- [adminAuth.js:3-14](file://middleware/adminAuth.js#L3-L14)
- [auth.js:13-17](file://routes/auth.js#L13-L17)
- [auth.js:60-68](file://routes/auth.js#L60-L68)
- [users.js:32-41](file://routes/users.js#L32-L41)
- [users.js:162-170](file://routes/users.js#L162-L170)

## Conclusion
The user management system integrates a robust backend with JWT-based authentication, role-aware authorization, and comprehensive user data modeling. The frontend provides a cohesive authentication context that manages tokens and orchestrates user actions. The dealer system extends functionality for B2B scenarios with tax details and pricing controls. Security is addressed through middleware, hashing, and environment-driven configuration, while performance is supported by pagination and rate limiting.