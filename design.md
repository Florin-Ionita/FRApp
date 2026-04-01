# Fundraising Management Application — Design Document

## Overview

A web application for managing fundraising campaigns. Companies donate to projects, each company has contact persons, and users can leave feedback about companies. The app tracks which project raised the most money and provides full CRUD, authentication, and reporting.

**This project extends the existing mobylab demo app. Reuse existing patterns (controllers, services, entities, auth) and add the fundraising-specific entities and pages on top.**

**Tech stack (locked to existing project):**
- **Backend:** Spring Boot 3.2.1, Java 17, Spring Data JPA, PostgreSQL 13.2, Spring Security + JWT (jjwt 0.11.5), Flyway, springdoc-openapi 2.5.0, MailTrap (SMTP — add `spring-boot-starter-mail`)
- **Frontend:** React 18.3.1, TypeScript 5.6.3, Vite 6.3.5, MUI 6.4.3, TailwindCSS 3.4.17, React Router DOM 7.6.0, React Hook Form 7.56.4 + Yup 1.6.1, Redux Toolkit 2.11.2 + React Redux 9.2.0, TanStack React Query 5.90.20, react-toastify 11.0.2, react-intl 8.1.1, jwt-decode 4.0.0, date-fns 4.1.0, FontAwesome, Sass, Vitest
- **Infrastructure:** Docker Compose (postgres:13.2-alpine), Maven

**Additional dependency needed (add to package.json):**
- `recharts` — for dashboard charts (BarChart, LineChart). Install: `npm install recharts`

---

## 1. Database entities

### 1.1 User *(extend existing demo entity)*
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated (matches existing demo entity) |
| username | String | not null (field is `username` in existing entity, not `name`) |
| email | String | not null, unique |
| password | String | not null, bcrypt-hashed |
| created_at | Timestamp | not null, default now |

### 1.2 Role *(reuse existing demo entity)*
| Column | Type | Constraints |
|--------|------|-------------|
| id | Integer | PK, sequence-generated (matches existing demo entity) |
| name | String | not null, unique — existing: ADMIN, USER; add: MANAGER, VIEWER |

### 1.3 user_roles (join table) *(exists in demo — V1__INIT.sql)*
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | UUID | FK → User |
| role_id | Integer | FK → Role |
| | | composite PK (user_id, role_id) |

### 1.4 Company *(NEW)*
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated (follow existing UUID pattern) |
| name | String | not null |
| industry | String | nullable |
| address | String | nullable |
| phone | String | nullable |
| website | String | nullable |
| created_at | Timestamp | not null, default now |

### 1.5 ContactPerson *(NEW)*
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated |
| company_id | UUID | FK → Company, not null |
| first_name | String | not null |
| last_name | String | not null |
| email | String | nullable |
| phone | String | nullable |
| position | String | nullable |

### 1.6 Project *(NEW)*
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated |
| name | String | not null |
| description | String | nullable, text |
| goal_amount | BigDecimal | not null, min 0 |
| start_date | LocalDate | not null |
| end_date | LocalDate | nullable |
| status | String | not null, enum: DRAFT, ACTIVE, COMPLETED, CANCELLED |
| manager_id | UUID | FK → User, nullable |
| created_at | Timestamp | not null, default now |

### 1.7 Donation *(NEW)*
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated |
| company_id | UUID | FK → Company, not null |
| project_id | UUID | FK → Project, not null |
| amount | BigDecimal | not null, min 0.01 |
| donation_date | LocalDate | not null |
| notes | String | nullable |
| created_at | Timestamp | not null, default now |

### 1.8 Feedback *(NEW)*
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated |
| company_id | UUID | FK → Company, not null |
| user_id | UUID | FK → User, not null |
| rating | Integer | not null, 1–5 |
| category | String | not null, enum: SERVICE, COMMUNICATION, RELIABILITY, OTHER |
| comment | String | nullable, text |
| would_recommend | Boolean | not null, default false |
| created_at | Timestamp | not null, default now |

---

## 2. Entity relationships

```
User ←——M:N——→ Role              (via user_roles join table)
User ——1:N——→ Feedback           (a user writes many feedbacks)
User ——1:N——→ Project            (a user manages many projects, optional)
Company ——1:N——→ ContactPerson   (a company has many contact persons)
Company ——1:N——→ Donation        (a company makes many donations)
Company ——1:N——→ Feedback        (a company receives many feedbacks)
Project ——1:N——→ Donation        (a project receives many donations)
```

### JPA annotations summary

- `User ↔ Role`: `@ManyToMany` with `@JoinTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"), inverseJoinColumns = @JoinColumn(name = "role_id"))`
- `Company → ContactPerson`: `@OneToMany(mappedBy = "company", cascade = CascadeType.ALL, orphanRemoval = true)`
- `Company → Donation`: `@OneToMany(mappedBy = "company")`
- `Company → Feedback`: `@OneToMany(mappedBy = "company")`
- `Project → Donation`: `@OneToMany(mappedBy = "project")`
- `Donation → Company`: `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "company_id")`
- `Donation → Project`: `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "project_id")`
- `Feedback → Company`: `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "company_id")`
- `Feedback → User`: `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id")`
- `Project → User (manager)`: `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "manager_id")`

**Important:** Use `FetchType.LAZY` on all `@ManyToOne` and `@OneToMany`. Never use `EntityManager` directly — use Spring Data JPA repository interfaces and JPQL for complex queries.

---

## 3. Roles and permissions

| Action | ADMIN | MANAGER | VIEWER |
|--------|-------|---------|--------|
| Manage users | ✅ | ❌ | ❌ |
| CRUD companies | ✅ | ✅ | ❌ |
| CRUD contact persons | ✅ | ✅ | ❌ |
| CRUD projects | ✅ | ✅ (own) | ❌ |
| CRUD donations | ✅ | ✅ | ❌ |
| Write feedback | ✅ | ✅ | ✅ |
| View all data | ✅ | ✅ | ✅ |
| View dashboard/stats | ✅ | ✅ | ✅ |

Default role on register: VIEWER. Admins can promote users to MANAGER or ADMIN.

---

## 4. Backend architecture

### 4.1 Package structure

Existing package: `com.mobylab.springbackend`. Add new packages alongside existing ones. The backend directory is **`springbackend-main/`**.

**Existing demo structure** (do NOT rename or restructure these):
```
com.mobylab.springbackend
├── AuthServerApplication.java       (main class — server runs on port 8090)
├── config/
│   ├── ApplicationInitializer.java  (CommandLineRunner — seeds default admin user)
│   ├── OpenApiConfig.java
│   └── security/                    (NOTE: security classes are in a subfolder)
│       ├── SecurityConfiguration.java
│       ├── JwtAuthenticationFilter.java
│       ├── JwtGenerator.java        (NOT JwtService — generates/validates JWT with HS512)
│       ├── JwtAuthEntryPoint.java
│       ├── CorsFilterConfiguration.java
│       └── CustomUserDetailsService.java
├── controller/
│   ├── AuthController.java          (/api/v1/auth/*)
│   ├── BookController.java          (/book/* — demo entity, keep as-is)
│   ├── RoleController.java          (/api/v1/role/*)
│   └── SecuredRestController.java   (marker interface for OpenAPI security)
├── entity/
│   ├── User.java                    (UUID PK, fields: username, email, password; M:N → Role)
│   ├── Role.java                    (Integer PK with sequence, field: name)
│   └── Book.java                    (UUID PK — demo entity, keep as-is)
├── exception/
│   ├── GlobalExceptionHandler.java  (@ControllerAdvice)
│   ├── BadRequestException.java
│   ├── InternalServerErrorException.java
│   └── ErrorObject.java            (response DTO with @JsonProperty)
├── repository/
│   ├── UserRepository.java          (existsUserByEmail, findUserByEmail)
│   ├── RoleRepository.java          (findRoleByName)
│   └── BookRepsoitory.java          (NOTE: typo in filename — keep as-is)
└── service/
    ├── AuthService.java             (register/login logic)
    ├── BookServie.java              (NOTE: typo in filename — keep as-is)
    ├── RoleService.java
    └── dto/                         (NOTE: DTOs live inside service/ package, not separate)
        ├── LoginDto.java            (email, password)
        ├── RegisterDto.java         (email, username, password)
        ├── LoginResponseDto.java    (@JsonProperty: access_token, token_type, expires_in)
        └── BookDto.java
```

**New packages to add** (follow existing patterns — classes use fluent setters, not records):
```
com.mobylab.springbackend
├── config/
│   └── MailConfig.java              (NEW — MailTrap SMTP configuration)
├── controller/                      (extend existing)
│   ├── CompanyController.java       (NEW)
│   ├── ContactPersonController.java (NEW)
│   ├── ProjectController.java       (NEW)
│   ├── DonationController.java      (NEW)
│   ├── FeedbackController.java      (NEW)
│   └── DashboardController.java     (NEW)
├── entity/                          (extend existing — all new entities use UUID PK)
│   ├── Company.java                 (NEW)
│   ├── ContactPerson.java           (NEW)
│   ├── Project.java                 (NEW)
│   ├── Donation.java                (NEW)
│   └── Feedback.java                (NEW)
├── enums/                           (NEW package)
│   ├── ProjectStatus.java           (DRAFT, ACTIVE, COMPLETED, CANCELLED)
│   └── FeedbackCategory.java        (SERVICE, COMMUNICATION, RELIABILITY, OTHER)
├── exception/                       (extend existing)
│   ├── ResourceNotFoundException.java (NEW → 404)
│   ├── DuplicateResourceException.java (NEW → 409)
│   └── ForbiddenException.java      (NEW → 403)
├── repository/                      (extend existing)
│   ├── CompanyRepository.java       (NEW)
│   ├── ContactPersonRepository.java (NEW)
│   ├── ProjectRepository.java       (NEW)
│   ├── DonationRepository.java      (NEW)
│   └── FeedbackRepository.java      (NEW)
├── service/                         (extend existing)
│   ├── CompanyService.java          (NEW)
│   ├── ContactPersonService.java    (NEW)
│   ├── ProjectService.java          (NEW)
│   ├── DonationService.java         (NEW)
│   ├── FeedbackService.java         (NEW)
│   ├── DashboardService.java        (NEW)
│   ├── EmailService.java            (NEW — MailTrap integration)
│   └── dto/                         (extend existing — follow fluent setter pattern, not Java records)
│       ├── CompanyDto.java          (NEW — request)
│       ├── CompanyResponseDto.java  (NEW — response with @JsonProperty)
│       ├── CompanyDetailResponseDto.java (NEW — includes contacts + total donated)
│       ├── ContactPersonDto.java    (NEW)
│       ├── ContactPersonResponseDto.java (NEW)
│       ├── ProjectDto.java          (NEW — request)
│       ├── ProjectResponseDto.java  (NEW)
│       ├── ProjectDetailResponseDto.java (NEW — includes total raised + donors list)
│       ├── DonationDto.java         (NEW — request)
│       ├── DonationResponseDto.java (NEW)
│       ├── FeedbackDto.java         (NEW — request)
│       ├── FeedbackResponseDto.java (NEW)
│       ├── DashboardResponseDto.java (NEW)
│       └── PageResponseDto.java     (NEW — generic wrapper for paginated results)
└── mapper/                          (NEW package — manual mapping, no MapStruct)
    ├── CompanyMapper.java           (NEW)
    ├── ProjectMapper.java           (NEW)
    ├── DonationMapper.java          (NEW)
    └── FeedbackMapper.java          (NEW)
```

### 4.2 Additional Maven dependency (add to pom.xml)

```xml
<!-- Email support for MailTrap notifications -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-mail</artifactId>
</dependency>
```

All other dependencies (JPA, Security, Flyway, PostgreSQL, springdoc 2.5.0, jjwt 0.11.5, jaxb-api, JUnit Jupiter) are already in the pom.xml.

### 4.3 API endpoints

#### Auth (existing demo — base path `/api/v1/auth`)
```
POST   /api/v1/auth/register      — register new user (public) — body: RegisterDto(email, username, password)
POST   /api/v1/auth/login         — login, returns JWT (public) — body: LoginDto(email, password)
GET    /api/v1/auth/token          — validate JWT token (authenticated) — returns user email
```
*Note: existing demo uses `/api/v1/auth/token` (not `/me`). Response is LoginResponseDto with @JsonProperty `access_token`, `token_type`, `expires_in`.*

#### Roles (existing demo — base path `/api/v1/role`)
```
POST   /api/v1/role/add            — add new roles (ADMIN only) — body: List<String>
```

#### Books (existing demo — base path `/book`)
```
GET    /book/getByAuthor?author=   — get books by author (USER/ADMIN)
POST   /book/addBook               — add new book (ADMIN only) — body: BookDto(title, author)
```
*Note: keep existing book endpoints as-is. They serve as the demo reference.*

#### Users (ADMIN only — NEW, extend from demo)
```
GET    /api/v1/users               — list users (paginated, searchable)
GET    /api/v1/users/{id}          — get user by id
PUT    /api/v1/users/{id}/roles    — update user roles
DELETE /api/v1/users/{id}          — delete user
```

#### Companies (ADMIN, MANAGER create/edit/delete; all view — NEW)
```
GET    /api/v1/companies           — list companies (paginated, search by name/industry)
GET    /api/v1/companies/{id}      — company detail (includes contacts, total donated, avg rating)
POST   /api/v1/companies           — create company
PUT    /api/v1/companies/{id}      — update company
DELETE /api/v1/companies/{id}      — delete company
```

#### Contact Persons (ADMIN, MANAGER — NEW)
```
GET    /api/v1/companies/{companyId}/contacts       — list contacts for company
GET    /api/v1/companies/{companyId}/contacts/{id}   — get contact
POST   /api/v1/companies/{companyId}/contacts        — add contact to company
PUT    /api/v1/companies/{companyId}/contacts/{id}    — update contact
DELETE /api/v1/companies/{companyId}/contacts/{id}    — delete contact
```

#### Projects (ADMIN full; MANAGER own projects; all view — NEW)
```
GET    /api/v1/projects            — list projects (paginated, search by name/status)
GET    /api/v1/projects/{id}       — project detail (total raised, list of donations, % of goal)
POST   /api/v1/projects            — create project
PUT    /api/v1/projects/{id}       — update project
DELETE /api/v1/projects/{id}       — delete project
GET    /api/v1/projects/top        — top projects by total raised (for dashboard)
```

#### Donations (ADMIN, MANAGER — NEW)
```
GET    /api/v1/donations           — list donations (paginated, filter by project/company/date range)
GET    /api/v1/donations/{id}      — get donation
POST   /api/v1/donations           — create donation → triggers email notification if threshold met
PUT    /api/v1/donations/{id}      — update donation
DELETE /api/v1/donations/{id}      — delete donation
GET    /api/v1/donations/by-project/{projectId}  — donations for a specific project
GET    /api/v1/donations/by-company/{companyId}  — donations from a specific company
```

#### Feedback (all authenticated users can write; all view — NEW)
```
GET    /api/v1/feedback                         — list all feedback (paginated)
GET    /api/v1/feedback/company/{companyId}      — feedback for a company
POST   /api/v1/feedback                         — submit feedback (includes created_at timestamp)
DELETE /api/v1/feedback/{id}                    — delete own feedback (or ADMIN)
```

#### Dashboard (all authenticated — NEW)
```
GET    /api/v1/dashboard/stats        — total projects, total raised, total companies, total donations count
GET    /api/v1/dashboard/top-projects — top 5 projects by amount raised
GET    /api/v1/dashboard/top-companies — top 5 companies by total donated
GET    /api/v1/dashboard/monthly-donations — donations aggregated by month (for chart)
```

### 4.4 DTOs — key structures

**Important:** The existing demo uses regular classes with fluent setter pattern (not Java records). Follow the same pattern for consistency. DTOs live in `service/dto/` package. Response DTOs use `@JsonProperty` for custom JSON field names.

```java
// === Existing demo DTOs (in service/dto/) ===
// LoginDto: email, password
// RegisterDto: email, username, password  (NOTE: field is "username" not "name")
// LoginResponseDto: @JsonProperty("access_token"), @JsonProperty("token_type"), @JsonProperty("expires_in")
// BookDto: title, author

// === New Request DTOs (add to service/dto/) ===
// Follow fluent setter pattern like existing DTOs

// CompanyDto
//   @NotBlank String name, String industry, String address, String phone, String website

// ProjectDto
//   @NotBlank String name, String description,
//   @NotNull @Positive BigDecimal goalAmount, @NotNull LocalDate startDate,
//   LocalDate endDate, @NotNull ProjectStatus status

// DonationDto
//   @NotNull UUID companyId, @NotNull UUID projectId,
//   @NotNull @Positive BigDecimal amount, @NotNull LocalDate donationDate, String notes

// FeedbackDto
//   @NotNull UUID companyId, @NotNull @Min(1) @Max(5) Integer rating,
//   @NotNull FeedbackCategory category, String comment, @NotNull Boolean wouldRecommend

// === Responses ===

// === New Response DTOs (use @JsonProperty for JSON field names, like LoginResponseDto) ===

// CompanyResponseDto
//   UUID id, String name, String industry, String address,
//   String phone, String website, BigDecimal totalDonated,
//   Double averageRating, Integer contactCount, Timestamp createdAt

// ProjectResponseDto
//   UUID id, String name, String description, BigDecimal goalAmount,
//   BigDecimal totalRaised, Double percentComplete, String status,
//   LocalDate startDate, LocalDate endDate, String managerName, Timestamp createdAt

// ProjectDetailResponseDto
//   (same as ProjectResponseDto + List<DonationResponseDto> donations)

// DonationResponseDto
//   UUID id, UUID companyId, String companyName,
//   UUID projectId, String projectName,
//   BigDecimal amount, LocalDate donationDate, String notes, Timestamp createdAt

// FeedbackResponseDto
//   UUID id, UUID companyId, String companyName,
//   UUID userId, String userName,
//   Integer rating, FeedbackCategory category,
//   String comment, Boolean wouldRecommend, Timestamp createdAt

// DashboardResponseDto
//   Long totalProjects, Long totalCompanies,
//   BigDecimal totalRaised, Long totalDonations,
//   List<TopProjectDto> topProjects, List<TopCompanyDto> topCompanies,
//   List<MonthlyDonationDto> monthlyDonations

// PageResponseDto<T>
//   List<T> content, int page, int size, long totalElements, int totalPages
```

### 4.5 JPQL queries (in repositories)

```java
// ProjectRepository
@Query("SELECT p.id, p.name, COALESCE(SUM(d.amount), 0) as total " +
       "FROM Project p LEFT JOIN p.donations d " +
       "GROUP BY p.id, p.name ORDER BY total DESC")
List<Object[]> findTopProjectsByDonations(Pageable pageable);

// CompanyRepository
@Query("SELECT c FROM Company c WHERE " +
       "LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
       "LOWER(c.industry) LIKE LOWER(CONCAT('%', :search, '%'))")
Page<Company> searchCompanies(@Param("search") String search, Pageable pageable);

// DonationRepository
@Query("SELECT FUNCTION('DATE_TRUNC', 'month', d.donationDate) as month, " +
       "SUM(d.amount) as total FROM Donation d " +
       "WHERE d.donationDate BETWEEN :start AND :end " +
       "GROUP BY FUNCTION('DATE_TRUNC', 'month', d.donationDate) " +
       "ORDER BY month")
List<Object[]> findMonthlyDonations(@Param("start") LocalDate start, @Param("end") LocalDate end);

// FeedbackRepository
@Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.company.id = :companyId")
Double findAverageRatingByCompanyId(@Param("companyId") UUID companyId);
```

### 4.6 Email notification (MailTrap)

**Trigger:** When a new donation is created and the project surpasses 50% of its goal, send an email to the project manager.

```
Subject: "Project '{projectName}' passed 50% of goal!"
Body: "Company {companyName} donated {amount}. Total raised: {totalRaised}/{goalAmount} ({percent}%)."
```

**Config** (add to existing `application.yml` — note: existing config uses YAML format, server port 8090, schema `"project"`, Flyway enabled):
```yaml
spring:
  mail:
    host: sandbox.smtp.mailtrap.io
    port: 2525
    username: ${MAILTRAP_USERNAME}
    password: ${MAILTRAP_PASSWORD}
    properties:
      mail.smtp.auth: true
      mail.smtp.starttls.enable: true
```

**Existing application.yml key settings** (for reference — already configured):
- `server.port: 8090`
- `spring.datasource.url: jdbc:postgresql://localhost:5432/postgres`
- `spring.jpa.properties.hibernate.default_schema: "project"`
- `spring.flyway.enabled: true` with baseline-on-migrate
- JWT TTL: 3600000ms, algorithm: HS512
- CORS currently allows `http://localhost:4200` — **update to also allow `http://localhost:3000`** (the Vite dev server port)
- Default admin credentials from config: admin/admin@admin.com/admin

### 4.7 Error handling

`GlobalExceptionHandler` with `@ControllerAdvice`:

| Exception | HTTP Code | When |
|-----------|-----------|------|
| ResourceNotFoundException | 404 | Entity not found by ID |
| DuplicateResourceException | 409 | Email already registered, company name duplicate |
| MethodArgumentNotValidException | 400 | DTO validation fails (@Valid) |
| AccessDeniedException | 403 | Wrong role for action |
| UnauthorizedException | 401 | Invalid/expired JWT |
| Exception (generic) | 500 | Unexpected server error |

Response format:
```json
{
  "status": 404,
  "error": "Not Found",
  "message": "Company with id 42 not found",
  "timestamp": "2026-03-24T10:30:00Z"
}
```

### 4.8 Database migrations (Flyway)

Add new migration files alongside existing demo migrations. Use the next available version numbers.

Existing migrations are in `src/main/resources/db/migration/`. All tables use schema `"project"`.

```
resources/db/migration/
├── V1__INIT.sql                     (existing — creates schema "project", users, roles, user_role tables; seeds ADMIN(1) and USER(2) roles)
├── V2__CREATE_BOOK.sql              (existing — creates book table with UUID PK)
├── V3__create_companies.sql         (NEW — UUID PK, in schema "project")
├── V4__create_contact_persons.sql   (NEW — UUID PK, FK to companies)
├── V5__create_projects.sql          (NEW — UUID PK, FK to users for manager_id)
├── V6__create_donations.sql         (NEW — UUID PK, FK to companies + projects)
├── V7__create_feedback.sql          (NEW — UUID PK, FK to companies + users)
├── V8__seed_roles_update.sql        (ADD MANAGER(3) and VIEWER(4) roles to roles table)
└── V9__seed_sample_data.sql         (optional: sample data for demo)
```

**Important:** All new tables must be created in schema `"project"` (set via `spring.jpa.properties.hibernate.default_schema` in application.yml). Use `UUID` type for primary keys to match existing entity pattern.

---

## 5. Frontend architecture

The frontend directory is **`reactfrontend-main/`**. It uses a **three-layer architecture** with TypeScript path aliases: `@application/*`, `@infrastructure/*`, `@presentation/*`.

### 5.1 Key libraries and how to use them

| Library | Version | Purpose |
|---------|---------|---------|
| MUI (`@mui/material`) | 6.4.3 | UI components: Table, Dialog, Button, TextField, Select, Radio, Checkbox, Snackbar, AppBar, Drawer |
| TailwindCSS | 3.4.17 | Utility classes for layout/spacing alongside MUI components |
| Material-Tailwind | 2.1.9 | Tailwind wrapper for Material Design components |
| Emotion (`@emotion/react`, `@emotion/styled`) | 11.14.x | CSS-in-JS (used alongside MUI) |
| Sass | 1.97.3 | Custom SCSS in `presentation/assets/styles/` |
| React Hook Form + Yup | 7.56.4 + 1.6.1 | All forms — uses **controller pattern** (separate `.controller.ts` files with custom hooks) |
| Redux Toolkit | 2.11.2 | Global state: **profileSlice** (token, userId, name, email, exp, loggedIn) |
| TanStack React Query | 5.90.20 | Server state: all API data fetching, caching, mutations with `useQuery` / `useMutation` |
| React Router DOM | 7.6.0 | Routing via `AppRoute` enum — uses `BrowserRouter` |
| react-toastify | 11.0.2 | Success/error notifications on CRUD operations (via `ToastNotifier` component) |
| jwt-decode | 4.0.0 | Decode JWT to extract user info, exp time (used in profileSlice `setToken` action) |
| date-fns | 4.1.0 | Date formatting in tables and forms |
| react-intl | 8.1.1 | i18n support (Romanian + English) — managed by **LanguageContextProvider** (Context API, not Redux) |
| FontAwesome (`@fortawesome/react-fontawesome`) | 3.1.1 | Icons alongside MUI icons |
| Headless UI (`@headlessui/react`) | 2.2.9 | Headless UI components |
| Lodash | 4.17.23 | Utility functions (debounce for search) |
| Recharts | (add) | Dashboard charts — `npm install recharts` |

### 5.2 Page structure and routing

Existing demo uses `AppRoute` enum in `src/routes.ts`. Extend it with new routes. Existing routes:
```typescript
// Existing in routes.ts (keep these):
enum AppRoute {
  Index = "/",            // HomePage
  Login = "/login",       // LoginPage
  Users = "/users",       // UsersPage (admin only — demo)
  UserFiles = "/user-files", // UserFilesPage (admin only — demo)
}
```

Add new routes:
```
/                         → redirect to /dashboard (change Index behavior)
/login                    → LoginPage (existing — public)
/register                 → RegisterPage (NEW — public)
/dashboard                → DashboardPage (NEW — authenticated)
/companies                → CompaniesPage (NEW — paginated, searchable) ★
/companies/:id            → CompanyDetailPage (NEW — contacts, donations, feedback)
/projects                 → ProjectsPage (NEW — paginated, searchable) ★
/projects/:id             → ProjectDetailPage (NEW — donations list, progress bar)
/donations                → DonationsPage (NEW — paginated, filterable)
/feedback                 → FeedbackPage (NEW — form page)
/admin/users              → AdminUsersPage (extend existing UsersPage)
```

★ = the two required paginated table pages

Routes are conditionally rendered in `App.tsx` based on user role via `useOwnUserHasRole` hook.

### 5.3 NavBar items (5+ items, beyond the 3 required)

Extend existing `Navbar.tsx` in `presentation/layouts/WebsiteLayout/`. Existing navbar has language selector (`NavbarLanguageSelector`) and logout.

1. Dashboard
2. Companies
3. Projects
4. Donations
5. Feedback (form)
6. Admin (conditionally shown for ADMIN role — via `useOwnUserHasRole` hook)

Use MUI `AppBar` + `Drawer` for navigation. Show/hide items based on role from Redux profile state.

### 5.4 Component tree

Follows the existing three-layer architecture. Form components use the **controller pattern** (`.controller.ts` files with custom hooks that return state + actions). Existing demo components to reference: `LoginForm.tsx` + `LoginForm.controller.ts`, `UserAddForm.tsx` + `UserAddForm.controller.ts`.

```
src/
├── application/                         (business logic, state, contexts)
│   ├── store.ts                         (existing — Redux store with useAppDispatch/useAppSelector)
│   ├── state-slices/
│   │   ├── profile/profileSlice.ts      (existing — loggedIn, token, userId, name, email, exp)
│   │   └── testForm/testFormSlice.ts    (existing demo — keep as-is)
│   └── context/
│       └── LanguageContextProvider/     (existing — Romanian/English via reducer + Context API)
│
├── infrastructure/                      (API calls, hooks, utilities)
│   ├── apis/
│   │   ├── client/                      (existing — OpenAPI-generated TypeScript-Fetch client)
│   │   │   ├── apis/                    (AuthorizationApi, UserApi, UserFileApi — extend with new)
│   │   │   └── models/                  (generated TS interfaces for all DTOs)
│   │   └── api-management/             (existing — React Query hooks wrapping the generated client)
│   │       ├── authentication.ts        (existing — useLogin mutation)
│   │       ├── user.ts                  (existing — useGetUsers, useGetUser, useAddUser, useDeleteUser)
│   │       ├── userFile.ts              (existing — useGetUserFiles, useAddUserFile, useDownloadUserFile)
│   │       ├── company.ts              (NEW — useGetCompanies, useCreateCompany, useUpdateCompany, useDeleteCompany)
│   │       ├── project.ts              (NEW — useGetProjects, useCreateProject, etc.)
│   │       ├── donation.ts             (NEW — useGetDonations, useCreateDonation, etc.)
│   │       ├── feedback.ts             (NEW — useGetFeedback, useSubmitFeedback, etc.)
│   │       └── dashboard.ts            (NEW — useGetDashboardStats, useGetTopProjects, etc.)
│   └── hooks/
│       ├── useOwnUser.ts               (existing — fetch current user data)
│       ├── useAppRouter.ts             (existing — redirectToHome, redirectToUsers, navigate)
│       └── useDebounce.ts              (existing — debouncing utility)
│
└── presentation/                        (UI components, layouts, pages, styling)
    ├── layouts/
    │   └── WebsiteLayout/
    │       ├── WebsiteLayout.tsx         (existing — wraps Navbar + MainContent + Footer)
    │       ├── Navbar.tsx               (existing — extend with new nav items)
    │       ├── MainContent.tsx          (existing)
    │       └── Footer.tsx               (existing)
    ├── pages/
    │   ├── HomePage.tsx                 (existing — change to redirect to /dashboard)
    │   ├── LoginPage.tsx                (existing — keep as-is)
    │   ├── RegisterPage.tsx             (NEW)
    │   ├── DashboardPage.tsx            (NEW)
    │   │   ├── StatsCards (MUI Card — total projects, companies, raised, donations)
    │   │   ├── TopProjectsChart (Recharts BarChart)
    │   │   ├── MonthlyDonationsChart (Recharts LineChart)
    │   │   └── TopCompaniesTable (MUI Table)
    │   ├── CompaniesPage.tsx            (NEW)
    │   │   ├── SearchBar (MUI TextField with debounce via useDebounce)
    │   │   ├── CompaniesTable (MUI Table — name, industry, phone, total donated — 4+ cols)
    │   │   ├── Pagination (MUI TablePagination)
    │   │   ├── AddCompanyDialog (MUI Dialog + React Hook Form — use controller pattern)
    │   │   ├── EditCompanyDialog (MUI Dialog + React Hook Form — use controller pattern)
    │   │   └── DeleteConfirmDialog (MUI Dialog)
    │   ├── CompanyDetailPage.tsx         (NEW)
    │   │   ├── CompanyInfo (MUI Card)
    │   │   ├── ContactPersonsList (MUI Table with inline add/edit/delete)
    │   │   ├── DonationsToCompany list
    │   │   └── FeedbackList
    │   ├── ProjectsPage.tsx             (NEW)
    │   │   ├── SearchBar (MUI TextField with debounce)
    │   │   ├── ProjectsTable (MUI Table — name, goal, total raised, status — 4+ cols)
    │   │   ├── Pagination (MUI TablePagination)
    │   │   ├── AddProjectDialog + controller
    │   │   ├── EditProjectDialog + controller
    │   │   └── DeleteConfirmDialog
    │   ├── ProjectDetailPage.tsx         (NEW)
    │   │   ├── ProjectInfo + ProgressBar (MUI LinearProgress)
    │   │   └── DonationsList
    │   ├── DonationsPage.tsx             (NEW)
    │   │   ├── DonationsTable (MUI Table — company, project, amount, date — 4+ cols)
    │   │   ├── FilterBar (MUI Select for project/company filter + date range)
    │   │   ├── Pagination (MUI TablePagination)
    │   │   └── AddDonationDialog + controller
    │   ├── FeedbackPage.tsx              (NEW — the required feedback form)
    │   │   ├── FeedbackForm.tsx + FeedbackForm.controller.ts (controller pattern)
    │   │   ├── CompanySelect (MUI Select — cerința: select)
    │   │   ├── CategorySelect (MUI Select — SERVICE, COMMUNICATION, RELIABILITY, OTHER)
    │   │   ├── RatingRadioGroup (MUI RadioGroup 1–5 — cerința: radio)
    │   │   ├── WouldRecommendCheckbox (MUI Checkbox — cerința: checkbox)
    │   │   └── CommentTextField (MUI TextField multiline — cerința: text area)
    │   ├── UsersPage.tsx                (existing demo — extend for admin user management)
    │   └── UserFilesPage.tsx            (existing demo — keep as-is)
    ├── components/
    │   ├── forms/                       (existing pattern — each form has .tsx + .controller.ts)
    │   │   ├── Login/                   (existing — LoginForm.tsx + LoginForm.controller.ts)
    │   │   ├── Register/               (NEW — RegisterForm.tsx + RegisterForm.controller.ts)
    │   │   ├── Company/                (NEW — CompanyAddForm + CompanyEditForm + controllers)
    │   │   ├── Project/                (NEW — ProjectAddForm + ProjectEditForm + controllers)
    │   │   ├── Donation/               (NEW — DonationAddForm + controller)
    │   │   └── Feedback/               (NEW — FeedbackForm + controller)
    │   └── ui/
    │       ├── AppIntlProvider/         (existing — i18n wrapper)
    │       ├── ContentCard/             (existing — reusable card)
    │       ├── DataTable/               (existing — extend for new entities)
    │       ├── LoadingDisplay/          (existing — loading/error states)
    │       ├── ToastNotifier/           (existing — toast notifications)
    │       ├── Seo/                     (existing — meta tags)
    │       ├── ProtectedRoute/         (NEW — checks JWT from Redux profileSlice + decoded role)
    │       ├── ConfirmDialog/          (NEW — reusable MUI Dialog for delete confirmation)
    │       └── FormDialog/             (NEW — reusable MUI Dialog wrapper for add/edit forms)
    └── assets/styles/                   (existing — SCSS files + Tailwind directives)
```

### 5.5 Redux slices and context

**Existing profileSlice** (`application/state-slices/profile/profileSlice.ts`):
```typescript
// Already exists — extend to include roles array
interface ProfileState {
  loggedIn: boolean;
  token: string | null;
  userId: string | null;   // UUID as string
  name: string | null;
  email: string | null;
  exp: number | null;       // JWT expiration timestamp
  roles: string[];          // ADD THIS — decoded from JWT via jwt-decode
}
// Existing actions: setToken(token) — decodes JWT + stores in localStorage, resetProfile() — clears state + localStorage
// On login: dispatch setToken(token) → JWT decoded → state populated → roles extracted
```

**Existing LanguageContextProvider** (`application/context/LanguageContextProvider/`):
```typescript
// Already exists — manages Romanian/English via Context API (NOT Redux)
// Reducer-based: setRomanianLanguage, setEnglishLanguage
// Hooks: useLanguageState(), useLanguageAPI()
// Used by NavbarLanguageSelector component
```

**Existing store** (`application/store.ts`):
```typescript
// Exports: useAppDispatch(), useAppSelector(), AppState, AppDispatch
// Configured with profileSlice + testFormSlice reducers
```

**NOTE:** Language state is managed via Context API, NOT Redux. Do NOT create a uiSlice for language. The existing pattern should be followed.

### 5.6 TanStack React Query — data fetching pattern

The existing demo uses an **OpenAPI-generated TypeScript-Fetch client** (in `infrastructure/apis/client/`). API management hooks in `infrastructure/apis/api-management/` wrap this generated client with React Query.

**Existing pattern** (follow this for new entities):
```typescript
// infrastructure/apis/api-management/company.ts (NEW — follow pattern from user.ts)
// The generated client provides typed API classes (e.g., CompanyApi)
// Configuration injects the JWT access token from localStorage

import { CompanyApi, Configuration } from "../client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Configuration with auth token injection (existing pattern)
const getConfig = () => new Configuration({
  basePath: import.meta.env.VITE_APP_API_BASE_URL,  // http://localhost:5000 from .env
  accessToken: localStorage.getItem("token") ?? undefined,
});

export const useGetCompanies = (page: number, size: number, search: string) => {
  return useQuery({
    queryKey: ['companies', page, size, search],
    queryFn: () => new CompanyApi(getConfig()).getCompanies({ page, size, search }),
  });
};

export const useCreateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CompanyRequest) => new CompanyApi(getConfig()).createCompany({ companyRequest: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company created successfully');  // react-toastify
    },
    onError: (err) => toast.error('Error creating company'),
  });
};
```

**Important:** After adding new backend endpoints, regenerate the OpenAPI client:
```bash
cd reactfrontend-main
npx openapi-generator-cli generate -i http://localhost:5000/openapi/v1.json -g typescript-fetch -o src/infrastructure/apis/client
```
This auto-generates typed API classes and model interfaces for all new endpoints.

**Existing hooks to reference:**
- `infrastructure/apis/api-management/authentication.ts` — `useLogin()` mutation
- `infrastructure/apis/api-management/user.ts` — `useGetUsers()`, `useGetUser()`, `useAddUser()`, `useDeleteUser()`
- `infrastructure/hooks/useOwnUser.ts` — fetches current user data
- `infrastructure/hooks/useDebounce.ts` — debouncing for search inputs

### 5.7 Provider chain and entry point

**Existing provider chain** in `main.tsx` (do NOT change the order):
```
React.StrictMode
  → MUI CssBaseline + StyledEngineProvider
    → Redux Provider (store)
      → LanguageContextProvider
        → React Query QueryClientProvider
          → BrowserRouter
            → App
```

**Frontend .env** (existing — update `VITE_APP_API_BASE_URL` if needed):
```
VITE_DEFAULT_LOCALE=ro
VITE_APP_TITLE=MobyLab Web App
VITE_APP_API_BASE_URL=http://localhost:5000
```
**Note:** The backend runs on port 8090. The `.env` currently points to port 5000 — this may need to be updated to `http://localhost:8090`, or a proxy may be configured. Verify which port is correct for your setup.

### 5.7b Feedback form — field mapping to requirements

| Requirement | Field | Component |
|-------------|-------|-----------|
| Select | Company to review | MUI `<Select>` populated via `useQuery(['companies'])` |
| Radio buttons | Rating (1–5) | MUI `<RadioGroup>` with 5 `<FormControlLabel>` |
| Checkbox | Would recommend? | MUI `<Checkbox>` with `<FormControlLabel>` |
| Text area | Comment | MUI `<TextField multiline rows={4}>` |
| Extra (select) | Feedback category | MUI `<Select>` with SERVICE, COMMUNICATION, RELIABILITY, OTHER |

All fields controlled by React Hook Form with `@hookform/resolvers/yup` for validation.

### 5.8 Auth flow (frontend)

Uses existing demo auth flow. Key action names differ from typical conventions:

1. Register → POST `/api/v1/auth/register` (via useMutation) → toast success → redirect to /login
2. Login → POST `/api/v1/auth/login` (via existing `useLogin()` hook) → dispatch **`setToken(token)`** to Redux profileSlice → JWT decoded with `jwt-decode` → `loggedIn`, `userId`, `name`, `email`, `exp` populated → token stored in localStorage → redirect to /dashboard
3. Every API call: OpenAPI-generated client `Configuration` reads token from localStorage, adds `Authorization: Bearer <token>` header. Existing `useInterceptor()` hook handles request/response interception.
4. On 401 response → dispatch **`resetProfile()`** → clear localStorage → redirect to /login
5. `ProtectedRoute` component (NEW): reads `loggedIn` + roles from Redux profileSlice → redirect to /login if not authenticated → redirect to /dashboard if insufficient role. Use existing `useOwnUserHasRole()` hook for role checks.

**Important action names:** `setToken` (not `setCredentials`), `resetProfile` (not `logout`). These are the actual Redux action names in the existing profileSlice.

### 5.9 Reusable DataTable props

The existing demo has a `DataTable` component in `presentation/components/ui/DataTable/`. Extend it or create a new version with these props:

```typescript
interface DataTableProps<T> {
  columns: {
    header: string;
    accessor: keyof T | ((row: T) => React.ReactNode);
    align?: 'left' | 'center' | 'right';
  }[];
  queryKey: string[];                           // TanStack Query key
  fetchFn: (page: number, size: number, search: string) => Promise<PageResponse<T>>;
  searchPlaceholder?: string;
  onAdd?: () => void;                           // open add dialog
  onEdit?: (item: T) => void;                   // open edit dialog
  onDelete?: (item: T) => void;                 // open confirm dialog
  actions?: boolean;                            // show edit/delete action column
}
```

Built with MUI `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `TablePagination`, and `TextField` for search. Follow existing DataTable + controller patterns.

---

## 6. Bonus features

### 6.1 Containerization (Docker)

Existing `docker-compose.yml` is in `springbackend-main/` and already has PostgreSQL (postgres:13.2, credentials: postgres/postgres/postgres, volume: mobylab-app-db-vol). Extend it to include the backend and frontend:

```yaml
# docker-compose.yml (extended from existing in springbackend-main/)
version: "3.8"
services:
  mobylab-app-db:
    image: postgres:13.2-alpine
    ports:
      - 5432:5432
    environment:
      POSTGRES_USER: postgres
      POSTGRES_DB: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - mobylab-app-db-vol:/var/lib/postgresql/data

  backend:
    build:
      context: ./springbackend-main
      dockerfile: Dockerfile
    depends_on:
      - mobylab-app-db
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://mobylab-app-db:5432/postgres
      SPRING_DATASOURCE_USERNAME: postgres
      SPRING_DATASOURCE_PASSWORD: postgres
      MAILTRAP_USERNAME: ${MAILTRAP_USERNAME}
      MAILTRAP_PASSWORD: ${MAILTRAP_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "8090:8090"

  frontend:
    build:
      context: ./reactfrontend-main
      dockerfile: Dockerfile
    depends_on:
      - backend
    ports:
      - "3000:80"

volumes:
  mobylab-app-db-vol:
```

**Backend Dockerfile** (in `springbackend-main/`):
```dockerfile
FROM eclipse-temurin:17-jdk-alpine AS build
WORKDIR /app
COPY . .
RUN ./mvnw package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8090
ENTRYPOINT ["java", "-jar", "app.jar"]
```

**Frontend Dockerfile** (in `reactfrontend-main/`):
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

### 6.2 CI/CD (GitHub Actions)

```yaml
# .github/workflows/ci.yml
name: CI/CD
on: [push, pull_request]
jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { java-version: '17', distribution: 'temurin' }
      - run: cd springbackend-main && ./mvnw verify

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd reactfrontend-main && npm ci && npm test && npm run build
```

### 6.3 Unit testing

**Backend (JUnit Jupiter + Mockito — already in pom.xml):**
- Service layer tests: mock repositories with `@Mock` / `@InjectMocks`, test business logic
- Controller tests: `@WebMvcTest` with `MockMvc`
- Min 2–3 tests per service (happy path + error case)

**Frontend (Vitest — already configured in project):**
- Add `@testing-library/react` and `@testing-library/jest-dom` as devDependencies
- Component render tests
- Form validation tests (React Hook Form + Yup schemas)
- API integration tests with MSW (Mock Service Worker)

### 6.4 Swagger / OpenAPI

Already in pom.xml: `springdoc-openapi-starter-webmvc-ui 2.5.0`. Swagger UI auto-available at `/swagger-ui.html`. Add `@Tag`, `@Operation`, `@ApiResponse` annotations on controllers.

### 6.5 Dashboard with statistics

Dashboard page shows:
- 4 stat cards (MUI Card): total projects, total companies, total raised (RON), total donations
- Bar chart: top 5 projects by amount raised (Recharts `<BarChart>`)
- Line chart: monthly donation totals over time (Recharts `<LineChart>`)
- Small table: top 5 donating companies (MUI Table)

All data fetched via TanStack Query from `/api/v1/dashboard/*` endpoints.

---

## 7. Requirements coverage checklist

### Backend (31 points)
- [x] 5+ entities (7 entities: User, Role, Company, ContactPerson, Project, Donation, Feedback) — 3p
- [x] All relationship types (1:N, M:N) — 3p
- [x] JPA annotations for relationships — 3p
- [x] JWT auth with roles (ADMIN, MANAGER, VIEWER) via jjwt 0.11.5 — 3p
- [x] Controller authorization (@PreAuthorize) — 3p
- [x] CRUD controllers (5 controllers, each with GET/POST/PUT/DELETE) — 4p
- [x] Error handling (GlobalExceptionHandler, proper HTTP codes) — 3p
- [x] DTOs for all request/response (Java records) — 5p
- [x] Email notification via MailTrap (on donation threshold) — 3p
- [x] Flyway migrations (already in pom) — (requirement for Spring)
- [x] OpenAPI/Swagger (springdoc 2.5.0, already in pom) — (requirement for Spring)

### Frontend (29 points)
- [x] Register form (username, email, password, confirm — React Hook Form + Yup + MUI) — 4p
- [x] NavBar with 5+ pages (MUI AppBar + Drawer) — 4p
- [x] Two paginated tables (Companies, Projects) with 4+ columns each (MUI Table) — 4p
- [x] Search on tables (MUI TextField + lodash debounce) — 3p
- [x] Pagination (MUI TablePagination) — 2p
- [x] Add entry (both tables — MUI Dialog + React Hook Form) — 2p
- [x] Edit entry (both tables) — 2p
- [x] Delete entry (both tables) — 2p
- [x] Delete confirmation dialog (MUI Dialog) — 2p
- [x] Feedback form (MUI Select + RadioGroup + Checkbox + TextField multiline) — 5p

### Bonus (up to 10 points)
- [x] Docker containerization (extend existing docker-compose) — bonus
- [x] CI/CD with GitHub Actions — bonus
- [x] Unit testing (JUnit Jupiter + Mockito backend, Vitest frontend) — bonus
- [x] Dashboard with Recharts charts — bonus
- [x] Swagger/OpenAPI integration (springdoc 2.5.0, already in pom) — bonus
- [x] Flyway database migrations (already in pom) — bonus
- [x] i18n with react-intl (Romanian + English) — bonus
- [x] Early presentation (week 9) — 5p bonus (scaled to score)

**Total possible: 60 base + 10 bonus = 70 points**

---

## 8. Implementation order (suggested for Claude Code)

**Important:** This project extends the existing mobylab demo app. Do NOT create a new project from scratch. Instead, add new entities, controllers, services, and pages alongside the existing ones. Reuse existing auth, JWT, security config, and demo patterns.

### Phase 1: Backend foundation (in `springbackend-main/`)
1. Add `spring-boot-starter-mail` to `pom.xml`
2. Create new entities (Company, ContactPerson, Project, Donation, Feedback) with JPA annotations — follow existing `User.java`/`Book.java` patterns (UUID PK, fluent setters)
3. Add Flyway migration scripts `V3` through `V9` in `src/main/resources/db/migration/` — all in schema `"project"`
4. Create repositories with JPQL queries
5. Create DTOs in `service/dto/` — follow existing fluent setter pattern (NOT Java records)
6. Create mapper classes in new `mapper/` package

### Phase 2: Backend services + controllers (in `springbackend-main/`)
7. Extend `config/security/SecurityConfiguration.java` to add new `/api/v1/*` endpoint authorization rules
8. Update `config/ApplicationInitializer.java` to seed MANAGER and VIEWER roles if not present
9. Implement services: CompanyService, ProjectService, DonationService, ContactPersonService, FeedbackService, DashboardService
10. Implement CRUD controllers with @PreAuthorize annotations — follow existing `AuthController.java`/`BookController.java` patterns, use `/api/v1/` base path
11. Extend `exception/GlobalExceptionHandler.java` with new exception types (ResourceNotFoundException, DuplicateResourceException, ForbiddenException)
12. Implement EmailService with MailTrap (triggered on donation creation when project passes 50% goal)
13. Implement DashboardController with aggregation endpoints
14. Add @Tag, @Operation OpenAPI annotations on new controllers (follow existing `SecuredRestController` pattern)

### Phase 3: Frontend core (in `reactfrontend-main/`)
15. Install `recharts` (`npm install recharts`) and `@testing-library/react` (`npm install -D @testing-library/react @testing-library/jest-dom`)
16. Extend existing `profileSlice` to include `roles` array from decoded JWT
17. Add new routes to `AppRoute` enum in `src/routes.ts` and configure in `App.tsx`
18. Extend existing `Navbar.tsx` (in `presentation/layouts/WebsiteLayout/`) with new nav items + role-based visibility
19. Create shared components in `presentation/components/ui/`: ProtectedRoute, ConfirmDialog, FormDialog
20. Regenerate OpenAPI client after backend is running, then create React Query hooks in `infrastructure/apis/api-management/` for each new entity

### Phase 4: Frontend pages (in `reactfrontend-main/`)
21. Implement CompaniesPage in `presentation/pages/` (MUI Table + search + pagination + CRUD dialogs with controller pattern)
22. Implement ProjectsPage (MUI Table + search + pagination + CRUD dialogs with controller pattern)
23. Implement DonationsPage (MUI Table + filters + pagination + add dialog)
24. Implement FeedbackPage (FeedbackForm.tsx + FeedbackForm.controller.ts — MUI Select, RadioGroup, Checkbox, TextField + React Hook Form + Yup)
25. Implement DashboardPage with Recharts charts + MUI stat cards
26. Implement detail pages (CompanyDetailPage, ProjectDetailPage)
27. Extend existing UsersPage for admin user management

### Phase 5: Bonus + polish
28. Add Dockerfiles for `springbackend-main/` and `reactfrontend-main/`, extend docker-compose.yml
29. Add GitHub Actions CI/CD workflow (use `cd springbackend-main` / `cd reactfrontend-main`)
30. Write unit tests: backend services (JUnit Jupiter + Mockito), frontend components (Vitest + Testing Library)
31. Extend existing react-intl translations (Romanian + English) for new pages
32. Polish UI: loading states (existing `LoadingDisplay` component), error states, toast notifications (existing `ToastNotifier`), responsive design
33. Test all flows end-to-end: register → login → CRUD → feedback → dashboard
