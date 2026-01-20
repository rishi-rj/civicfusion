# CivicFusion API Testing Guide

This guide provides comprehensive testing instructions and sample data for all API endpoints.

## Base URL
```
http://localhost:5000/api
```

## Quick Start - Create Admin User

Before testing, create an admin user:

```bash
npm run seed:admin
```

This creates:
- Email: `admin@civicfusion.com`
- Password: `admin123`
- Role: `admin`

**⚠️ Change password after first login!**

---

## Testing Workflow

### Step 1: Setup Test Users
Create users with different roles to test all features:
- Citizen
- Volunteer  
- Official
- Admin (or use seeded admin)

### Step 2: Authentication Flow
1. Signup users
2. Login to get JWT tokens
3. Use tokens in Authorization header for protected routes

### Step 3: Test Features
Follow the order: Projects → Budgets → Comments → Issues → Admin

---

## 1. Authentication Endpoints

### 1.1 Signup (Public)
**POST** `/auth/signup`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "citizen"
}
```

**Note:** Only `citizen` and `volunteer` roles allowed for public signup.

**Response:** Returns JWT token and user data

---

### 1.2 Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Returns JWT token - **SAVE THIS TOKEN** for subsequent requests

---

### 1.3 Logout
**POST** `/auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

---

## 2. User Profile Endpoints

**All require authentication**

### 2.1 Get Profile
**GET** `/users/profile`

**Headers:**
```
Authorization: Bearer <token>
```

---

### 2.2 Update Profile
**PUT** `/users/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "password": "newpassword123"
}
```

---

### 2.3 Deactivate Account
**PUT** `/users/deactivate`

**Headers:**
```
Authorization: Bearer <token>
```

---

## 3. Project Endpoints

### 3.1 Get All Projects (Public)
**GET** `/projects`

**Query Parameters (optional):**
- `department`: Filter by department
- `status`: Filter by status (planned, ongoing, completed, stalled)
- `location`: Filter by location

**Example:**
```
GET /projects?status=ongoing&department=Public Works
```

---

### 3.2 Get Project by ID (Public)
**GET** `/projects/:id`

---

### 3.3 Create Project (Official/Admin only)
**POST** `/projects`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "title": "Road Construction Project",
  "description": "Building a new 4-lane highway connecting downtown to suburbs",
  "department": "Public Works",
  "location": "Downtown Area"
}
```

**Response:** Returns project with `_id` - **SAVE THIS ID** for budget, comments, issues

---

### 3.4 Update Project (Official/Admin only)
**PUT** `/projects/:id`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "title": "Updated Road Construction",
  "description": "Updated description",
  "department": "Infrastructure",
  "location": "Updated Location"
}
```

---

### 3.5 Update Project Status (Official/Admin only)
**PUT** `/projects/:id/status`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "status": "ongoing"
}
```

**Valid statuses:** `planned`, `ongoing`, `completed`, `stalled`

---

### 3.6 Update Project Progress (Official/Admin only)
**PUT** `/projects/:id/progress`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "progress": 45,
  "notes": "Phase 1 completed, starting Phase 2"
}
```

**Progress:** 0-100

---

### 3.7 Archive Project (Official/Admin only)
**PUT** `/projects/:id/archive`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

---

## 4. Budget Endpoints

### 4.1 Get Budget by Project (Public)
**GET** `/budgets/project/:projectId`

---

### 4.2 Get Budget History (Public)
**GET** `/budgets/project/:projectId/history`

---

### 4.3 Add Budget (Official/Admin only)
**POST** `/budgets/project/:projectId`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "allocatedAmount": 5000000
}
```

---

### 4.4 Update Budget (Official/Admin only)
**PUT** `/budgets/project/:projectId`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "allocatedAmount": 6000000,
  "spentAmount": 2500000,
  "notes": "Additional funding allocated, 25% spent"
}
```

---

## 5. Comment Endpoints

### 5.1 Get Comments by Project (Public)
**GET** `/comments/project/:projectId`

---

### 5.2 Add Comment (Authenticated)
**POST** `/comments/project/:projectId`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "content": "This project looks great! Looking forward to completion."
}
```

**Response:** Returns comment with `_id` - **SAVE THIS ID** for update/delete

---

### 5.3 Update Comment (Owner only)
**PUT** `/comments/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "content": "Updated comment content"
}
```

---

### 5.4 Delete Comment (Owner or Admin)
**DELETE** `/comments/:id`

**Headers:**
```
Authorization: Bearer <token>
```

---

## 6. Issue Endpoints

### 6.1 Get All Issues (Public)
**GET** `/issues`

**Query Parameters (optional):**
- `project`: Filter by project ID
- `status`: Filter by status (open, in_progress, resolved)
- `category`: Filter by category

**Example:**
```
GET /issues?status=open&project=PROJECT_ID
```

---

### 6.2 Get Issue by ID (Public)
**GET** `/issues/:id`

---

### 6.3 Create Issue (Authenticated)
**POST** `/issues/project/:projectId`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Safety Concern",
  "description": "There are no safety barriers around the construction site",
  "category": "Safety",
  "priority": "high"
}
```

**Valid priorities:** `low`, `medium`, `high`

**Response:** Returns issue with `_id` - **SAVE THIS ID** for responses

---

### 6.4 Update Issue Status (Official/Admin only)
**PUT** `/issues/:id/status`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "status": "in_progress"
}
```

**Valid statuses:** `open`, `in_progress`, `resolved`

---

### 6.5 Respond to Issue (Official/Admin only)
**POST** `/issues/:id/respond`

**Headers:**
```
Authorization: Bearer <official_or_admin_token>
```

**Request Body:**
```json
{
  "response": "We have addressed the safety concern by installing barriers. Thank you for reporting."
}
```

---

### 6.6 Escalate Issue (Authenticated)
**POST** `/issues/:id/escalate`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "escalatedTo": "OFFICIAL_USER_ID"
}
```

**Note:** Can only escalate to users with `official` or `admin` role

---

## 7. Admin Endpoints

**All require admin role**

### 7.1 Get All Users
**GET** `/admin/users`

**Query Parameters (optional):**
- `role`: Filter by role
- `isActive`: Filter by active status (true/false)
- `isBlocked`: Filter by blocked status (true/false)

**Example:**
```
GET /admin/users?role=citizen&isActive=true
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### 7.2 Get User by ID
**GET** `/admin/users/:id`

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### 7.3 Assign Role
**PUT** `/admin/users/:id/role`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "role": "official"
}
```

**Valid roles:** `citizen`, `volunteer`, `official`, `admin`

---

### 7.4 Block User
**PUT** `/admin/users/:id/block`

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### 7.5 Unblock User
**PUT** `/admin/users/:id/unblock`

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### 7.6 Deactivate User
**PUT** `/admin/users/:id/deactivate`

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### 7.7 Reactivate User
**PUT** `/admin/users/:id/reactivate`

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### 7.8 Delete Comment (Admin)
**DELETE** `/admin/comments/:id`

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### 7.9 Get Platform Statistics
**GET** `/admin/stats`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "totalUsers": 150,
  "totalProjects": 25,
  "activeIssues": 8,
  "completedProjects": 12
}
```

---

## Sample Test Data

### Test Users (Create these first)

#### Citizen
```json
{
  "name": "Alice Citizen",
  "email": "alice@test.com",
  "password": "test123",
  "role": "citizen"
}
```

#### Volunteer
```json
{
  "name": "Bob Volunteer",
  "email": "bob@test.com",
  "password": "test123",
  "role": "volunteer"
}
```

#### Official (Create as citizen, then promote via admin)
```json
{
  "name": "Charlie Official",
  "email": "charlie@test.com",
  "password": "test123",
  "role": "citizen"
}
```
Then use admin to assign `official` role.

#### Admin (Create as citizen, then promote via admin)
```json
{
  "name": "Diana Admin",
  "email": "diana@test.com",
  "password": "test123",
  "role": "citizen"
}
```
Then use admin to assign `admin` role.

**Note:** For initial admin, you may need to manually update MongoDB or create a seed script.

---

### Sample Project
```json
{
  "title": "Community Park Renovation",
  "description": "Renovating the central park with new playground equipment, walking trails, and picnic areas",
  "department": "Parks and Recreation",
  "location": "Central District"
}
```

---

### Sample Budget
```json
{
  "allocatedAmount": 2500000
}
```

---

### Sample Comment
```json
{
  "content": "This is a much-needed project! The park has been neglected for years."
}
```

---

### Sample Issue
```json
{
  "title": "Construction Noise Complaint",
  "description": "The construction work is happening too early in the morning, disturbing residents",
  "category": "Noise",
  "priority": "medium"
}
```

---

## Testing Checklist

### Authentication
- [ ] Signup as citizen
- [ ] Signup as volunteer
- [ ] Try signup with invalid role (should fail)
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail)
- [ ] Logout

### User Profile
- [ ] Get own profile
- [ ] Update profile name
- [ ] Update profile password
- [ ] Deactivate own account

### Projects
- [ ] Get all projects (public)
- [ ] Get project by ID (public)
- [ ] Filter projects by status/department
- [ ] Create project (as official)
- [ ] Update project (as official)
- [ ] Update project status
- [ ] Update project progress
- [ ] Archive project

### Budgets
- [ ] Get budget by project (public)
- [ ] Get budget history (public)
- [ ] Add budget (as official)
- [ ] Update budget (as official)

### Comments
- [ ] Get comments by project (public)
- [ ] Add comment (as citizen)
- [ ] Update own comment
- [ ] Delete own comment
- [ ] Try to update/delete other's comment (should fail)

### Issues
- [ ] Get all issues (public)
- [ ] Get issue by ID (public)
- [ ] Create issue (as citizen)
- [ ] Update issue status (as official)
- [ ] Respond to issue (as official)
- [ ] Escalate issue

### Admin
- [ ] Get all users
- [ ] Get user by ID
- [ ] Assign role to user
- [ ] Block user
- [ ] Unblock user
- [ ] Deactivate user
- [ ] Reactivate user
- [ ] Delete comment (admin)
- [ ] Get platform statistics

---

## Common Issues & Solutions

### Issue: "Authentication required"
**Solution:** Add `Authorization: Bearer <token>` header

### Issue: "Access denied. Insufficient permissions"
**Solution:** Check user role. Some endpoints require specific roles (official, admin)

### Issue: "User not found"
**Solution:** Verify user ID is correct. Use IDs from previous responses

### Issue: "Project not found"
**Solution:** Create project first, then use its ID for budgets/comments/issues

### Issue: "Budget already exists"
**Solution:** Each project can only have one budget. Update existing budget instead

---

## Postman Tips

1. **Environment Variables:** Create variables for:
   - `base_url`: `http://localhost:5000/api`
   - `citizen_token`: JWT token for citizen user
   - `official_token`: JWT token for official user
   - `admin_token`: JWT token for admin user
   - `project_id`: ID of created project
   - `comment_id`: ID of created comment
   - `issue_id`: ID of created issue

2. **Pre-request Scripts:** Auto-save tokens from login responses

3. **Tests:** Add assertions to verify status codes and response structure

4. **Collection Runner:** Run entire collection in sequence for full workflow test

---

## Quick Test Sequence

1. Signup → Login → Get Profile (Citizen)
2. Signup → Login → Get Profile (Official - after role assignment)
3. Create Project (Official)
4. Add Budget to Project (Official)
5. Add Comment to Project (Citizen)
6. Create Issue on Project (Citizen)
7. Respond to Issue (Official)
8. Get All Users (Admin)
9. Get Platform Stats (Admin)

This sequence tests the complete workflow!
