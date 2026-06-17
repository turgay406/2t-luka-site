# User Model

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
This document provides comprehensive data model documentation for the User entity. It covers the complete schema including email and password fields, personal information, role-based access control (customer, admin, dealer), address management with multiple addresses and default selection, dealer-specific information (company, tax details, discount rates), user preferences (language, currency, notification settings), loyalty points system, activity tracking (login history, account status), and security features (password hashing, verification flags). It also documents the embedded address array structure, dealerInfo object with special pricing relationships, and preference settings. Validation rules, indexing strategies, and security considerations are included, along with examples of user registration, authentication workflows, and role-based access patterns.

## Project Structure
The User model and related authentication flows span backend models, routes, middleware, and frontend authentication context. The following diagram shows how these components interact to manage user data and authentication.

```mermaid
graph TB
subgraph "Backend"
M_User["User Model<br/>models/User.js"]
R_Auth["Auth Routes<br/>routes/auth.js"]
R_Users["Users Admin Routes<br/>routes/users.js"]
MW_Auth["Auth Middleware<br/>middleware/auth.js"]
MW_Admin["Admin Middleware<br/>middleware/adminAuth.js"]
end
subgraph "Frontend"
C_Auth["AuthContext<br/>client/src/contexts/AuthContext.js"]
P_Login["Login Page<br/>client/src/pages/Auth/Login.js"]
P_Register["Register Page<br/>client/src/pages/Auth/Register.js"]
end
P_Login --> C_Auth
P_Register --> C_Auth
C_Auth --> R_Auth
R_Auth --> M_User
R_Auth --> MW_Auth
R_Users --> M_User
R_Users --> MW_Auth
R_Users --> MW_Admin
```

**Diagram sources**
- [User.js:1-62](file://models/User.js#L1-L62)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)

**Section sources**
- [User.js:1-62](file://models/User.js#L1-L62)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [Login.js:1-13](file://client/src/pages/Auth/Login.js#L1-L13)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)

## Core Components
This section documents the User data model schema, including field definitions, validation rules, and security features.

- Schema Fields and Types
  - email: String, required, unique
  - password: String, required
  - firstName: String, required
  - lastName: String, required
  - phone: String
  - role: Enum ['customer', 'admin', 'dealer'], default 'customer'
  - addresses: Array of embedded address objects
  - dealerInfo: Embedded object for dealers
  - preferences: Embedded object for user preferences
  - points: Number, default 0
  - totalSpent: Number, default 0
  - lastLogin: Date
  - isActive: Boolean, default true
  - emailVerified: Boolean, default false
  - phoneVerified: Boolean, default false
  - createdAt: Date, default now

- Embedded Address Array Structure
  - title: String
  - firstName: String
  - lastName: String
  - company: String
  - address: String
  - city: String
  - district: String
  - postalCode: String
  - country: String, default 'TR'
  - phone: String
  - isDefault: Boolean

- Dealer Information Object (dealerInfo)
  - companyName: String
  - taxNumber: String
  - taxOffice: String
  - discountRate: Number, default 0
  - specialPrices: Array of { product: ObjectId(Product), price: Number }

- Preferences Object
  - language: String, default 'tr'
  - currency: String, default 'TRY'
  - notifications: { email: Boolean, sms: Boolean, push: Boolean }, defaults all true

- Security Features
  - Password hashing via bcrypt before save
  - comparePassword method for verifying passwords
  - JWT-based authentication middleware enforcing active accounts

- Validation Rules
  - Unique email constraint enforced at schema level
  - Password length validation during change-password flow
  - Email uniqueness enforced on profile updates
  - Role-based access control via middleware

**Section sources**
- [User.js:4-62](file://models/User.js#L4-L62)
- [auth.js:77-114](file://routes/auth.js#L77-L114)
- [users.js:27-74](file://routes/users.js#L27-L74)

## Architecture Overview
The User model integrates with authentication routes and middleware to enforce security and manage user lifecycle operations. The following sequence diagram illustrates the registration and login workflows.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant AuthRoute as "Auth Routes<br/>routes/auth.js"
participant UserSchema as "User Model<br/>models/User.js"
participant JWT as "JWT Middleware<br/>middleware/auth.js"
Client->>AuthRoute : POST /api/auth/register
AuthRoute->>UserSchema : Create new User with hashed password
UserSchema-->>AuthRoute : Save success
AuthRoute-->>Client : { token, user }
Client->>AuthRoute : POST /api/auth/login
AuthRoute->>UserSchema : Find user by email
UserSchema-->>AuthRoute : User object
AuthRoute->>AuthRoute : Verify password and isActive
AuthRoute->>JWT : Sign token
AuthRoute-->>Client : { token, user }
```

**Diagram sources**
- [auth.js:9-102](file://routes/auth.js#L9-L102)
- [User.js:52-60](file://models/User.js#L52-L60)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)

**Section sources**
- [auth.js:9-102](file://routes/auth.js#L9-L102)
- [User.js:52-60](file://models/User.js#L52-L60)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)

## Detailed Component Analysis

### User Data Model
The User model defines the complete schema, including embedded arrays and objects for addresses, dealer information, and preferences. It enforces uniqueness on email and applies pre-save hooks for password hashing.

```mermaid
erDiagram
USER {
string email UK
string password
string firstName
string lastName
string phone
enum role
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
DEALERINFO {
string companyName
string taxNumber
string taxOffice
number discountRate
}
SPECIALPRICE {
objectid product FK
number price
}
PREFERENCES {
string language
string currency
}
NOTIFICATIONS {
boolean email
boolean sms
boolean push
}
USER ||--o{ ADDRESS : "has many"
USER ||--o{ SPECIALPRICE : "has many"
USER ||--|| DEALERINFO : "has one"
PREFERENCES ||--|| NOTIFICATIONS : "contains"
```

**Diagram sources**
- [User.js:4-49](file://models/User.js#L4-L49)

**Section sources**
- [User.js:4-49](file://models/User.js#L4-L49)

### Authentication and Authorization Workflows
Authentication relies on JWT tokens and middleware to protect routes. The following sequence diagram shows the login flow and protected route access.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant AuthRoute as "Auth Routes<br/>routes/auth.js"
participant UserDoc as "User Document<br/>models/User.js"
participant AuthMW as "Auth Middleware<br/>middleware/auth.js"
participant AdminMW as "Admin Middleware<br/>middleware/adminAuth.js"
Client->>AuthRoute : POST /api/auth/login
AuthRoute->>UserDoc : findOne({ email })
UserDoc-->>AuthRoute : User
AuthRoute->>AuthRoute : comparePassword()
AuthRoute->>AuthRoute : update lastLogin
AuthRoute-->>Client : token
Client->>AuthRoute : GET /api/auth/profile
AuthRoute->>AuthMW : verify token
AuthMW->>UserDoc : findById(select -password)
UserDoc-->>AuthMW : User
AuthMW-->>AuthRoute : attach user
AuthRoute-->>Client : user profile
Client->>R_Users : GET /api/users/stats/overview
R_Users->>AuthMW : verify token
AuthMW->>UserDoc : findById
UserDoc-->>AuthMW : User
AuthMW->>AdminMW : check role=admin
AdminMW-->>R_Users : allow
R_Users-->>Client : stats
```

**Diagram sources**
- [auth.js:54-102](file://routes/auth.js#L54-L102)
- [User.js:58-60](file://models/User.js#L58-L60)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [users.js:563-592](file://routes/users.js#L563-L592)

**Section sources**
- [auth.js:54-102](file://routes/auth.js#L54-L102)
- [User.js:58-60](file://models/User.js#L58-L60)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [users.js:563-592](file://routes/users.js#L563-L592)

### Address Management System
The address management system supports adding, updating, and deleting addresses with default selection logic. The following flowchart illustrates default address handling.

```mermaid
flowchart TD
Start(["Add/Update Address"]) --> CheckDefault["isDefault set?"]
CheckDefault --> |Yes| ClearOthers["Set all other addresses isDefault=false"]
CheckDefault --> |No| SkipClear["Skip clearing others"]
ClearOthers --> Save["Save user document"]
SkipClear --> Save
Save --> End(["Done"])
```

**Diagram sources**
- [users.js:138-144](file://routes/users.js#L138-L144)
- [users.js:172-182](file://routes/users.js#L172-L182)

**Section sources**
- [users.js:117-217](file://routes/users.js#L117-L217)

### Dealer Management Endpoints
Administrators can create and update dealer accounts with specific dealer information and status controls.

```mermaid
sequenceDiagram
participant Admin as "Admin Client"
participant UsersRoute as "Users Routes<br/>routes/users.js"
participant UserDoc as "User Model<br/>models/User.js"
Admin->>UsersRoute : POST /api/users/create-dealer
UsersRoute->>UserDoc : Create dealer with role=dealer
UserDoc-->>UsersRoute : Saved dealer
UsersRoute-->>Admin : { dealer, tempPassword }
Admin->>UsersRoute : PUT /api/users/dealer/ : userId
UsersRoute->>UserDoc : Update dealerInfo.discountRate and status
UserDoc-->>UsersRoute : Updated dealer
UsersRoute-->>Admin : { user }
```

**Diagram sources**
- [users.js:400-457](file://routes/users.js#L400-L457)
- [users.js:459-500](file://routes/users.js#L459-L500)

**Section sources**
- [users.js:400-500](file://routes/users.js#L400-L500)

### Frontend Authentication Context
The frontend authentication context manages user state, token storage, and API calls for registration, login, profile updates, and password changes.

```mermaid
sequenceDiagram
participant UI as "UI Components"
participant AuthCtx as "AuthContext<br/>client/src/contexts/AuthContext.js"
participant Axios as "Axios Defaults"
participant AuthRoute as "Auth Routes<br/>routes/auth.js"
UI->>AuthCtx : register({ email, password, ... })
AuthCtx->>Axios : Set Authorization header
AuthCtx->>AuthRoute : POST /api/auth/register
AuthRoute-->>AuthCtx : { token, user }
AuthCtx-->>UI : Update state with user and token
UI->>AuthCtx : login(email, password)
AuthCtx->>AuthRoute : POST /api/auth/login
AuthRoute-->>AuthCtx : { token, user }
AuthCtx-->>UI : Update state with user and token
UI->>AuthCtx : updateProfile(data)
AuthCtx->>AuthRoute : PUT /api/auth/profile
AuthRoute-->>AuthCtx : { user }
AuthCtx-->>UI : Update local user state
```

**Diagram sources**
- [AuthContext.js:56-63](file://client/src/contexts/AuthContext.js#L56-L63)
- [AuthContext.js:78-152](file://client/src/contexts/AuthContext.js#L78-L152)
- [auth.js:9-129](file://routes/auth.js#L9-L129)

**Section sources**
- [AuthContext.js:56-63](file://client/src/contexts/AuthContext.js#L56-L63)
- [AuthContext.js:78-152](file://client/src/contexts/AuthContext.js#L78-L152)
- [auth.js:9-129](file://routes/auth.js#L9-L129)

## Dependency Analysis
The User model depends on Mongoose for schema definition and bcrypt for password hashing. Authentication routes depend on the User model and JWT middleware. Admin routes depend on both user and admin middleware.

```mermaid
graph TB
M_User["models/User.js"]
R_Auth["routes/auth.js"]
R_Users["routes/users.js"]
MW_Auth["middleware/auth.js"]
MW_Admin["middleware/adminAuth.js"]
R_Auth --> M_User
R_Users --> M_User
R_Auth --> MW_Auth
R_Users --> MW_Auth
R_Users --> MW_Admin
```

**Diagram sources**
- [User.js:1-2](file://models/User.js#L1-L2)
- [auth.js:1-6](file://routes/auth.js#L1-L6)
- [users.js:1-7](file://routes/users.js#L1-L7)
- [auth.js:1-2](file://middleware/auth.js#L1-L2)
- [adminAuth.js:1-1](file://middleware/adminAuth.js#L1-L1)

**Section sources**
- [User.js:1-2](file://models/User.js#L1-L2)
- [auth.js:1-6](file://routes/auth.js#L1-L6)
- [users.js:1-7](file://routes/users.js#L1-L7)
- [auth.js:1-2](file://middleware/auth.js#L1-L2)
- [adminAuth.js:1-1](file://middleware/adminAuth.js#L1-L1)

## Performance Considerations
- Indexing Strategies
  - email: unique index (already enforced by schema)
  - role: consider indexing for admin queries filtering by role
  - createdAt: index for sorting and pagination
  - addresses._id: ensure ObjectId indexing for efficient address operations
- Query Patterns
  - Use select('-password') in middleware to avoid sending sensitive data
  - Populate only necessary fields in routes (e.g., order items)
- Caching
  - Consider caching frequently accessed user profiles with appropriate invalidation
- Security
  - Enforce minimum password length and complexity
  - Rate-limit authentication endpoints
  - Store only hashed passwords

## Troubleshooting Guide
Common issues and resolutions:
- Authentication Failures
  - Invalid token or missing Authorization header
  - User not found or inactive account
  - Verify token signature and expiration
- Registration Issues
  - Duplicate email addresses
  - Ensure email uniqueness before creation
- Address Management
  - Default address conflicts
  - Ensure only one default address per user
- Dealer Management
  - Non-admin users attempting dealer operations
  - Verify admin role before allowing dealer actions
- Password Changes
  - Current password mismatch
  - Validate old password before updating

**Section sources**
- [auth.js:8-27](file://middleware/auth.js#L8-L27)
- [auth.js:13-17](file://routes/auth.js#L13-L17)
- [users.js:138-144](file://routes/users.js#L138-L144)
- [adminAuth.js:7-9](file://middleware/adminAuth.js#L7-L9)
- [auth.js:94-98](file://routes/auth.js#L94-L98)

## Conclusion
The User model provides a robust foundation for customer, admin, and dealer roles with comprehensive address management, preferences, and security features. The authentication and authorization system ensures secure access control, while the embedded structures support flexible data organization. Proper indexing and validation further enhance performance and data integrity.