# User Management

<cite>
**Referenced Files in This Document**
- [User.js](file://models/User.js)
- [auth.js](file://routes/auth.js)
- [users.js](file://routes/users.js)
- [adminAuth.js](file://middleware/adminAuth.js)
- [auth.js](file://middleware/auth.js)
- [AuthContext.js](file://client/src/contexts/AuthContext.js)
- [Register.js](file://client/src/pages/Auth/Register.js)
- [Profile.js](file://client/src/pages/Profile.js)
- [UserManagement.js](file://client/src/pages/Admin/components/UserManagement.js)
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
This document describes the user management capabilities implemented in the application, focusing on customer and staff (admin and dealer) administration. It covers user registration and authentication, profile management, role-based access control, user search and filtering, bulk operations, account activation/deactivation, password management, and user activity monitoring. It also outlines user segmentation, permission management, and audit trail considerations, along with data protection and account security features.

## Project Structure
The user management system spans backend routes and models, middleware for authentication and authorization, and frontend contexts and pages for user interactions.

```mermaid
graph TB
subgraph "Backend"
A["routes/auth.js<br/>Authentication APIs"]
B["routes/users.js<br/>User & Admin APIs"]
C["middleware/auth.js<br/>JWT auth middleware"]
D["middleware/adminAuth.js<br/>Admin-only middleware"]
E["models/User.js<br/>User schema & hooks"]
end
subgraph "Frontend"
F["client/src/contexts/AuthContext.js<br/>Auth state & actions"]
G["client/src/pages/Auth/Register.js<br/>Registration UI"]
H["client/src/pages/Profile.js<br/>Customer profile & history"]
I["client/src/pages/Admin/components/UserManagement.js<br/>Admin user table UI"]
end
F --> A
F --> B
A --> E
B --> E
C --> A
D --> B
G --> A
H --> A
I --> B
```

**Diagram sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)
- [Profile.js:1-38](file://client/src/pages/Profile.js#L1-L38)
- [UserManagement.js:1-35](file://client/src/pages/Admin/components/UserManagement.js#L1-L35)

**Section sources**
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)
- [Profile.js:1-38](file://client/src/pages/Profile.js#L1-L38)
- [UserManagement.js:1-35](file://client/src/pages/Admin/components/UserManagement.js#L1-L35)

## Core Components
- Authentication and Authorization:
  - JWT-based authentication middleware validates tokens and ensures accounts are active.
  - Admin-only middleware restricts sensitive operations to administrators.
- User Model:
  - Defines schema for customers, admins, and dealers, including addresses, preferences, points, spending metrics, verification flags, and activity timestamps.
  - Pre-save hook hashes passwords; helper method compares passwords.
- Public Authentication APIs:
  - Registration endpoint checks email uniqueness and issues a signed JWT.
  - Login endpoint verifies credentials, checks account status, updates last login, and issues a JWT.
  - Profile retrieval and update endpoints for authenticated users.
  - Password change endpoint validates current password and persists a new one.
  - Address CRUD endpoints for managing saved addresses.
  - Order history and favorites endpoints for customer self-service.
- Admin User Management APIs:
  - List users with pagination, role filtering, and text search.
  - Retrieve user detail with order statistics aggregation.
  - Create dealer with temporary password generation and email notification simulation.
  - Update dealer-specific attributes and general attributes.
  - Toggle user activity status.
  - Delete user with safety checks against active orders.
  - Overview statistics by role and activity.

**Section sources**
- [auth.js:8-210](file://routes/auth.js#L8-L210)
- [users.js:11-594](file://routes/users.js#L11-L594)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:4-62](file://models/User.js#L4-L62)

## Architecture Overview
The system separates concerns across authentication, user management, and admin operations. Frontend uses a context provider to centralize authentication state and HTTP calls to backend endpoints. Backend enforces role-based access via middleware and applies data validation and sanitization at the route level.

```mermaid
sequenceDiagram
participant U as "User (Browser)"
participant FE as "AuthContext.js"
participant API as "routes/auth.js"
participant MW as "middleware/auth.js"
participant UM as "routes/users.js"
participant ADM as "middleware/adminAuth.js"
participant MD as "models/User.js"
U->>FE : "register(userData)"
FE->>API : "POST /api/auth/register"
API->>MD : "create User"
MD-->>API : "saved user"
API-->>FE : "{token, user}"
FE-->>U : "store token, set authenticated"
U->>FE : "login(email, password)"
FE->>API : "POST /api/auth/login"
API->>MD : "comparePassword()"
MD-->>API : "match result"
API-->>FE : "{token, user}"
FE->>API : "GET /api/auth/profile"
API->>MW : "verify token"
MW-->>API : "decoded user"
API-->>FE : "user profile"
FE->>UM : "GET /api/users/profile"
UM->>MW : "verify token"
MW-->>UM : "decoded user"
UM-->>FE : "user profile"
```

**Diagram sources**
- [AuthContext.js:78-124](file://client/src/contexts/AuthContext.js#L78-L124)
- [auth.js:8-102](file://routes/auth.js#L8-L102)
- [users.js:11-24](file://routes/users.js#L11-L24)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [User.js:52-60](file://models/User.js#L52-L60)

## Detailed Component Analysis

### User Registration Workflow
- Endpoint: POST /api/auth/register
- Behavior:
  - Validates email uniqueness.
  - Creates a new user document with plaintext password (pre-save hashing occurs).
  - Issues a signed JWT with expiration and returns user metadata excluding password.
- Frontend:
  - Registration form posts to the endpoint and stores the returned token in local storage and context.

```mermaid
sequenceDiagram
participant UI as "Register.js"
participant CTX as "AuthContext.js"
participant AUTH as "routes/auth.js"
participant DB as "models/User.js"
UI->>CTX : "register(userData)"
CTX->>AUTH : "POST /api/auth/register"
AUTH->>DB : "findOne(email)"
DB-->>AUTH : "existingUser?"
AUTH->>DB : "save(User)"
DB-->>AUTH : "hashed password via pre-save"
AUTH-->>CTX : "{token, user}"
CTX-->>UI : "success"
```

**Diagram sources**
- [Register.js:3-11](file://client/src/pages/Auth/Register.js#L3-L11)
- [AuthContext.js:78-100](file://client/src/contexts/AuthContext.js#L78-L100)
- [auth.js:8-51](file://routes/auth.js#L8-L51)
- [User.js:52-56](file://models/User.js#L52-L56)

**Section sources**
- [auth.js:8-51](file://routes/auth.js#L8-L51)
- [AuthContext.js:78-100](file://client/src/contexts/AuthContext.js#L78-L100)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)

### Login and Session Management
- Endpoint: POST /api/auth/login
- Behavior:
  - Finds user by email, compares password, checks account activity, updates last login, and issues JWT.
- Frontend:
  - On successful login, token is stored and attached to subsequent requests via Axios defaults.

```mermaid
sequenceDiagram
participant UI as "AuthContext.js"
participant AUTH as "routes/auth.js"
participant DB as "models/User.js"
UI->>AUTH : "POST /api/auth/login"
AUTH->>DB : "findOne(email)"
DB-->>AUTH : "user"
AUTH->>DB : "comparePassword()"
DB-->>AUTH : "match"
AUTH->>DB : "update lastLogin"
AUTH-->>UI : "{token, user}"
```

**Diagram sources**
- [AuthContext.js:102-124](file://client/src/contexts/AuthContext.js#L102-L124)
- [auth.js:53-102](file://routes/auth.js#L53-L102)
- [User.js:58-60](file://models/User.js#L58-L60)

**Section sources**
- [auth.js:53-102](file://routes/auth.js#L53-L102)
- [AuthContext.js:56-63](file://client/src/contexts/AuthContext.js#L56-L63)

### Profile Management (Customers)
- Endpoints:
  - GET /api/auth/profile and PUT /api/auth/profile for authenticated users.
  - POST/PUT/DELETE /api/auth/address for address management.
- Features:
  - Email uniqueness validation during profile update.
  - Default address handling and updates.
  - Order history retrieval with pagination and optional status filter.
  - Favorites management with toggle semantics.

```mermaid
sequenceDiagram
participant UI as "Profile.js"
participant CTX as "AuthContext.js"
participant AUTH as "routes/auth.js"
participant USERS as "routes/users.js"
participant DB as "models/User.js"
UI->>CTX : "loadUser()"
CTX->>AUTH : "GET /api/auth/verify"
AUTH->>DB : "findById(decoded.id)"
DB-->>AUTH : "user"
AUTH-->>CTX : "user"
UI->>CTX : "updateProfile(data)"
CTX->>AUTH : "PUT /api/auth/profile"
AUTH->>DB : "findOneAndUpdate(...)"
DB-->>AUTH : "updated user"
AUTH-->>CTX : "user"
```

**Diagram sources**
- [Profile.js:8-36](file://client/src/pages/Profile.js#L8-L36)
- [AuthContext.js:66-76](file://client/src/contexts/AuthContext.js#L66-L76)
- [AuthContext.js:132-152](file://client/src/contexts/AuthContext.js#L132-L152)
- [auth.js:104-129](file://routes/auth.js#L104-L129)
- [users.js:219-251](file://routes/users.js#L219-L251)

**Section sources**
- [auth.js:104-190](file://routes/auth.js#L104-L190)
- [users.js:116-217](file://routes/users.js#L116-L217)
- [Profile.js:1-38](file://client/src/pages/Profile.js#L1-L38)
- [AuthContext.js:132-152](file://client/src/contexts/AuthContext.js#L132-L152)

### Role-Based Access Control
- Admin-only routes:
  - GET /api/users (admin), GET /api/users/:userId (admin), POST /api/users/create-dealer (admin), PUT /api/users/dealer/:userId (admin), PUT /api/users/:userId/status (admin), DELETE /api/users/:userId (admin), GET /api/users/stats/overview (admin).
- Middleware:
  - auth.js validates JWT and active status.
  - adminAuth.js enforces admin role.

```mermaid
flowchart TD
Start(["Request to Admin Route"]) --> CheckAuth["Verify JWT<br/>middleware/auth.js"]
CheckAuth --> Active{"Account Active?"}
Active --> |No| Deny401["401 Unauthorized"]
Active --> |Yes| CheckRole["Check Role == admin<br/>middleware/adminAuth.js"]
CheckRole --> |No| Deny403["403 Forbidden"]
CheckRole --> |Yes| Proceed["Proceed to Handler"]
```

**Diagram sources**
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [users.js:324-398](file://routes/users.js#L324-L398)

**Section sources**
- [users.js:324-594](file://routes/users.js#L324-L594)
- [auth.js:4-28](file://middleware/auth.js#L4-L28)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### User Search, Filtering, and Pagination
- Admin listing supports:
  - Page and limit query parameters.
  - Role filter.
  - Text search across firstName, lastName, and email.
- Pagination metadata includes page, limit, total, and pages.

```mermaid
flowchart TD
Req["GET /api/users?role=&search=&page=&limit="] --> BuildFilter["Build MongoDB Filter"]
BuildFilter --> ApplySort["Sort by createdAt desc"]
ApplySort --> Paginate["Skip=(page-1)*limit<br/>Limit=limit"]
Paginate --> Count["Count total documents"]
Count --> Respond["Return users + pagination"]
```

**Diagram sources**
- [users.js:327-356](file://routes/users.js#L327-L356)

**Section sources**
- [users.js:324-361](file://routes/users.js#L324-L361)

### Account Activation/Deactivation and Deletion
- Toggle activity:
  - PUT /api/users/:userId/status updates isActive and updatedAt.
- Delete user:
  - DELETE /api/users/:userId prevents deletion if active orders exist; otherwise deletes the user.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant Users as "routes/users.js"
participant Orders as "models/Order.js"
participant DB as "models/User.js"
Admin->>Users : "PUT / : userId/status {isActive}"
Users->>DB : "findByIdAndUpdate(userId, {isActive, updatedAt})"
DB-->>Users : "updated user"
Users-->>Admin : "{user}"
Admin->>Users : "DELETE / : userId"
Users->>Orders : "count(active orders)"
Orders-->>Users : "count"
alt active orders > 0
Users-->>Admin : "400 cannot delete"
else
Users->>DB : "findByIdAndDelete(userId)"
DB-->>Users : "deleted"
Users-->>Admin : "{message}"
end
```

**Diagram sources**
- [users.js:502-560](file://routes/users.js#L502-L560)

**Section sources**
- [users.js:502-560](file://routes/users.js#L502-L560)

### Password Management
- Customer password change:
  - PUT /api/auth/change-password validates current password and sets a new hashed password.
- Dealer creation:
  - POST /api/users/create-dealer generates a temporary password, hashes it, and returns it in the response (for demonstration).

```mermaid
sequenceDiagram
participant UI as "AuthContext.js"
participant AUTH as "routes/auth.js"
participant DB as "models/User.js"
UI->>AUTH : "PUT /api/auth/change-password"
AUTH->>DB : "findById(req.user.id)"
DB-->>AUTH : "user"
AUTH->>DB : "comparePassword(current)"
DB-->>AUTH : "match"
AUTH->>DB : "hash(newPassword)"
DB-->>AUTH : "hashed"
AUTH-->>UI : "{message}"
```

**Diagram sources**
- [AuthContext.js:154-173](file://client/src/contexts/AuthContext.js#L154-L173)
- [auth.js:131-152](file://routes/auth.js#L131-L152)
- [User.js:58-60](file://models/User.js#L58-L60)

**Section sources**
- [auth.js:131-152](file://routes/auth.js#L131-L152)
- [users.js:400-457](file://routes/users.js#L400-L457)
- [AuthContext.js:154-173](file://client/src/contexts/AuthContext.js#L154-L173)

### User Activity Monitoring
- Last login timestamp is updated on successful login.
- Admin can view user order statistics per user via aggregation.
- Overview statistics include counts by role and activity.

```mermaid
sequenceDiagram
participant AUTH as "routes/auth.js"
participant DB as "models/User.js"
participant ADMIN as "routes/users.js"
AUTH->>DB : "findOne(email)"
DB-->>AUTH : "user"
AUTH->>DB : "comparePassword()"
DB-->>AUTH : "match"
AUTH->>DB : "update lastLogin"
DB-->>AUTH : "updated"
ADMIN->>DB : "aggregate orders by user"
DB-->>ADMIN : "stats"
```

**Diagram sources**
- [auth.js:75-77](file://routes/auth.js#L75-L77)
- [users.js:374-393](file://routes/users.js#L374-L393)

**Section sources**
- [auth.js:75-77](file://routes/auth.js#L75-L77)
- [users.js:363-398](file://routes/users.js#L363-L398)
- [users.js:562-592](file://routes/users.js#L562-L592)

### User Segmentation and Permission Management
- Roles:
  - customer, admin, dealer.
- Permissions:
  - Admin-only endpoints are protected by adminAuth middleware.
  - Dealers are created and managed via dedicated endpoints with role-specific fields.

```mermaid
classDiagram
class User {
+string email
+string role
+boolean isActive
+date lastLogin
}
class AdminAuth {
+ensureAdmin()
}
class Routes {
+GET /users
+GET /users/ : userId
+POST /users/create-dealer
+PUT /users/dealer/ : userId
+PUT /users/ : userId/status
+DELETE /users/ : userId
}
Routes --> AdminAuth : "requires"
Routes --> User : "reads/writes"
```

**Diagram sources**
- [User.js:4-10](file://models/User.js#L4-L10)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [users.js:324-594](file://routes/users.js#L324-L594)

**Section sources**
- [User.js:4-10](file://models/User.js#L4-L10)
- [users.js:324-594](file://routes/users.js#L324-L594)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)

### Audit Trail Functionality
- Available audit signals:
  - lastLogin timestamp on login.
  - createdAt timestamp on user creation.
  - updatedAt timestamp on profile updates and status toggles.
- Recommendations for enhanced audit trail:
  - Add dedicated audit log entries for sensitive operations (status change, deletion).
  - Store requester identity and IP for admin actions.
  - Maintain immutable operation records with timestamps and reasons.

**Section sources**
- [auth.js:75-77](file://routes/auth.js#L75-L77)
- [users.js:508-515](file://routes/users.js#L508-L515)
- [users.js:60-64](file://routes/users.js#L60-L64)

### Data Protection and Security
- Password hashing:
  - Pre-save hook hashes passwords before saving.
  - comparePassword helper method used for verification.
- Token-based authentication:
  - JWT secret configured via environment variable fallback.
  - Frontend attaches Authorization header automatically.
- Account security:
  - Active account check in auth middleware.
  - Admin-only endpoints prevent unauthorized access.
- GDPR considerations:
  - Remove PII from default JSON responses (password excluded).
  - Provide mechanisms for data portability and erasure (e.g., user deletion with safeguards).
  - Ensure encryption at rest and secure transmission (HTTPS).

**Section sources**
- [User.js:52-60](file://models/User.js#L52-L60)
- [auth.js:12-13](file://middleware/auth.js#L12-L13)
- [AuthContext.js:56-63](file://client/src/contexts/AuthContext.js#L56-L63)
- [users.js:502-560](file://routes/users.js#L502-L560)

## Dependency Analysis
- Backend dependencies:
  - routes/auth.js depends on models/User.js and middleware/auth.js.
  - routes/users.js depends on models/User.js, models/Order.js, middleware/auth.js, and middleware/adminAuth.js.
  - middleware/auth.js depends on models/User.js and JWT library.
  - middleware/adminAuth.js depends on request user object populated by auth middleware.
- Frontend dependencies:
  - client/src/contexts/AuthContext.js orchestrates API calls to backend endpoints and manages token lifecycle.
  - UI pages depend on AuthContext for authentication state and actions.

```mermaid
graph LR
FE["AuthContext.js"] --> RA["routes/auth.js"]
FE --> RU["routes/users.js"]
RA --> MU["models/User.js"]
RU --> MU
RA --> MA["middleware/auth.js"]
RU --> MA
RU --> AD["middleware/adminAuth.js"]
```

**Diagram sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)

**Section sources**
- [AuthContext.js:1-231](file://client/src/contexts/AuthContext.js#L1-L231)
- [auth.js:1-210](file://routes/auth.js#L1-L210)
- [users.js:1-594](file://routes/users.js#L1-L594)
- [auth.js:1-30](file://middleware/auth.js#L1-L30)
- [adminAuth.js:1-17](file://middleware/adminAuth.js#L1-L17)
- [User.js:1-62](file://models/User.js#L1-L62)

## Performance Considerations
- Indexing recommendations:
  - Ensure indexes on email, role, and createdAt for efficient filtering and sorting in user listings.
  - Consider compound indexes for frequent queries combining role and search terms.
- Pagination:
  - Use skip/limit appropriately; for large datasets, consider cursor-based pagination.
- Aggregation:
  - Keep aggregations minimal; avoid projecting unnecessary fields.
- Caching:
  - Cache frequently accessed user profiles for logged-in sessions.
- Network:
  - Attach Authorization header centrally to avoid redundant headers.

## Troubleshooting Guide
- Authentication failures:
  - Missing or invalid token leads to 401 in auth middleware.
  - Nonexistent user or inactive account triggers explicit messages.
- Authorization failures:
  - Non-admin attempts to access admin endpoints receive 403.
- Validation errors:
  - Registration: email uniqueness violations.
  - Profile update: email uniqueness violations.
  - Password change: current password mismatch.
- Admin operations:
  - Cannot delete user with active orders.
  - Status toggles require proper boolean payload.

**Section sources**
- [auth.js:8-21](file://middleware/auth.js#L8-L21)
- [adminAuth.js:3-9](file://middleware/adminAuth.js#L3-L9)
- [auth.js:13-17](file://routes/auth.js#L13-L17)
- [auth.js:81-98](file://routes/auth.js#L81-L98)
- [users.js:541-551](file://routes/users.js#L541-L551)
- [users.js:506-524](file://routes/users.js#L506-L524)

## Conclusion
The user management system provides robust authentication, role-based access control, and comprehensive administrative capabilities. It supports customer self-service (profile, addresses, orders, favorites) and admin operations (listing, filtering, activation/deactivation, deletion, statistics). Security is enforced via JWT, password hashing, and middleware guards. To further strengthen compliance and observability, consider implementing detailed audit logs, stronger session controls, and enhanced data protection measures aligned with GDPR.

## Appendices
- Example UI components:
  - Admin user table placeholder and registration form are present in the client codebase for future integration with backend endpoints.

**Section sources**
- [UserManagement.js:1-35](file://client/src/pages/Admin/components/UserManagement.js#L1-L35)
- [Register.js:1-13](file://client/src/pages/Auth/Register.js#L1-L13)