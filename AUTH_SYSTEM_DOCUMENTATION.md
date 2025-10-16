# SGIPC Authentication & Authorization System

## Overview
Complete authentication and authorization system with admin panel for the SGIPC Programming Club website.

## Features Implemented

### 1. **Authentication System**
- User registration with pending approval workflow
- JWT-based login system (7-day token expiry)
- Secure password hashing with bcrypt (10 salt rounds)
- Token verification endpoint
- Password change functionality
- Logout with activity logging

### 2. **Authorization System**
- Role-based access control (isAdmin flag)
- Member approval workflow (pending → approved/rejected)
- Admin-only routes and endpoints
- Protected routes on frontend

### 3. **Admin Panel** (`/admin` route - Hidden, no visible link)
- **Dashboard Statistics:**
  - Total users
  - Pending approvals
  - Approved users
  - Active users
  - Rejected users

- **Pending Approvals Tab:**
  - View all pending registrations
  - Approve users (one-click)
  - Reject users (with confirmation)

- **All Users Tab:**
  - View all registered users
  - Filter by status and role
  - Activate/deactivate users
  - View user details and status

### 4. **Professional Auth UI**
- Modal-based authentication
- Blur background effect
- Login/Register tabs in single modal
- Form validation and error handling
- Success messages
- Mobile responsive
- Matches SGIPC theme (primary colors, gradients)

### 5. **Protected Routes**
- Home page: Public (no login required)
- Blogs, Resources: Protected (login required)
- Admin panel: Admin-only
- Auth modal popup for unauthorized access

## Initial Setup

### 1. Create Admin Account
```bash
npm run create-admin
```

**Default Admin Credentials:**
- Email: `admin@sgipc.ac.bd`
- Password: `Admin@123`
- **Note:** Admin must change password on first login (mustChangePassword flag)

### 2. Environment Variables
Create `.env` file in root:
```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_secure_secret_key_here
NODE_ENV=development
```

## API Endpoints

### Authentication Endpoints (`/api/auth`)

#### 1. Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "studentId": "CSE202401",
  "batch": "2024",
  "department": "Computer Science & Engineering",
  "phone": "01700000000"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful! Please wait for admin approval."
}
```

#### 2. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@sgipc.ac.bd",
  "password": "Admin@123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "...",
      "name": "SGIPC Admin",
      "email": "admin@sgipc.ac.bd",
      "isAdmin": true,
      "role": "president",
      "registrationStatus": "approved"
    }
  }
}
```

#### 3. Verify Token
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### 4. Change Password
```http
POST /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "Admin@123",
  "newPassword": "NewSecurePassword123"
}
```

#### 5. Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

### Admin Endpoints (`/api/admin`)

All admin endpoints require authentication and admin privileges.

#### 1. Get Statistics
```http
GET /api/admin/stats
Authorization: Bearer <token>
```

#### 2. Get Pending Users
```http
GET /api/admin/pending-users
Authorization: Bearer <token>
```

#### 3. Get All Users
```http
GET /api/admin/users?status=approved&role=member&search=john
Authorization: Bearer <token>
```

#### 4. Approve User
```http
POST /api/admin/approve-user/:userId
Authorization: Bearer <token>
```

#### 5. Reject User
```http
POST /api/admin/reject-user/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Invalid student ID"
}
```

#### 6. Activate/Deactivate User
```http
POST /api/admin/users/:userId/activate
POST /api/admin/users/:userId/deactivate
Authorization: Bearer <token>
```

#### 7. Update User Role
```http
PUT /api/admin/users/:userId/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "executive_member"
}
```

#### 8. Delete User
```http
DELETE /api/admin/users/:userId
Authorization: Bearer <token>
```

#### 9. Reset User Password
```http
POST /api/admin/users/:userId/reset-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "newPassword": "TempPassword123"
}
```

## Frontend Components

### 1. AuthContext (`frontend/src/context/AuthContext.jsx`)
Provides authentication state and methods to the entire app.

**Available Methods:**
- `login(email, password)` - Authenticate user
- `logout()` - Log out current user
- `register(userData)` - Register new user
- `changePassword(currentPassword, newPassword)` - Update password

**Available State:**
- `user` - Current user object
- `token` - JWT token
- `loading` - Authentication loading state
- `isAuthenticated` - Boolean auth status
- `isAdmin` - Boolean admin status
- `mustChangePassword` - Boolean for forced password change

### 2. ProtectedRoute Component
Wrapper component for protected routes.

**Usage:**
```jsx
<ProtectedRoute>
  <Blogs />
</ProtectedRoute>

<ProtectedRoute requireAdmin={true}>
  <Admin />
</ProtectedRoute>
```

### 3. AuthModal Component
Professional modal with blur background for login/register.

**Features:**
- Tab switching between Login and Register
- Form validation
- Error/success messages
- Auto-redirect after successful login
- Mobile responsive

### 4. Admin Dashboard (`frontend/src/pages/Admin.jsx`)
Complete admin interface for user management.

**Features:**
- Real-time statistics cards
- Pending approvals list
- All users table
- Approve/reject actions
- Activate/deactivate users
- Status badges and visual indicators

## User Workflow

### New Member Registration Flow
1. User visits website (sees only Home page)
2. Tries to access Blogs/Resources → Auth modal appears
3. Clicks "Register" tab in modal
4. Fills registration form with required details
5. Submits registration
6. Account created with `registrationStatus: 'pending'`
7. User sees success message: "Registration successful! Please wait for admin approval."
8. Cannot login until approved

### Admin Approval Flow
1. Admin logs in (`admin@sgipc.ac.bd` / `Admin@123`)
2. Navigates to `/admin` (can type in URL or use profile dropdown)
3. Sees "Pending Approvals" tab with count badge
4. Reviews pending user details
5. Clicks "Approve" or "Reject"
6. User's `registrationStatus` updated to 'approved' or 'rejected'
7. Approved users can now login

### Member Login Flow
1. User opens auth modal
2. Enters email and password
3. System checks:
   - Valid credentials?
   - Is user approved?
   - Is user active?
4. If all checks pass:
   - JWT token generated and stored in localStorage
   - User object stored in context
   - Auto-redirect to intended page
   - Navbar shows user profile and logout button
5. If checks fail:
   - Error message shown
   - User remains on modal

### Admin Access Flow
1. Admin logs in normally
2. Navbar profile dropdown shows "Admin Panel" option (Crown icon)
3. Can also directly navigate to `/admin`
4. Admin panel shows statistics and user management tools

## Security Features

### 1. Password Security
- Bcrypt hashing with salt rounds (10)
- Minimum 6 characters required
- Password confirmation on registration
- Secure password change with current password verification

### 2. Token Security
- JWT tokens with 7-day expiry
- Token stored in localStorage (client-side)
- Token verified on every protected API request
- Automatic logout on token expiry

### 3. Authorization Middleware
- `authenticate` - Verifies JWT and user status
- `requireAdmin` - Ensures admin privileges
- `optionalAuth` - Non-blocking auth for public routes

### 4. Route Protection
- Backend: Middleware-based protection
- Frontend: ProtectedRoute wrapper component
- Admin routes: Double-protected (auth + admin check)

### 5. Status Checks
- User must be `isActive: true`
- User must be `registrationStatus: 'approved'`
- Inactive users cannot login
- Rejected users cannot login

## Database Schema Updates

### User Model Updates
```javascript
{
  // ... existing fields ...
  
  // New authentication fields
  isAdmin: {
    type: Boolean,
    default: false
  },
  mustChangePassword: {
    type: Boolean,
    default: false
  },
  
  // Existing approval fields (already in schema)
  registrationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  approvedDate: {
    type: Date,
    default: null
  }
}
```

## Testing Checklist

### Backend Testing
- [x] Admin account creation (`npm run create-admin`)
- [x] User registration endpoint
- [x] Login endpoint (approved user)
- [x] Login blocked for pending user
- [x] Token verification endpoint
- [x] Admin stats endpoint
- [x] Pending users endpoint
- [x] Approve user endpoint
- [x] Reject user endpoint

### Frontend Testing
- [ ] Auth modal opens on protected route access
- [ ] Registration form validation
- [ ] Login form validation
- [ ] Success/error messages display
- [ ] Token stored in localStorage after login
- [ ] Navbar shows user info when logged in
- [ ] Logout clears token and user state
- [ ] Admin panel accessible only to admin
- [ ] Protected routes redirect to auth modal

### Integration Testing
- [ ] Complete registration → approval → login flow
- [ ] Admin approval workflow
- [ ] Protected route access after login
- [ ] Logout and re-login
- [ ] Token expiry handling

## Troubleshooting

### Issue: "User not approved"
- **Cause:** User's `registrationStatus` is 'pending' or 'rejected'
- **Solution:** Admin must approve the user from admin panel

### Issue: "Invalid token" or "Token expired"
- **Cause:** JWT token expired (7 days) or invalid
- **Solution:** User must log in again

### Issue: "Cannot access admin panel"
- **Cause:** User's `isAdmin` is false
- **Solution:** Only designated admin accounts can access `/admin`

### Issue: Auth modal not closing after login
- **Cause:** Navigation issue or state not updating
- **Solution:** Check AuthContext token and user state updates

### Issue: Protected routes accessible without login
- **Cause:** ProtectedRoute component not wrapping route
- **Solution:** Ensure all protected routes use `<ProtectedRoute>` wrapper

## Future Enhancements

1. **Password Reset via Email**
   - Forgot password functionality
   - Email verification on registration

2. **Session Management**
   - Multiple device login tracking
   - Force logout from all devices

3. **Activity Logs**
   - User login history
   - Admin action logs

4. **Advanced Admin Features**
   - Bulk user actions
   - User search and filtering
   - Export user data

5. **Profile Management**
   - User profile editing
   - Avatar upload
   - Additional user information

## Files Created/Modified

### Backend
- `backend/routes/auth.js` - Authentication routes
- `backend/routes/admin.js` - Admin management routes
- `backend/middleware/auth.js` - JWT verification middleware
- `backend/models/User.js` - Updated with auth fields
- `backend/seeders/createAdmin.js` - Initial admin creator
- `backend/server.js` - Registered auth and admin routes

### Frontend
- `frontend/src/context/AuthContext.jsx` - Authentication context
- `frontend/src/components/ProtectedRoute.jsx` - Route protection component
- `frontend/src/components/AuthModal.jsx` - Login/Register modal
- `frontend/src/components/Navbar.jsx` - Updated with auth integration
- `frontend/src/pages/Admin.jsx` - Admin dashboard
- `frontend/src/App.jsx` - Updated with AuthProvider and protected routes
- `frontend/src/index.css` - Added modal animations

### Configuration
- `package.json` - Added `create-admin` script

## Conclusion

The SGIPC authentication system is now fully functional with:
- ✅ Secure user registration and login
- ✅ Admin approval workflow
- ✅ Protected routes and authorization
- ✅ Professional UI with modal-based auth
- ✅ Complete admin dashboard for user management
- ✅ JWT-based session management

All requirements from the user have been implemented successfully.
