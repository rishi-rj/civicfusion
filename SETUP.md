# Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or connection string)

## Installation Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` file:**
   Create a `.env` file in the root directory with the following content:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/civicfusion
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

3. **Start MongoDB:**
   Make sure MongoDB is running on your system. If using a local installation:
   ```bash
   mongod
   ```
   Or use MongoDB Atlas connection string in `.env` file.

4. **Start the server:**
   ```bash
   npm run dev
   ```

5. **Verify the server is running:**
   Visit `http://localhost:5000/api/health` in your browser or use:
   ```bash
   curl http://localhost:5000/api/health
   ```

## Testing the API

### 1. Signup (Public)
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "citizen"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Get Profile (Authenticated)
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Create Project (Official/Admin only)
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Road Construction",
    "description": "Building new road in downtown",
    "department": "Public Works",
    "location": "Downtown"
  }'
```

## Notes
- All passwords are hashed using bcryptjs
- JWT tokens expire after 7 days
- Public signup only allows 'citizen' or 'volunteer' roles
- Only officials and admins can create/manage projects
- All routes are fully functional and ready for frontend integration
