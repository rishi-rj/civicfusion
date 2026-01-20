# CivicFusion Frontend Generation Prompt - Complete Specification

## PROJECT OVERVIEW

Build a complete, modern, responsive frontend web application for **CivicFusion** - a civic governance platform that enables transparent public project management, budget tracking, and citizen participation. The platform connects citizens, volunteers, officials, and administrators in a unified system for monitoring government projects, budgets, and addressing community concerns.

**Base API URL:** `http://localhost:5000/api` (configurable via environment variable)

---

## AUTHENTICATION SYSTEM

### Authentication Flow
- **JWT-based stateless authentication** (NO Clerk, Firebase, Auth0, or OAuth)
- Token stored in localStorage or sessionStorage
- Token included in `Authorization: Bearer <token>` header for all protected requests
- Token expires after 7 days
- Handle token expiration gracefully with redirect to login

### Authentication Endpoints

**POST `/api/auth/signup`**
- Public endpoint
- Request body: `{ name: string, email: string, password: string, role: "citizen" | "volunteer" }`
- Only `citizen` and `volunteer` roles allowed for public signup
- Response: `{ token: string, user: { id, name, email, role } }`
- On success: Store token in localStorage, save user data, redirect to dashboard

**POST `/api/auth/login`**
- Public endpoint
- Request body: `{ email: string, password: string }`
- Response: `{ token: string, user: { id, name, email, role } }`
- On success: Store token in localStorage, save user data, redirect to dashboard based on role

**POST `/api/auth/logout`**
- Protected endpoint
- Headers: `Authorization: Bearer <token>`
- Response: `{ message: string }`
- On success: Clear token from storage, clear user data, redirect to login

### Authentication UI Requirements
- **Login Page**: 
  - Centered card/form design
  - Email input field with validation
  - Password input field (show/hide toggle)
  - "Remember me" checkbox (optional)
  - Login button (loading state during request)
  - Link to signup page
  - Error message display area
  - Forgot password link (can be placeholder)

- **Signup Page**: 
  - Centered card/form design
  - Name input field
  - Email input field with validation
  - Password input field with strength indicator (min 6 characters)
  - Confirm password field
  - Role selector (Citizen/Volunteer radio buttons or dropdown)
  - Terms and conditions checkbox
  - Signup button (loading state)
  - Link to login page
  - Error message display area

- **Protected Routes**: 
  - Check for token in localStorage on route access
  - Redirect to login if no token or token invalid
  - Show loading state while checking authentication

- **Token Refresh**: 
  - Handle 401 errors globally
  - Clear token and redirect to login on 401
  - Show appropriate error message

- **Auth Context**: 
  - Global auth state management (React Context or similar)
  - Current user data (name, email, role, id)
  - Authentication status
  - Login/logout functions
  - Token management

---

## USER ROLES & PERMISSIONS

### Role System
Four distinct roles with different permissions:

1. **Citizen** (Default role for public signup)
   - View all projects, budgets, comments, issues (public access)
   - Add comments on projects (authenticated)
   - Create issues/grievances on projects (authenticated)
   - View own profile, update profile, deactivate own account
   - Cannot create/manage projects or budgets
   - Cannot respond to issues or update project status

2. **Volunteer** (Public signup allowed)
   - Same permissions as Citizen
   - Can add comments and create issues
   - Cannot manage projects or budgets

3. **Official** (Assigned by admin only)
   - All Citizen/Volunteer permissions
   - Create new projects
   - Update project details, status, progress
   - Add and update budgets for projects
   - Respond to issues
   - Update issue status
   - Archive projects
   - Cannot manage users or access admin dashboard

4. **Admin** (Assigned by admin only)
   - All Official permissions
   - User management (view all users, assign roles, block/unblock, activate/deactivate)
   - Comment moderation (delete any comment)
   - Platform statistics dashboard
   - Full system access

### Role-Based UI
- **Conditional Rendering**: Show/hide features based on user role
- **Navigation**: Different menu items for different roles
  - Citizen/Volunteer: Projects, Issues, Profile
  - Official: Projects, Issues, Profile, Create Project
  - Admin: Projects, Issues, Profile, Admin Dashboard
- **Action Buttons**: Only show create/edit buttons for authorized roles
- **Badge Indicators**: Show user role badge in header/profile (color-coded)
- **Access Control**: Disable/hide unauthorized actions

---

## DATA MODELS & API STRUCTURE

### User Model
```typescript
{
  _id: string
  name: string
  email: string
  role: "citizen" | "volunteer" | "official" | "admin"
  isActive: boolean
  isBlocked: boolean
  createdAt: string
  updatedAt: string
}
```

### Project Model
```typescript
{
  _id: string
  title: string
  description: string
  department: string
  location?: string
  status: "planned" | "ongoing" | "completed" | "stalled"
  progress: number (0-100)
  progressHistory: Array<{
    progress: number
    updatedBy: { _id: string, name: string, email: string, role: string }
    notes?: string
    createdAt: string
    updatedAt: string
  }>
  createdBy: { _id: string, name: string, email: string, role: string }
  isArchived: boolean
  createdAt: string
  updatedAt: string
}
```

### Budget Model
```typescript
{
  _id: string
  project: { _id: string, title: string, description: string }
  allocatedAmount: number
  spentAmount: number
  history: Array<{
    allocatedAmount: number
    spentAmount: number
    updatedBy: { _id: string, name: string, email: string, role: string }
    notes?: string
    createdAt: string
    updatedAt: string
  }>
  createdAt: string
  updatedAt: string
}
```

### Comment Model
```typescript
{
  _id: string
  project: { _id: string, title: string }
  user: { _id: string, name: string, email: string, role: string }
  content: string
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}
```

### Issue Model
```typescript
{
  _id: string
  project: { _id: string, title: string, description: string }
  raisedBy: { _id: string, name: string, email: string, role: string }
  title: string
  description: string
  category: string
  status: "open" | "in_progress" | "resolved"
  priority: "low" | "medium" | "high"
  responses: Array<{
    respondedBy: { _id: string, name: string, email: string, role: string }
    response: string
    createdAt: string
    updatedAt: string
  }>
  isEscalated: boolean
  escalatedTo?: { _id: string, name: string, email: string, role: string }
  createdAt: string
  updatedAt: string
}
```

---

## COMPLETE API ENDPOINTS

### Authentication (`/api/auth`)
- `POST /signup` - Public signup (body: `{ name, email, password, role }`)
- `POST /login` - Login (body: `{ email, password }`)
- `POST /logout` - Logout (protected, headers: `Authorization: Bearer <token>`)

### User Profile (`/api/users`)
- `GET /profile` - Get own profile (protected)
- `PUT /profile` - Update own profile (protected, body: `{ name?, password? }`)
- `PUT /deactivate` - Deactivate own account (protected)

### Projects (`/api/projects`)
- `GET /` - Get all projects (public, query params: `department?, status?, location?`)
- `GET /:id` - Get project by ID (public)
- `POST /` - Create project (official/admin only, body: `{ title, description, department, location? }`)
- `PUT /:id` - Update project (official/admin only, body: `{ title?, description?, department?, location? }`)
- `PUT /:id/status` - Update status (official/admin only, body: `{ status: "planned"|"ongoing"|"completed"|"stalled" }`)
- `PUT /:id/progress` - Update progress (official/admin only, body: `{ progress: 0-100, notes? }`)
- `PUT /:id/archive` - Archive project (official/admin only)

### Budgets (`/api/budgets`)
- `GET /project/:projectId` - Get budget by project (public)
- `GET /project/:projectId/history` - Get budget history (public)
- `POST /project/:projectId` - Add budget (official/admin only, body: `{ allocatedAmount }`)
- `PUT /project/:projectId` - Update budget (official/admin only, body: `{ allocatedAmount?, spentAmount?, notes? }`)

### Comments (`/api/comments`)
- `GET /project/:projectId` - Get comments by project (public)
- `POST /project/:projectId` - Add comment (authenticated, body: `{ content }`)
- `PUT /:id` - Update own comment (authenticated, body: `{ content }`)
- `DELETE /:id` - Delete own comment or any (admin) (authenticated)

### Issues (`/api/issues`)
- `GET /` - Get all issues (public, query params: `project?, status?, category?`)
- `GET /:id` - Get issue by ID (public)
- `POST /project/:projectId` - Create issue (authenticated, body: `{ title, description, category, priority? }`)
- `PUT /:id/status` - Update issue status (official/admin only, body: `{ status: "open"|"in_progress"|"resolved" }`)
- `POST /:id/respond` - Respond to issue (official/admin only, body: `{ response }`)
- `POST /:id/escalate` - Escalate issue (authenticated, body: `{ escalatedTo: userId }`)

### Admin (`/api/admin`)
- `GET /users` - Get all users (admin only, query params: `role?, isActive?, isBlocked?`)
- `GET /users/:id` - Get user by ID (admin only)
- `PUT /users/:id/role` - Assign role (admin only, body: `{ role: "citizen"|"volunteer"|"official"|"admin" }`)
- `PUT /users/:id/block` - Block user (admin only)
- `PUT /users/:id/unblock` - Unblock user (admin only)
- `PUT /users/:id/deactivate` - Deactivate user (admin only)
- `PUT /users/:id/reactivate` - Reactivate user (admin only)
- `DELETE /comments/:id` - Delete any comment (admin only)
- `GET /stats` - Get platform statistics (admin only, returns: `{ totalUsers, totalProjects, activeIssues, completedProjects }`)

---

## UI/UX REQUIREMENTS

### Design System
- **Modern, clean, professional design** inspired by government/civic platforms
- **Responsive**: Mobile-first approach, works seamlessly on all screen sizes
- **Color Scheme**: 
  - Primary: Government blue (#1e40af or #2563eb)
  - Success: Green (#10b981 or #059669)
  - Warning: Amber (#f59e0b or #d97706)
  - Danger: Red (#ef4444 or #dc2626)
  - Neutral grays for backgrounds (#f9fafb, #f3f4f6, #e5e7eb, #6b7280, #374151, #111827)
- **Typography**: Clear, readable fonts (Inter, Roboto, or system fonts)
- **Icons**: Use icon library (Heroicons, Lucide, or similar)
- **Loading States**: Skeleton loaders or spinners (consistent across app)
- **Error Handling**: User-friendly error messages with retry options
- **Success Feedback**: Toast notifications or success messages
- **Shadows & Borders**: Subtle shadows for cards, light borders for separation

### Layout Structure
- **Header/Navbar**: 
  - Logo/Brand name "CivicFusion" (left side)
  - Navigation links (center, role-based)
  - User profile dropdown (right side: avatar, name, role badge, logout)
  - Search bar (optional, in header or separate section)
  - Mobile: Hamburger menu
- **Sidebar** (optional for dashboard views):
  - Quick navigation
  - Filters
  - Statistics widgets
- **Main Content Area**: 
  - Breadcrumbs (for nested pages)
  - Page title with action buttons
  - Content cards/sections
  - Proper spacing and padding
- **Footer**: 
  - Links (About, Contact, Privacy Policy)
  - Copyright notice
  - Social media links (optional)

### Key Pages & Components

#### 1. Landing/Home Page (`/`)
- **Hero Section**: 
  - Large heading: "Transparent Governance for Everyone"
  - Subheading explaining platform purpose
  - Call-to-action buttons (Sign Up, View Projects)
  - Background image or gradient
- **Featured Projects Section**: 
  - Carousel or grid of 3-6 featured projects
  - Project cards with key information
- **Statistics Section**: 
  - Cards showing: Total Projects, Completed Projects, Active Issues, Total Users
  - Animated counters (optional)
- **How It Works Section**: 
  - Step-by-step explanation (3-4 steps)
  - Icons and descriptions
- **Recent Activity Feed**: 
  - Recent project updates
  - New comments
  - New issues
- **Call-to-Action**: 
  - Sign up prompt
  - Link to projects page

#### 2. Projects Page (`/projects`)
- **Public View**:
  - **Header**: 
    - Page title "Public Projects"
    - View toggle (Grid/List)
    - Create Project button (official/admin only, top right)
  - **Filters Section**: 
    - Status filter (planned, ongoing, completed, stalled) - Multi-select or tabs
    - Department filter (dropdown or multi-select)
    - Location filter (text input or dropdown)
    - Clear filters button
  - **Search Bar**: 
    - Search projects by title, department, location
    - Debounced search (300ms delay)
  - **Sort Options**: 
    - Sort by: Newest, Oldest, Progress (high to low), Progress (low to high)
  - **Projects Grid/List**: 
    - Project cards in grid (3 columns desktop, 2 tablet, 1 mobile)
    - Each card shows:
      - Project title (large, bold)
      - Department badge/tag
      - Status badge (color-coded)
      - Progress bar with percentage
      - Location (if available)
      - Created date (relative: "2 days ago")
      - Created by user name
    - Click card → Navigate to project detail page
    - Hover effect on cards
  - **Pagination**: 
    - Page numbers or "Load More" button
    - Show total count
- **Official/Admin View**:
  - All above features
  - "Create New Project" button (always visible)
  - Edit button on each project card
  - Quick status update dropdown on cards
  - Archive button on cards

#### 3. Project Detail Page (`/projects/:id`)
- **Header Section**: 
  - Project title (large, H1)
  - Status badge with color coding (large, prominent)
  - Progress bar (0-100%) with percentage display
  - Department and location tags/chips
  - Created by info (user name, role badge, date)
  - Action buttons row (Edit, Archive - official/admin only)
  - Back button
- **Tabs/Sections** (use tabs or accordion):
  - **Overview Tab**: 
    - Full description (formatted text)
    - Key details in cards:
      - Department
      - Location
      - Status
      - Progress
      - Created date
      - Last updated
  - **Budget Tab**: 
    - Current budget display:
      - Allocated amount (large, bold, formatted currency)
      - Spent amount
      - Remaining amount
      - Percentage spent (with progress bar)
      - Visual chart (pie or bar chart, optional)
    - Budget history timeline:
      - List of history entries (newest first)
      - Each entry shows: Date, Updated by, Allocated amount, Spent amount, Notes
      - Expandable/collapsible entries
    - Add/Update budget button (official/admin only)
    - Budget form modal (if no budget exists or to update)
  - **Progress Tab**: 
    - Current progress percentage (large display)
    - Progress history timeline:
      - List of progress updates (newest first)
      - Each entry shows: Date, Updated by, Progress percentage, Notes
      - Visual timeline with connecting lines
    - Update progress form (official/admin only):
      - Progress slider (0-100) or number input
      - Notes textarea
      - Submit button
  - **Comments Tab**: 
    - Comments list (newest first):
      - Each comment shows:
        - User avatar (initials or icon)
        - User name and role badge
        - Comment content
        - Timestamp (relative: "2 hours ago")
        - Edit/Delete buttons (if owner or admin)
    - Add comment form (authenticated users):
      - Textarea for comment
      - Character count (optional)
      - Submit button
      - Cancel button (if editing)
    - Empty state: "No comments yet. Be the first to comment!"
  - **Issues Tab**: 
    - Issues list with filters:
      - Status filter (open, in_progress, resolved)
      - Category filter
      - Priority filter
    - Each issue card shows:
      - Title, category, priority badge, status badge
      - Description preview
      - Raised by user and date
      - Response count
      - Escalated indicator (if escalated)
    - Create issue button (authenticated users)
    - Click issue → Open issue detail modal/page
    - Empty state: "No issues reported for this project"

#### 4. Create/Edit Project Page (`/projects/new`, `/projects/:id/edit`)
- **Form Layout**: 
  - Centered form card (max-width: 800px)
  - Form fields:
    - Title (required, text input, large)
    - Description (required, textarea, min-height: 150px)
    - Department (required, text input or select with suggestions)
    - Location (optional, text input)
    - Status (select dropdown, default: planned) - Edit mode only
  - Form validation:
    - Real-time validation
    - Error messages below fields
    - Required field indicators
  - Action buttons:
    - Save/Update button (primary, loading state)
    - Cancel button (secondary, navigates back)
  - Success message on save
  - Redirect to project detail page on success

#### 5. Issues Page (`/issues`)
- **Header**: 
  - Page title "Community Issues"
  - Create Issue button (if on project page, links to project's create issue)
- **Filters Section**: 
  - Status filter (open, in_progress, resolved) - Tabs or multi-select
  - Category filter (dropdown or multi-select)
  - Project filter (dropdown with project list)
  - Priority filter (low, medium, high)
  - Clear filters button
- **Search Bar**: 
  - Search issues by title, description, category
- **Issues List**: 
  - Issue cards in list or grid:
    - Title (large, bold)
    - Category badge
    - Priority badge (color-coded)
    - Status badge (color-coded)
    - Project name (link to project)
    - Raised by user and date
    - Description preview (truncated)
    - Response count badge
    - Escalated indicator (if escalated)
  - Click card → Open issue detail modal/page
  - Empty state: "No issues found"
- **Pagination**: 
  - Page numbers or "Load More"

#### 6. Create Issue Page (`/projects/:id/issues/new`)
- **Form Layout**: 
  - Centered form card
  - Project context (show project title at top)
  - Form fields:
    - Title (required, text input)
    - Description (required, textarea, min-height: 150px)
    - Category (required, text input or select with common categories)
    - Priority (select: low, medium, high, default: medium)
  - Form validation
  - Submit button (loading state)
  - Cancel button
  - Success message and redirect to project issues tab

#### 7. Issue Detail Modal/Page (`/issues/:id`)
- **Modal or Full Page**: 
  - Issue information section:
    - Title (large)
    - Status badge (prominent)
    - Priority badge
    - Category badge
    - Project link (with project name)
    - Raised by user (avatar, name, role, date)
    - Full description
  - **Responses Section**: 
    - List of official responses:
      - Each response shows:
        - Responded by (avatar, name, role, date)
        - Response content
        - Timestamp
    - Add response form (official/admin only):
      - Textarea
      - Submit button
  - **Actions**: 
    - Status update dropdown (official/admin only)
    - Escalate button (authenticated users, opens modal with user list)
    - Close/Resolve button (official/admin only)
  - **Timeline View**: 
    - Visual timeline showing:
      - Issue created
      - Status changes
      - Responses added
      - Escalation (if any)

#### 8. User Profile Page (`/profile`)
- **Profile Information Card**: 
  - User avatar (large, centered)
  - Name (large, bold)
  - Email
  - Role badge (color-coded, prominent)
  - Account status (Active/Blocked/Deactivated badge)
  - Member since date
- **Edit Profile Section**: 
  - Update name form:
    - Name input (pre-filled)
    - Save button
  - Update password form:
    - Current password input
    - New password input
    - Confirm password input
    - Password strength indicator
    - Save button
- **Account Actions**: 
  - Deactivate account button (with confirmation modal)
  - Warning message about deactivation
- **Activity Summary** (optional):
  - Projects created (if official/admin)
  - Comments made
  - Issues raised
  - Issues resolved (if official/admin)

#### 9. Admin Dashboard (`/admin`)
- **Statistics Cards** (top section, 4 cards in row):
  - Total Users (with icon, large number, trend indicator)
  - Total Projects (with icon, large number)
  - Active Issues (with icon, large number, color-coded)
  - Completed Projects (with icon, large number, percentage)
- **User Management Section**: 
  - Section header: "User Management"
  - Filters:
    - Role filter (dropdown: all, citizen, volunteer, official, admin)
    - Status filter (dropdown: all, active, blocked, deactivated)
    - Search users (by name or email)
  - **Users Table**: 
    - Columns: Name, Email, Role, Status, Actions
    - Each row shows:
      - User avatar (initials)
      - Name (link to user detail)
      - Email
      - Role badge
      - Status badge (Active/Blocked/Deactivated)
      - Actions dropdown:
        - View Details
        - Assign Role
        - Block/Unblock
        - Deactivate/Reactivate
    - Pagination
    - Empty state: "No users found"
- **User Detail Modal/Page**: 
  - Full user information:
    - Avatar, name, email, role
    - Account status
    - Member since date
    - Activity summary
  - Role assignment dropdown
  - Account actions (block, deactivate, etc.)
  - Save/Cancel buttons
- **Comment Moderation Section** (optional):
  - List of all comments
  - Project context for each comment
  - Delete button for each
  - Filter by project

#### 10. Login Page (`/login`)
- **Layout**: 
  - Centered card/form (max-width: 400px)
  - Logo/brand name at top
- **Form Fields**: 
  - Email input (with validation, autofocus)
  - Password input (show/hide toggle)
  - "Remember me" checkbox
  - Login button (full-width, primary color, loading state)
  - "Forgot password?" link (placeholder, can be disabled)
- **Links**: 
  - "Don't have an account? Sign up" link
- **Error Display**: 
  - Error message area (red text, below form or as toast)
- **Success**: 
  - Redirect to dashboard or previous page

#### 11. Signup Page (`/signup`)
- **Layout**: 
  - Centered card/form (max-width: 400px)
  - Logo/brand name at top
- **Form Fields**: 
  - Name input (required)
  - Email input (required, with validation)
  - Password input (required, min 6 chars, show/hide toggle, strength indicator)
  - Confirm password input (required, must match)
  - Role selector (Citizen/Volunteer radio buttons or dropdown)
  - Terms and conditions checkbox (required)
- **Links**: 
  - "Already have an account? Login" link
- **Error Display**: 
  - Field-level error messages
  - General error message area
- **Success**: 
  - Store token, redirect to dashboard

---

## COMPONENT ARCHITECTURE

### Reusable Components

1. **ProjectCard**
   - Props: `project: Project, onEdit?: () => void, onArchive?: () => void, showActions?: boolean`
   - Shows: title, department, status, progress, location, created date
   - Clickable to navigate to detail page
   - Hover effect
   - Responsive design

2. **StatusBadge**
   - Props: `status: string, type: "project" | "issue"`
   - Color-coded badges:
     - Project: planned (blue), ongoing (green), completed (gray), stalled (red)
     - Issue: open (red), in_progress (amber), resolved (green)
   - Rounded corners, padding, font weight

3. **ProgressBar**
   - Props: `progress: number (0-100), showPercentage?: boolean, size?: "sm" | "md" | "lg"`
   - Visual progress indicator (bar fill)
   - Percentage display (optional)
   - Color-coded: Green (0-50%), Amber (51-80%), Blue (81-100%)
   - Animated fill on load

4. **CommentCard**
   - Props: `comment: Comment, isOwner?: boolean, isAdmin?: boolean, onEdit?: () => void, onDelete?: () => void`
   - Shows: user avatar, user name, role badge, content, timestamp
   - Edit/Delete buttons (conditional)
   - Edit mode (inline editing)
   - Responsive layout

5. **IssueCard**
   - Props: `issue: Issue, onClick?: () => void`
   - Shows: title, category, priority badge, status badge, project link, raised by, date, description preview
   - Clickable to open detail
   - Hover effect

6. **BudgetDisplay**
   - Props: `budget: Budget, canEdit?: boolean, onEdit?: () => void`
   - Shows: allocated vs spent, percentage, remaining amount
   - Visual chart (optional)
   - History timeline
   - Edit button (conditional)

7. **FilterBar**
   - Props: `filters: FilterOptions, onFilterChange: (filters: FilterOptions) => void, onClear: () => void`
   - Multi-select filters
   - Clear all button
   - Responsive (collapsible on mobile)

8. **SearchBar**
   - Props: `placeholder: string, onSearch: (query: string) => void, debounceMs?: number`
   - Debounced search input
   - Clear button
   - Search icon

9. **LoadingSpinner**
   - Props: `size?: "sm" | "md" | "lg", fullPage?: boolean`
   - Spinner animation
   - Full page overlay (optional)

10. **SkeletonLoader**
    - Props: `type: "card" | "list" | "text" | "avatar", count?: number`
    - Skeleton placeholders for loading states

11. **ErrorMessage**
    - Props: `message: string, onRetry?: () => void, type?: "error" | "warning" | "info"`
    - User-friendly error display
    - Retry button (optional)
    - Icon and colored background

12. **SuccessToast**
    - Props: `message: string, duration?: number`
    - Temporary success notification
    - Auto-dismiss
    - Slide-in animation

13. **ConfirmModal**
    - Props: `title: string, message: string, onConfirm: () => void, onCancel: () => void, confirmText?: string, cancelText?: string, variant?: "danger" | "warning"`
    - Confirmation dialog
    - Overlay background
    - Two buttons (confirm/cancel)

14. **RoleBadge**
    - Props: `role: "citizen" | "volunteer" | "official" | "admin"`
    - Color-coded role indicator
    - Small badge with icon (optional)

15. **UserAvatar**
    - Props: `name: string, email?: string, size?: "sm" | "md" | "lg"`
    - Initials in colored circle
    - Or icon/placeholder image
    - Color based on role or hash of name

16. **EmptyState**
    - Props: `title: string, message: string, icon?: ReactNode, action?: { label: string, onClick: () => void }`
    - Empty state illustration/message
    - Call-to-action button (optional)

17. **Pagination**
    - Props: `currentPage: number, totalPages: number, onPageChange: (page: number) => void`
    - Page numbers
    - Previous/Next buttons
    - Ellipsis for many pages

18. **Tabs**
    - Props: `tabs: Array<{ label: string, value: string, content: ReactNode }>, activeTab: string, onTabChange: (tab: string) => void`
    - Tab navigation
    - Active tab indicator
    - Responsive (scrollable on mobile)

---

## STATE MANAGEMENT

### Required State
- **Auth State**: 
  - Current user (name, email, role, id)
  - Token (in localStorage)
  - Is authenticated (boolean)
  - Loading state (boolean)
  - Error state (string | null)

- **Projects State**: 
  - Projects list (array)
  - Selected project (object | null)
  - Filters (status, department, location)
  - Search query (string)
  - Loading state (boolean)
  - Error state (string | null)
  - Pagination (current page, total pages)

- **Issues State**: 
  - Issues list (array)
  - Selected issue (object | null)
  - Filters (status, category, project, priority)
  - Search query (string)
  - Loading state (boolean)
  - Error state (string | null)

- **Comments State**: 
  - Comments for current project (array)
  - Editing comment ID (string | null)
  - Loading state (boolean)
  - Error state (string | null)

- **Budget State**: 
  - Budget for current project (object | null)
  - Budget history (array)
  - Loading state (boolean)
  - Error state (string | null)

- **Admin State**: 
  - Users list (array)
  - Selected user (object | null)
  - Platform statistics (object)
  - Filters (role, status)
  - Loading state (boolean)
  - Error state (string | null)

### State Management Approach
- Use **React Context** for global auth state
- Use **React Query** or **SWR** for server state (caching, refetching, mutations)
- Or use **Redux Toolkit** or **Zustand** for complex state management
- Local state (useState) for forms and UI toggles
- URL state (query params) for filters and pagination

---

## ROUTING STRUCTURE

```
/ (Home/Landing - public)
/login (Login page - public)
/signup (Signup page - public)
/projects (Projects list - public)
  /projects/:id (Project detail - public)
  /projects/new (Create project - official/admin)
  /projects/:id/edit (Edit project - official/admin)
/issues (Issues list - public)
  /issues/:id (Issue detail - public)
  /projects/:id/issues/new (Create issue - authenticated)
/profile (User profile - authenticated)
/admin (Admin dashboard - admin only)
  /admin/users (User management - admin)
  /admin/users/:id (User detail - admin)
```

### Route Protection
- **Public routes**: Home, Projects, Issues, Login, Signup (accessible to all)
- **Authenticated routes**: Profile, Create Issue, Add Comment (require login)
- **Official routes**: Create/Edit Project, Update Budget/Progress (require official/admin role)
- **Admin routes**: All `/admin/*` routes (require admin role)

### Route Guards
- Check authentication before rendering protected routes
- Check role before rendering role-specific routes
- Redirect to login if not authenticated
- Show "Access Denied" if wrong role

---

## API INTEGRATION

### API Service Layer
Create a centralized API service with:
- Base URL configuration (from environment variable)
- Token injection in headers (from localStorage)
- Error handling (401, 403, 404, 500, network errors)
- Request/response interceptors
- TypeScript types (if using TypeScript)

### Example API Functions
```typescript
// api/auth.ts
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const login = async (email: string, password: string) => {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!response.ok) throw new Error('Login failed');
  return response.json();
};

// api/projects.ts
const getToken = () => localStorage.getItem('token');

export const getProjects = async (filters?: { status?, department?, location? }) => {
  const queryParams = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/projects?${queryParams}`, {
    headers: { 
      'Authorization': `Bearer ${getToken()}`,
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) throw new Error('Failed to fetch projects');
  return response.json();
};

export const createProject = async (projectData: { title, description, department, location? }) => {
  const response = await fetch(`${API_BASE}/projects`, {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${getToken()}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(projectData)
  });
  if (!response.ok) throw new Error('Failed to create project');
  return response.json();
};
```

### Error Handling
- **401 (Unauthorized)**: Clear token, redirect to login
- **403 (Forbidden)**: Show "Access Denied" message
- **404 (Not Found)**: Show "Not Found" page or message
- **500 (Server Error)**: Show error message with retry option
- **Network errors**: Show connection error, retry option
- **Validation errors**: Show field-level errors

### Request Interceptors
- Add token to all authenticated requests
- Handle token expiration
- Show loading states

### Response Interceptors
- Handle common errors
- Parse JSON responses
- Handle non-JSON responses

---

## FORM VALIDATION

### Client-Side Validation
- **Email format**: Valid email regex
- **Password strength**: Minimum 6 characters
- **Required fields**: Show asterisk (*) and validate on submit
- **Number ranges**: Progress (0-100), amounts (> 0)
- **String length**: Max lengths for text fields
- **Real-time validation**: Validate on blur or change
- **Error messages**: Show below fields, red text
- **Success indicators**: Green checkmark for valid fields

### Form Components
- **TextInput**: With validation, error message, label
- **TextArea**: With character count, validation
- **Select/Dropdown**: With options, searchable (optional)
- **Checkbox**: With label, validation
- **Radio buttons**: With options, validation
- **Date picker**: If needed for future features
- **Number input**: With min/max validation

### Validation Library
- Use **React Hook Form** with **Zod** or **Yup** for validation
- Or **Formik** with Yup
- Or custom validation functions

---

## RESPONSIVE DESIGN BREAKPOINTS

- **Mobile**: < 640px (single column, stacked layout, hamburger menu)
- **Tablet**: 640px - 1024px (2 columns, adjusted spacing, collapsible sidebar)
- **Desktop**: > 1024px (full layout, sidebars, multi-column)

### Mobile Considerations
- Hamburger menu for navigation
- Bottom navigation bar (optional, for mobile)
- Touch-friendly button sizes (min 44x44px)
- Swipeable cards (optional)
- Collapsible filters (accordion style)
- Stacked forms
- Full-width buttons
- Larger touch targets

### Tablet Considerations
- 2-column layouts where appropriate
- Sidebar can be collapsible
- Adjusted spacing
- Medium-sized cards

### Desktop Considerations
- Full navigation visible
- Sidebars always visible
- Multi-column grids
- Hover effects
- Keyboard navigation

---

## PERFORMANCE OPTIMIZATIONS

- **Lazy Loading**: Code splitting for routes (React.lazy, Suspense)
- **Image Optimization**: Lazy load images, use WebP format, proper sizing
- **Pagination**: Implement for large lists (projects, users, issues)
- **Debouncing**: Search inputs (300ms), filter changes
- **Caching**: Cache API responses (React Query/SWR default behavior)
- **Memoization**: Memoize expensive computations (useMemo, useCallback)
- **Virtual Scrolling**: For very long lists (react-window or similar)
- **Bundle Size**: Tree shaking, code splitting
- **Loading States**: Show skeletons instead of blank screens

---

## ACCESSIBILITY

- **Keyboard Navigation**: All interactive elements keyboard accessible (Tab, Enter, Escape)
- **ARIA Labels**: Proper labels for screen readers (aria-label, aria-labelledby)
- **Focus Management**: Visible focus indicators (outline, ring)
- **Color Contrast**: WCAG AA compliant (4.5:1 for text, 3:1 for UI components)
- **Alt Text**: Images have descriptive alt text
- **Semantic HTML**: Proper HTML5 semantic elements (header, nav, main, section, article, footer)
- **Screen Reader Support**: Test with screen readers
- **Skip Links**: Skip to main content link
- **Form Labels**: All form inputs have associated labels

---

## TECHNICAL STACK RECOMMENDATIONS

### Frontend Framework
- **React** with TypeScript (recommended for type safety)

- Or **Vite + React** for fast development and HMR

### UI Library
- **Tailwind CSS** for styling (recommended, utility-first, fast)
- Or **Material-UI (MUI)** for component library
- Or **Chakra UI** for accessible components
- Or **Shadcn/ui** for copy-paste components

### State Management
- **React Query** or **SWR** for server state (caching, refetching, mutations)
- **React Context** for auth state (simple, built-in)
- **Zustand** or **Redux Toolkit** for complex state (optional)

### Routing
- **React Router** (if using React)


### Form Handling
- **React Hook Form** (recommended, performant, easy to use)
- Or **Formik** with Yup validation

### HTTP Client
- **Axios** (recommended, interceptors, better error handling)
- Or native `fetch` with wrapper function

### Icons
- **Heroicons** (recommended, consistent, beautiful)
- Or **Lucide React**
- Or **React Icons**

### Date Handling
- **date-fns** (recommended, lightweight, tree-shakeable)
- Or **Day.js** (smaller bundle)

### Notifications
- **React Hot Toast** (recommended, beautiful, customizable)
- Or **Sonner**
- Or **React Toastify**

### Charts (Optional, for admin dashboard)
- **Recharts** (recommended, React-friendly)
- Or **Chart.js** with react-chartjs-2

---

## ENVIRONMENT VARIABLES

```env
VITE_API_BASE_URL=http://localhost:5000/api
# or for Next.js
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
```

---

## IMPLEMENTATION CHECKLIST

### Phase 1: Core Setup
- [ ] Project initialization (React/Next.js)
- [ ] Routing setup
- [ ] Authentication context/provider
- [ ] API service layer
- [ ] Environment configuration
- [ ] Basic layout (Header, Footer)
- [ ] Error boundary

### Phase 2: Authentication
- [ ] Login page
- [ ] Signup page
- [ ] Auth context/provider
- [ ] Protected route wrapper
- [ ] Token management (localStorage)
- [ ] Logout functionality
- [ ] Error handling for auth

### Phase 3: Public Pages
- [ ] Landing/Home page
- [ ] Projects list page
- [ ] Project detail page (all tabs)
- [ ] Issues list page
- [ ] Issue detail view

### Phase 4: User Features
- [ ] User profile page
- [ ] Profile edit form
- [ ] Comment system (add, edit, delete)
- [ ] Issue creation form
- [ ] Issue escalation

### Phase 5: Official Features
- [ ] Create project form
- [ ] Edit project form
- [ ] Project status update
- [ ] Progress update form
- [ ] Budget management (add, update)
- [ ] Issue response form
- [ ] Issue status update

### Phase 6: Admin Features
- [ ] Admin dashboard
- [ ] User management table
- [ ] User detail view
- [ ] Role assignment
- [ ] User blocking/activation
- [ ] Comment moderation
- [ ] Platform statistics

### Phase 7: Polish
- [ ] Loading states (skeletons, spinners)
- [ ] Error handling (user-friendly messages)
- [ ] Success notifications (toasts)
- [ ] Form validation (all forms)
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Accessibility improvements
- [ ] Performance optimization
- [ ] Code cleanup and comments

---

## SPECIFIC UI DETAILS

### Status Color Coding
- **Project Status**:
  - Planned: Blue (#3b82f6)
  - Ongoing: Green (#10b981)
  - Completed: Gray (#6b7280)
  - Stalled: Red (#ef4444)

- **Issue Status**:
  - Open: Red (#ef4444)
  - In Progress: Amber (#f59e0b)
  - Resolved: Green (#10b981)

- **Issue Priority**:
  - Low: Gray (#6b7280)
  - Medium: Amber (#f59e0b)
  - High: Red (#ef4444)

### Progress Bar
- Show percentage (e.g., "45%")
- Color: Green for 0-50%, Amber for 51-80%, Blue for 81-100%
- Animated fill on load
- Smooth transitions

### Budget Display
- Show allocated amount (large, bold, formatted: $2,500,000)
- Show spent amount
- Show remaining amount
- Show percentage spent (with progress bar)
- Currency formatting (USD, with commas)
- History timeline with dates

### Date Formatting
- Relative time for recent items ("2 hours ago", "3 days ago", "1 week ago")
- Absolute date for older items ("Jan 15, 2024" or "15 Jan 2024")
- Use consistent date format across app
- Timezone handling (use user's local timezone)

### User Avatar
- Show user initials in colored circle
- Color based on role or hash of name/email
- Fallback to icon if no name
- Sizes: sm (24px), md (40px), lg (64px)

### Empty States
- "No projects found" with illustration/icon
- "No comments yet" with message and CTA
- "No issues reported" with message
- "No users found" with message
- Consistent styling across all empty states

### Loading States
- Skeleton loaders for cards (matching card layout)
- Spinner for buttons (inline, small)
- Full-page loader for initial load
- Progress indicator for long operations

### Modals/Dialogs
- Overlay background (semi-transparent, dark)
- Centered modal (max-width: 500px for forms, 800px for content)
- Close button (X in top-right)
- Escape key to close
- Click outside to close (optional)
- Smooth animations (fade in/out, scale)

---

## ADDITIONAL FEATURES TO CONSIDER

1. **Search Functionality**:
   - Global search bar in header
   - Search projects by title, department, location
   - Search issues by title, description, category
   - Search users (admin only)
   - Highlight search terms in results

2. **Notifications** (Future):
   - Toast notifications for actions
   - In-app notification center (optional)
   - Email notifications (backend feature)

3. **Export Functionality** (Admin):
   - Export projects list to CSV
   - Export user list to CSV
   - Export issues to CSV

4. **Charts/Graphs** (Admin Dashboard):
   - Projects by status (pie chart)
   - Budget allocation chart (bar chart)
   - Issues by category (bar chart)
   - Timeline of project completions

5. **Activity Feed**:
   - Recent project updates
   - New comments
   - New issues
   - Status changes
   - Filterable by type

6. **Favorites/Bookmarks** (Future):
   - Save favorite projects
   - Quick access to bookmarked items

7. **Email Notifications** (Future):
   - Notify on project updates
   - Notify on issue responses
   - Notify on status changes

---

## TESTING CONSIDERATIONS

- Test all user roles and permissions
- Test form validations (all fields, all scenarios)
- Test error scenarios (network errors, 401, 403, 404, 500)
- Test responsive design on different screen sizes
- Test keyboard navigation
- Test with slow network (loading states)
- Test with no internet connection
- Test token expiration handling
- Test protected routes
- Test role-based access control

---

## FINAL NOTES

This is a complete civic governance platform. The frontend should feel professional, trustworthy, and easy to use. It should clearly communicate transparency and accountability. The design should inspire confidence in government processes while being accessible to all citizens regardless of technical expertise.The UI should feel like an Indian Government portal (clean, formal, trustworthy).

**Key Principles**:
- **Transparency**: All public data easily accessible, clear visibility
- **Accountability**: Clear tracking of who did what and when
- **Participation**: Easy ways for citizens to engage and contribute
- **Trust**: Professional, clean design that builds confidence
- **Accessibility**: Usable by everyone, including those with disabilities
- **Performance**: Fast loading, smooth interactions
- **Responsiveness**: Works perfectly on all devices

Generate a complete, production-ready frontend that integrates seamlessly with the provided backend API. The frontend should be fully functional, well-structured, and ready for deployment.
