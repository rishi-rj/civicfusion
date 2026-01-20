# CivicFusion Frontend - Vercel v0 / Lovable AI Prompt

## PROJECT: CivicFusion - Civic Governance Platform

Build a modern, responsive React/Next.js frontend for a civic governance platform that enables citizens to monitor public projects, budgets, and participate in transparent governance.

**API Base URL:** `http://localhost:5000/api`

---

## AUTHENTICATION (JWT-based, NO Clerk/Auth0)

- **Login Page**: Email + password form, stores JWT token in localStorage, redirects to dashboard
- **Signup Page**: Name, email, password, role selector (citizen/volunteer only), stores token, redirects to dashboard
- **Logout**: Clears token from localStorage, redirects to login
- **Protected Routes**: Check token in `Authorization: Bearer <token>` header, redirect to login if missing/invalid
- **Token Management**: Handle 401 errors globally, auto-redirect to login, token expires after 7 days

**Endpoints:**
- `POST /api/auth/signup` → `{ token, user: {id, name, email, role} }`
- `POST /api/auth/login` → `{ token, user }`
- `POST /api/auth/logout` → `{ message }`

**Auth Context**: Global state for current user (name, email, role, id), token, isAuthenticated

---

## USER ROLES & PERMISSIONS

1. **Citizen/Volunteer**: View projects/budgets/issues (public), add comments, create issues, manage own profile
2. **Official**: All above + create/edit projects, manage budgets, update progress, respond to issues, update issue status
3. **Admin**: All above + user management, role assignment, comment moderation, platform stats

**UI Requirements**: Show/hide features based on role, role badges in header (color-coded), conditional buttons, different navigation menus

---

## MAIN PAGES

### 1. Landing Page (`/`)
Hero section with platform description, featured projects carousel (3-6 projects), statistics cards (Total Projects, Completed Projects, Active Issues, Total Users), "How It Works" section, recent activity feed, signup CTA

### 2. Projects Page (`/projects`)
- **Grid/List view toggle** of project cards
- **Filters**: Status (planned/ongoing/completed/stalled - tabs or multi-select), Department (dropdown), Location (text input)
- **Search bar** for project titles (debounced 300ms)
- **Sort**: Newest, Oldest, Progress (high/low)
- **Each card**: Title, Department badge, Status badge (color-coded), Progress bar (0-100% with percentage), Location, Created date (relative), Created by
- **"Create Project" button** (official/admin only, top right)
- Click card → Project detail page
- Pagination or "Load More"

### 3. Project Detail Page (`/projects/:id`)
- **Header**: Title (H1), Status badge (large), Progress bar, Department/Location tags, Created by (avatar, name, role, date), Edit/Archive buttons (official/admin)
- **Tabs**: Overview, Budget, Progress, Comments, Issues
  - **Overview**: Full description, key details cards
  - **Budget**: Allocated vs Spent (formatted currency, percentage, progress bar), Budget history timeline (newest first, shows date, updated by, amounts, notes), Add/Update button (official/admin)
  - **Progress**: Current percentage (large), Progress history timeline (date, updated by, progress %, notes), Update form (official/admin: slider 0-100, notes textarea)
  - **Comments**: List (newest first, avatar, name, role, content, timestamp, Edit/Delete if owner/admin), Add form (authenticated: textarea, submit), Empty state
  - **Issues**: List with filters (status, category), Issue cards (title, category, priority, status badges, raised by, date, description preview, response count), Create button (authenticated), Click → Issue detail

### 4. Create/Edit Project (`/projects/new`, `/projects/:id/edit`)
Form: Title (required), Description (required, textarea), Department (required, text/select), Location (optional), Status (select, edit only), Save/Cancel buttons, Validation errors, Redirect to detail on success

### 5. Issues Page (`/issues`)
- Filters: Status (tabs), Category (dropdown), Project (dropdown), Priority (dropdown)
- Search: Title, description, category
- Issue cards: Title, Category badge, Priority badge (low=gray, medium=amber, high=red), Status badge (open=red, in_progress=amber, resolved=green), Project link, Raised by (avatar, name, date), Description preview, Response count, Escalated indicator
- Click → Issue detail modal/page
- Pagination

### 6. Create Issue (`/projects/:id/issues/new`)
Form: Title (required), Description (required, textarea), Category (required, text/select), Priority (select: low/medium/high, default medium), Submit/Cancel, Validation, Redirect to project issues tab

### 7. Issue Detail Modal/Page (`/issues/:id`)
Issue info (title, status, priority, category badges, project link, raised by, date, description), Responses list (responded by, response, date), Add response form (official/admin: textarea, submit), Status update dropdown (official/admin), Escalate button (authenticated: opens modal with user list), Timeline view

### 8. User Profile (`/profile`)
Profile card (avatar, name, email, role badge, status, member since), Edit name form, Update password form (current, new, confirm, strength indicator), Deactivate button (confirmation modal)

### 9. Admin Dashboard (`/admin`)
- **Stats cards** (4 in row): Total Users, Total Projects, Active Issues, Completed Projects (with icons, large numbers)
- **User Management**: Table (Name, Email, Role, Status, Actions), Filters (role, status), Search, Actions dropdown (View, Assign Role, Block/Unblock, Activate/Deactivate), Pagination
- **User Detail Modal**: Full info, Role dropdown, Account actions, Save/Cancel
- **Comment Moderation**: Comments list, Delete buttons, Filter by project

### 10. Login/Signup Pages
Centered forms (max-width 400px), Logo at top, Form fields with validation, Error messages, Links between pages, Loading states, Success redirects

---

## DATA MODELS

**Project**: `{ _id, title, description, department, location?, status: "planned"|"ongoing"|"completed"|"stalled", progress: 0-100, progressHistory[], createdBy{}, isArchived, createdAt, updatedAt }`

**Budget**: `{ _id, project{}, allocatedAmount, spentAmount, history[], createdAt, updatedAt }`

**Comment**: `{ _id, project{}, user{}, content, isDeleted, createdAt, updatedAt }`

**Issue**: `{ _id, project{}, raisedBy{}, title, description, category, status: "open"|"in_progress"|"resolved", priority: "low"|"medium"|"high", responses[], isEscalated, escalatedTo?, createdAt, updatedAt }`

**User**: `{ _id, name, email, role: "citizen"|"volunteer"|"official"|"admin", isActive, isBlocked, createdAt, updatedAt }`

---

## API ENDPOINTS

**Auth**: `POST /auth/signup` (body: `{name, email, password, role}`), `POST /auth/login` (body: `{email, password}`), `POST /auth/logout` (header: `Authorization: Bearer <token>`)

**Users**: `GET /users/profile` (header), `PUT /users/profile` (body: `{name?, password?}`), `PUT /users/deactivate`

**Projects**: `GET /projects` (query: `status?, department?, location?`), `GET /projects/:id`, `POST /projects` (official/admin, body: `{title, description, department, location?}`), `PUT /projects/:id`, `PUT /projects/:id/status` (body: `{status}`), `PUT /projects/:id/progress` (body: `{progress, notes?}`), `PUT /projects/:id/archive`

**Budgets**: `GET /budgets/project/:projectId`, `GET /budgets/project/:projectId/history`, `POST /budgets/project/:projectId` (official/admin, body: `{allocatedAmount}`), `PUT /budgets/project/:projectId` (body: `{allocatedAmount?, spentAmount?, notes?}`)

**Comments**: `GET /comments/project/:projectId`, `POST /comments/project/:projectId` (auth, body: `{content}`), `PUT /comments/:id` (owner, body: `{content}`), `DELETE /comments/:id` (owner/admin)

**Issues**: `GET /issues` (query: `project?, status?, category?`), `GET /issues/:id`, `POST /issues/project/:projectId` (auth, body: `{title, description, category, priority?}`), `PUT /issues/:id/status` (official/admin, body: `{status}`), `POST /issues/:id/respond` (official/admin, body: `{response}`), `POST /issues/:id/escalate` (auth, body: `{escalatedTo}`)

**Admin**: `GET /admin/users` (query: `role?, isActive?, isBlocked?`), `GET /admin/users/:id`, `PUT /admin/users/:id/role` (body: `{role}`), `PUT /admin/users/:id/block`, `PUT /admin/users/:id/unblock`, `PUT /admin/users/:id/deactivate`, `PUT /admin/users/:id/reactivate`, `DELETE /admin/comments/:id`, `GET /admin/stats` → `{totalUsers, totalProjects, activeIssues, completedProjects}`

---

## UI COMPONENTS NEEDED

- **ProjectCard**: Title, department, status badge, progress bar, location, date, clickable, hover effect
- **StatusBadge**: Color-coded (planned=blue, ongoing=green, completed=gray, stalled=red for projects; open=red, in_progress=amber, resolved=green for issues)
- **ProgressBar**: 0-100% with percentage, color-coded (green 0-50%, amber 51-80%, blue 81-100%), animated
- **CommentCard**: Avatar, name, role, content, timestamp, Edit/Delete (conditional)
- **IssueCard**: Title, category, priority badge (low=gray, medium=amber, high=red), status badge, project link, raised by, date, preview
- **BudgetDisplay**: Allocated/spent/remaining (formatted currency), percentage, progress bar, history timeline
- **FilterBar**: Multi-select filters, clear button, responsive
- **SearchBar**: Debounced input, clear button, icon
- **LoadingSpinner**: Full page or inline, sizes
- **SkeletonLoader**: Card, list, text, avatar variants
- **ErrorMessage**: User-friendly with retry, icon, colored
- **SuccessToast**: Auto-dismiss, slide animation
- **ConfirmModal**: Title, message, confirm/cancel buttons, overlay
- **RoleBadge**: Color-coded (citizen=blue, volunteer=green, official=purple, admin=red)
- **UserAvatar**: Initials in colored circle, sizes
- **EmptyState**: Icon, title, message, CTA button
- **Pagination**: Page numbers, prev/next, ellipsis
- **Tabs**: Labels, active indicator, content

---

## DESIGN SPECIFICATIONS

**Colors**: Primary blue (#1e40af), Success green (#10b981), Warning amber (#f59e0b), Danger red (#ef4444), Neutral grays (#f9fafb to #111827)

**Status Colors**: Project (planned=blue #3b82f6, ongoing=green #10b981, completed=gray #6b7280, stalled=red #ef4444), Issue (open=red, in_progress=amber, resolved=green), Priority (low=gray, medium=amber, high=red)

**Layout**: Header (logo left, nav center, user dropdown right), Main content (breadcrumbs, title, actions, content), Footer (links, copyright)

**Responsive**: Mobile (<640px: single column, hamburger menu), Tablet (640-1024px: 2 columns), Desktop (>1024px: full layout)

**Typography**: Inter/Roboto/system fonts, clear hierarchy

**Icons**: Heroicons/Lucide, consistent sizing

**Loading**: Skeletons for cards, spinners for buttons, full-page loader

**Errors**: User-friendly messages, retry options, colored backgrounds

**Success**: Toast notifications, auto-dismiss

**Modals**: Overlay, centered, max-width 500px (forms) or 800px (content), close button, escape key, animations

---

## STATE MANAGEMENT

- **Auth Context**: User data, token, isAuthenticated, login/logout functions
- **React Query/SWR**: Server state (projects, issues, comments, budgets, users) with caching, refetching, mutations
- **Local State**: Forms (useState), UI toggles, filters
- **URL State**: Query params for filters, pagination

---

## FORM VALIDATION

Email format, password min 6 chars, required fields (asterisk), number ranges (progress 0-100, amounts >0), real-time validation (on blur/change), error messages below fields (red), success indicators (green checkmark)

**Libraries**: React Hook Form + Zod/Yup, or Formik + Yup

---

## TECHNICAL STACK

- **Framework**: React + TypeScript OR Next.js
- **Styling**: Tailwind CSS (recommended) OR Material-UI OR Chakra UI
- **State**: React Query/SWR (server), React Context (auth)
- **Routing**: React Router (React) OR Next.js Router
- **Forms**: React Hook Form + Zod/Yup
- **HTTP**: Axios (recommended) OR fetch wrapper
- **Icons**: Heroicons OR Lucide React
- **Dates**: date-fns OR Day.js
- **Notifications**: React Hot Toast OR Sonner
- **Charts**: Recharts (admin dashboard, optional)

---

## KEY FEATURES

1. **Role-based UI**: Conditional rendering, different navs, role badges
2. **Real-time Updates**: Refresh after mutations, optimistic updates
3. **Filtering & Search**: Projects (status/department/location), Issues (status/category/project/priority), Debounced search
4. **Progress Tracking**: Visual bars, history timelines, percentage displays
5. **Budget Transparency**: Allocated vs spent, percentages, history, currency formatting
6. **Comment System**: Add, edit (inline), delete (own or admin), real-time updates
7. **Issue Management**: Create, respond (official/admin), escalate, track status, timeline view
8. **Admin Tools**: User management table, role assignment, moderation, statistics dashboard

---

## ERROR HANDLING

- **401**: Clear token, redirect to login
- **403**: Show "Access Denied" message
- **404**: Show "Not Found" page/message
- **500**: Show error with retry button
- **Network**: Show connection error, retry option
- **Validation**: Field-level errors, form-level errors

---

## ACCESSIBILITY

Keyboard navigation (Tab, Enter, Escape), ARIA labels, focus indicators, WCAG AA contrast, semantic HTML, screen reader support, skip links, form labels

---

## IMPLEMENTATION PRIORITY

1. Setup: Routing, Auth context, API service, Layout
2. Auth: Login, Signup, Protected routes, Token management
3. Public: Projects list, Project detail, Issues list
4. User: Profile, Comments, Create issue
5. Official: Create/edit projects, Budget management, Issue responses
6. Admin: Dashboard, User management, Statistics

---

Generate a complete, production-ready frontend with all pages, components, API integration, authentication, role-based permissions, responsive design, loading states, error handling, form validation, and accessibility features. Use modern React patterns, proper state management, and clean code structure.
