# 📘 Complete Project Documentation - SGIPC Programming Club Website

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Database Schema](#database-schema)
4. [Authentication System](#authentication-system)
5. [Frontend Structure](#frontend-structure)
6. [Backend Structure](#backend-structure)
7. [API Endpoints](#api-endpoints)
8. [Features in Detail](#features-in-detail)
9. [Deployment Guide](#deployment-guide)
10. [Troubleshooting](#troubleshooting)

---

## 1. Project Overview

### What is this Project?
SGIPC is a **full-stack MERN application** for managing a university programming club. It serves as a central hub where:
- Students can participate in competitive programming contests
- Members share blogs and learning resources
- Admins manage users and publish notices
- Everyone stays connected through notifications

### Technology Choices & Why?

#### Frontend: React + Vite
- **React 18**: Component-based, reusable UI with modern hooks
- **Vite**: Lightning-fast development server (5x faster than Create React App)
- **Tailwind CSS**: Utility-first CSS for rapid UI development
- **React Router v6**: Client-side routing for SPA experience

#### Backend: Node.js + Express
- **Express.js**: Minimal, flexible web framework
- **MongoDB**: NoSQL database perfect for flexible schemas
- **Mongoose**: Elegant MongoDB object modeling
- **JWT**: Stateless authentication (no server sessions needed)

#### Why MERN Stack?
1. **JavaScript Everywhere**: Same language for frontend and backend
2. **JSON Data Flow**: Seamless data exchange between layers
3. **Rich Ecosystem**: Massive npm package library
4. **Scalability**: Easy to scale horizontally
5. **Community Support**: Large developer community

---

## 2. Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                      │
│  ┌──────────────────────────────────────────────────┐  │
│  │         React Application (Vite)                  │  │
│  │  ┌────────┐  ┌──────────┐  ┌─────────────────┐  │  │
│  │  │ Pages  │  │Components│  │  Context/State  │  │  │
│  │  │ (Views)│  │  (UI)    │  │  (Auth, Theme)  │  │  │
│  │  └────────┘  └──────────┘  └─────────────────┘  │  │
│  │                      ↓                            │  │
│  │              ┌──────────────┐                     │  │
│  │              │ Axios Client │                     │  │
│  │              └──────────────┘                     │  │
│  └──────────────────┬───────────────────────────────┘  │
└────────────────────┬───────────────────────────────────┘
                     │ HTTP/HTTPS (REST API)
                     │ JSON Data Transfer
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  SERVER (Node.js)                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │         Express.js Application                    │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │  │
│  │  │  Routes  │→ │Middleware│→ │ Controllers  │   │  │
│  │  │ (API)    │  │ (Auth)   │  │ (Logic)      │   │  │
│  │  └──────────┘  └──────────┘  └──────┬───────┘   │  │
│  │                                      ↓           │  │
│  │                            ┌──────────────┐      │  │
│  │                            │   Models     │      │  │
│  │                            │  (Mongoose)  │      │  │
│  │                            └──────┬───────┘      │  │
│  └───────────────────────────────────┬──────────────┘  │
└────────────────────────────────────┬─┬─────────────────┘
                                     │ │
                    ┌────────────────┘ └──────────────┐
                    ↓                                  ↓
         ┌──────────────────┐              ┌──────────────────┐
         │  MongoDB Atlas   │              │  External APIs   │
         │   (Database)     │              │ (Codeforces,     │
         │                  │              │  CodeChef)       │
         └──────────────────┘              └──────────────────┘
```

### Request Flow Example (User Login)

```
1. User enters credentials in AuthModal.jsx (Frontend)
   ↓
2. AuthContext calls login() function
   ↓
3. Axios sends POST request to /api/auth/login
   ↓
4. Express routes request to auth.js router
   ↓
5. Controller validates credentials using User model
   ↓
6. Bcrypt compares hashed password
   ↓
7. JWT token is generated and signed
   ↓
8. Response sent back with token + user data
   ↓
9. AuthContext stores token in localStorage
   ↓
10. User is redirected to dashboard
```

---

## 3. Database Schema

### User Model
```javascript
{
  name: String,              // Full name
  email: String,             // Unique email
  studentId: String,         // Unique student ID
  password: String,          // Bcrypt hashed
  role: String,              // 'admin' or 'member'
  bio: String,               // Profile bio
  profilePicture: String,    // URL or base64
  socialLinks: {
    github: String,
    linkedin: String,
    codeforces: String,
    codechef: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Blog Model
```javascript
{
  title: String,             // Blog title
  content: String,           // Blog content
  author: ObjectId,          // Reference to User
  likes: [ObjectId],         // Array of User IDs who liked
  tags: [String],            // Array of tags
  createdAt: Date,
  updatedAt: Date
}
```

### BlogComment Model
```javascript
{
  blog: ObjectId,            // Reference to Blog
  author: ObjectId,          // Reference to User
  content: String,           // Comment content
  parentComment: ObjectId,   // For nested replies (null for top-level)
  likes: [ObjectId],         // Array of User IDs who liked
  createdAt: Date,
  updatedAt: Date
}
```

### Resource Model
```javascript
{
  title: String,             // Resource title
  description: String,       // Description
  link: String,              // URL to resource
  type: String,              // 'tutorial', 'article', 'video', etc.
  tags: [String],            // Array of tags
  author: ObjectId,          // Reference to User
  likes: [ObjectId],         // Array of User IDs who liked
  createdAt: Date,
  updatedAt: Date
}
```

### ResourceComment Model
```javascript
{
  resource: ObjectId,        // Reference to Resource
  author: ObjectId,          // Reference to User
  content: String,           // Comment content
  parentComment: ObjectId,   // For nested replies
  likes: [ObjectId],         // Array of User IDs who liked
  createdAt: Date,
  updatedAt: Date
}
```

### Notice Model
```javascript
{
  title: String,             // Notice title
  content: String,           // Notice content
  author: ObjectId,          // Reference to User (admin)
  priority: String,          // 'low', 'medium', 'high'
  isPinned: Boolean,         // Pin to top
  createdAt: Date,
  updatedAt: Date
}
```

### Notification Model
```javascript
{
  recipient: ObjectId,       // Reference to User
  sender: ObjectId,          // Reference to User
  type: String,              // 'comment', 'reply', 'like', 'notice'
  content: String,           // Notification message
  link: String,              // Link to relevant resource
  isRead: Boolean,           // Read status
  createdAt: Date
}
```

### Relationships
```
User ──(1:N)──> Blog
User ──(1:N)──> BlogComment
User ──(1:N)──> Resource
User ──(1:N)──> ResourceComment
User ──(1:N)──> Notice
User ──(1:N)──> Notification (as recipient)
User ──(1:N)──> Notification (as sender)
Blog ──(1:N)──> BlogComment
Resource ──(1:N)──> ResourceComment
BlogComment ──(1:N)──> BlogComment (self-referential for replies)
ResourceComment ──(1:N)──> ResourceComment (self-referential for replies)
```

---

## 4. Authentication System

### How JWT Works in This Project

```
┌─────────────────────────────────────────────────────┐
│              REGISTRATION FLOW                       │
└─────────────────────────────────────────────────────┘

1. User fills registration form
2. Frontend sends: { name, email, studentId, password }
3. Backend:
   - Validates input
   - Checks if email/studentId already exists
   - Hashes password: bcrypt.hash(password, 10)
   - Creates user in database
   - Generates JWT: jwt.sign({ userId, role }, JWT_SECRET)
   - Returns: { token, user: { id, name, email, role } }
4. Frontend stores token in localStorage
5. User is authenticated

┌─────────────────────────────────────────────────────┐
│                LOGIN FLOW                            │
└─────────────────────────────────────────────────────┘

1. User enters email + password
2. Frontend sends credentials
3. Backend:
   - Finds user by email
   - Compares: bcrypt.compare(password, user.password)
   - If match: generates JWT token
   - Returns: { token, user }
4. Frontend stores token in localStorage
5. Sets Authorization header for future requests

┌─────────────────────────────────────────────────────┐
│           AUTHENTICATED REQUEST FLOW                 │
└─────────────────────────────────────────────────────┘

1. Frontend makes API request
2. Axios interceptor adds header:
   Authorization: "Bearer <token>"
3. Backend middleware (authenticateToken):
   - Extracts token from header
   - Verifies: jwt.verify(token, JWT_SECRET)
   - Decodes user info from token
   - Attaches user to req.user
4. Route handler can access req.user
5. Response sent back

┌─────────────────────────────────────────────────────┐
│              LOGOUT FLOW                             │
└─────────────────────────────────────────────────────┘

1. User clicks logout
2. Frontend:
   - Removes token from localStorage
   - Clears AuthContext state
   - Redirects to home page
3. No backend call needed (stateless JWT)
```

### Protected Routes

#### Frontend Protection (React Router)
```jsx
<Route 
  path="/blogs" 
  element={
    <ProtectedRoute>
      <Blogs />
    </ProtectedRoute>
  } 
/>
```

#### Backend Protection (Express Middleware)
```javascript
router.get('/blogs', authenticateToken, async (req, res) => {
  // req.user is available here
  const blogs = await Blog.find().populate('author');
  res.json(blogs);
});
```

#### Admin-Only Protection
```javascript
router.delete('/notices/:id', authenticateToken, requireAdmin, async (req, res) => {
  // Only admins can access this
});
```

---

## 5. Frontend Structure

### Component Hierarchy

```
App.jsx
├── ThemeProvider (Context)
│   └── AuthProvider (Context)
│       └── Router
│           ├── Navbar (Always visible)
│           │   ├── ThemeToggle
│           │   ├── NotificationBell
│           │   └── UserMenu
│           └── Routes
│               ├── Home (Public)
│               ├── About (Public)
│               ├── Login/Register Modal (Public)
│               └── Protected Routes
│                   ├── Contests
│                   ├── Blogs
│                   │   └── BlogComment Components
│                   ├── Resources
│                   │   └── ResourceComment Components
│                   ├── Notices
│                   ├── Profile
│                   ├── Settings
│                   └── Admin Routes
│                       ├── Admin Dashboard
│                       ├── AdminNotices
│                       └── AdminProfile
```

### Context API Usage

#### AuthContext
```javascript
// Provides across entire app:
{
  user: { id, name, email, role },
  isAuthenticated: boolean,
  isAdmin: boolean,
  login: (email, password) => Promise,
  register: (userData) => Promise,
  logout: () => void,
  loading: boolean
}
```

#### ThemeContext
```javascript
// Provides across entire app:
{
  theme: 'light' | 'dark',
  toggleTheme: () => void
}
```

### State Management Strategy

1. **Global State** (Context API):
   - Authentication (user, token)
   - Theme preference
   
2. **Component State** (useState):
   - Form inputs
   - Loading states
   - Error messages
   - Modal visibility

3. **Server State** (API calls):
   - Blogs, Resources, Notices
   - User profiles
   - Notifications
   - Contest data

### Routing Structure

```
Public Routes:
  / ..................... Home Page
  /about ................ About Page

Protected Routes (Login Required):
  /blogs ................ Blog Listing & Creation
  /resources ............ Resource Sharing
  /contests ............. Contest Tracking
  /notices .............. Notice Board
  /notifications ........ All Notifications
  /profile .............. Current User Profile
  /profile/:id .......... Other User's Profile
  /settings ............. User Settings

Admin Routes (Admin Login Required):
  /admin ................ Admin Dashboard
  /admin/notices ........ Notice Management
  /admin/profile ........ Admin Profile
  /admin/profile/:id .... View User Profile (Admin)
  /admin/blogs .......... Blog Moderation
  /admin/resources ...... Resource Moderation
```

---

## 6. Backend Structure

### Middleware Chain

```
Request → CORS → JSON Parser → Routes → Auth Middleware → Controller → Response
```

### Middleware Functions

#### 1. authenticateToken
```javascript
// Verifies JWT token and attaches user to request
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};
```

#### 2. requireAdmin
```javascript
// Checks if authenticated user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};
```

### Route Organization

```
/api/auth .............. Authentication (login, register)
/api/users ............. User management
/api/blogs ............. Blog CRUD operations
  ├── GET / ............ Get all blogs
  ├── POST / ........... Create blog
  ├── GET /:id ......... Get single blog
  ├── PUT /:id ......... Update blog
  ├── DELETE /:id ...... Delete blog
  ├── POST /:id/like ... Like/unlike blog
  └── /comments ........ Comment routes
      ├── POST /:blogId/comments ....... Add comment
      ├── POST /comments/:id/replies ... Add reply
      ├── PUT /comments/:id ............ Update comment
      ├── DELETE /comments/:id ......... Delete comment
      └── POST /comments/:id/like ...... Like/unlike comment

/api/resources ......... Resource CRUD operations
  ├── (Similar structure to blogs)
  
/api/notices ........... Notice management
  ├── GET / ............ Get all notices
  ├── POST / ........... Create notice (admin)
  ├── PUT /:id ......... Update notice (admin)
  └── DELETE /:id ...... Delete notice (admin)

/api/notifications ..... Notification management
  ├── GET / ............ Get user notifications
  ├── PUT /:id/read .... Mark as read
  └── DELETE /:id ...... Delete notification

/api/admin ............. Admin operations
  ├── GET /users ....... Get all users
  ├── GET /stats ....... Get platform statistics
  └── PUT /users/:id ... Update user role

/api/contests .......... Contest aggregation
  └── GET / ............ Get contests from Codeforces & CodeChef
```

---

## 7. API Endpoints

### Complete API Reference

#### Authentication

**Register**
```http
POST /api/auth/register
Content-Type: application/json

Request:
{
  "name": "John Doe",
  "email": "john@example.com",
  "studentId": "2021000001",
  "password": "SecurePass123"
}

Response (201):
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64a1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "member"
  }
}
```

**Login**
```http
POST /api/auth/login
Content-Type: application/json

Request:
{
  "email": "john@example.com",
  "password": "SecurePass123"
}

Response (200):
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64a1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "member"
  }
}
```

#### Blogs

**Get All Blogs**
```http
GET /api/blogs
Authorization: Bearer <token>

Response (200):
{
  "blogs": [
    {
      "_id": "64a1234567890abcdef12345",
      "title": "Introduction to Dynamic Programming",
      "content": "Dynamic programming is...",
      "author": {
        "_id": "64a1234567890abcdef12346",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "likes": ["64a1234567890abcdef12347"],
      "tags": ["algorithms", "dp"],
      "createdAt": "2025-10-20T10:30:00.000Z",
      "updatedAt": "2025-10-20T10:30:00.000Z"
    }
  ]
}
```

**Create Blog**
```http
POST /api/blogs
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "title": "My First Blog",
  "content": "This is the content...",
  "tags": ["beginner", "tutorial"]
}

Response (201):
{
  "message": "Blog created successfully",
  "blog": { /* blog object */ }
}
```

**Like Blog**
```http
POST /api/blogs/:blogId/like
Authorization: Bearer <token>

Response (200):
{
  "message": "Blog liked successfully",
  "blog": { /* updated blog with like */ }
}
```

**Add Comment**
```http
POST /api/blogs/:blogId/comments
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "content": "Great explanation!"
}

Response (201):
{
  "message": "Comment added successfully",
  "comment": {
    "_id": "64a1234567890abcdef12348",
    "blog": "64a1234567890abcdef12345",
    "author": {
      "_id": "64a1234567890abcdef12346",
      "name": "John Doe"
    },
    "content": "Great explanation!",
    "parentComment": null,
    "likes": [],
    "createdAt": "2025-10-20T11:00:00.000Z"
  }
}
```

**Add Reply to Comment**
```http
POST /api/blogs/comments/:commentId/replies
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "content": "Thanks for the feedback!"
}

Response (201):
{
  "message": "Reply added successfully",
  "reply": { /* reply object */ }
}
```

#### Contests

**Get All Contests**
```http
GET /api/contests
Authorization: Bearer <token>

Response (200):
{
  "contests": [
    {
      "id": "cf-1234",
      "name": "Codeforces Round #800",
      "platform": "codeforces",
      "status": "running",
      "startTime": "2025-10-22T14:00:00.000Z",
      "endTime": "2025-10-22T16:00:00.000Z",
      "duration": 7200,
      "link": "https://codeforces.com/contest/1234"
    }
  ],
  "summary": {
    "total": 15,
    "running": 2,
    "upcoming": 8,
    "recent": 5,
    "codeforces": 10,
    "codechef": 5
  }
}
```

#### User Profile

**Get Current User Profile**
```http
GET /api/users/profile
Authorization: Bearer <token>

Response (200):
{
  "user": {
    "_id": "64a1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "studentId": "2021000001",
    "role": "member",
    "bio": "Passionate programmer",
    "profilePicture": "https://...",
    "socialLinks": {
      "github": "johndoe",
      "linkedin": "john-doe",
      "codeforces": "john_coder",
      "codechef": "john_chef"
    },
    "createdAt": "2025-10-01T00:00:00.000Z"
  }
}
```

**Update Profile**
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "bio": "Updated bio",
  "socialLinks": {
    "github": "new_github",
    "linkedin": "new_linkedin"
  }
}

Response (200):
{
  "message": "Profile updated successfully",
  "user": { /* updated user */ }
}
```

#### Notifications

**Get Notifications**
```http
GET /api/notifications
Authorization: Bearer <token>

Response (200):
{
  "notifications": [
    {
      "_id": "64a1234567890abcdef12349",
      "recipient": "64a1234567890abcdef12345",
      "sender": {
        "_id": "64a1234567890abcdef12346",
        "name": "Jane Doe"
      },
      "type": "comment",
      "content": "Jane Doe commented on your blog",
      "link": "/blogs/64a1234567890abcdef12345",
      "isRead": false,
      "createdAt": "2025-10-22T10:00:00.000Z"
    }
  ]
}
```

**Mark as Read**
```http
PUT /api/notifications/:notificationId/read
Authorization: Bearer <token>

Response (200):
{
  "message": "Notification marked as read"
}
```

---

## 8. Features in Detail

### Contest Tracking System

**How it Works:**

1. **Data Fetching**:
   - Backend fetches from Codeforces API every 10 minutes
   - Backend fetches from CodeChef API every 10 minutes
   - Results are cached to reduce API calls

2. **Contest Categories**:
   ```javascript
   Running: startTime < now < endTime
   Upcoming: startTime > now
   Recent: endTime < now (within last 7 days)
   ```

3. **Live Countdown Timer**:
   - Uses React useEffect with setInterval
   - Updates every second
   - Shows time until start (for upcoming)
   - Shows time remaining (for running)

4. **Progress Bar**:
   - Calculates: (now - startTime) / duration * 100
   - Visual indicator of contest progress

### Blog System

**Features:**
- **Rich Text Content**: Supports formatted text
- **Nested Comments**: Unlimited nesting depth
- **Real-time Engagement**: Like counts update instantly
- **Author Attribution**: Click author name to view profile
- **Edit/Delete**: Only author can modify

**Comment Tree Structure:**
```
Blog
├── Comment 1
│   ├── Reply 1.1
│   │   └── Reply 1.1.1
│   └── Reply 1.2
├── Comment 2
└── Comment 3
    └── Reply 3.1
```

### Notification System

**Trigger Events:**
1. Someone comments on your blog
2. Someone replies to your comment
3. Someone likes your blog
4. Someone likes your comment
5. Admin posts a new notice

**Notification Flow:**
```
1. User A comments on User B's blog
2. Backend creates notification:
   {
     recipient: User B,
     sender: User A,
     type: 'comment',
     content: 'User A commented on your blog',
     link: '/blogs/:blogId'
   }
3. User B sees notification bell badge
4. User B clicks notification
5. Redirected to blog
6. Notification marked as read
```

### Resource Sharing

**Resource Types:**
- Tutorials
- Articles
- Videos
- Books
- Tools
- Websites

**Workflow:**
1. User submits resource with title, description, link, type
2. Resource appears in resources page
3. Others can comment and discuss
4. Upvote/downvote system (using likes)
5. Filter by type and tags

### Theme System

**Implementation:**

1. **Context Provider**:
   ```javascript
   ThemeProvider wraps entire app
   Provides: { theme, toggleTheme }
   ```

2. **localStorage Persistence**:
   ```javascript
   // On theme change
   localStorage.setItem('theme', 'dark');
   
   // On app load
   const savedTheme = localStorage.getItem('theme') || 'light';
   ```

3. **Tailwind Classes**:
   ```html
   <div className="bg-light-50 dark:bg-dark-950">
   ```

4. **CSS Variables** (Optional Enhancement):
   ```css
   :root[data-theme='dark'] {
     --bg-primary: #0a0a0a;
     --text-primary: #ffffff;
   }
   ```

---

## 9. Deployment Guide

### Frontend Deployment (Vercel/Netlify)

**Step 1: Build the Frontend**
```bash
cd frontend
npm run build
```

**Step 2: Deploy to Vercel**
```bash
npm i -g vercel
vercel --prod
```

**Step 3: Configure Environment Variables**
```
VITE_API_URL=https://your-backend-url.com/api
```

### Backend Deployment (Railway/Render/Heroku)

**Step 1: Prepare for Production**
```javascript
// server.js
const PORT = process.env.PORT || 5000;
```

**Step 2: Create Procfile (for Heroku)**
```
web: node backend/server.js
```

**Step 3: Deploy to Railway**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

**Step 4: Set Environment Variables**
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_production_secret
FRONTEND_URL=https://your-frontend-url.com
NODE_ENV=production
```

### Database Setup (MongoDB Atlas)

**Step 1: Create Cluster**
1. Go to mongodb.com/cloud/atlas
2. Create free cluster
3. Choose region closest to your server

**Step 2: Create Database User**
1. Database Access → Add New Database User
2. Create username and password
3. Grant read/write access

**Step 3: Whitelist IP**
1. Network Access → Add IP Address
2. Allow access from anywhere (0.0.0.0/0) or specific IPs

**Step 4: Get Connection String**
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/sgipc?retryWrites=true&w=majority
```

### Production Checklist

- [ ] Environment variables set correctly
- [ ] Database connection works
- [ ] CORS configured for production domain
- [ ] JWT secret is secure (not default)
- [ ] HTTPS enabled
- [ ] Error logging implemented
- [ ] Rate limiting added (optional)
- [ ] Database backups scheduled
- [ ] Monitoring set up (optional)

---

## 10. Troubleshooting

### Common Issues & Solutions

#### Issue 1: MongoDB Connection Error
```
Error: MongooseServerSelectionError
```

**Solutions:**
1. Check if MongoDB URI is correct in .env
2. Verify database user credentials
3. Check if IP is whitelisted in MongoDB Atlas
4. Ensure internet connection is working
5. Try connecting with MongoDB Compass to test

#### Issue 2: JWT Token Invalid
```
Error: Invalid token
```

**Solutions:**
1. Check if JWT_SECRET is same on login and verification
2. Ensure token is being sent in Authorization header
3. Verify token format: "Bearer <token>"
4. Check if token has expired
5. Clear localStorage and login again

#### Issue 3: CORS Error
```
Access to fetch blocked by CORS policy
```

**Solutions:**
1. Add frontend URL to CORS whitelist:
   ```javascript
   app.use(cors({
     origin: 'http://localhost:3000',
     credentials: true
   }));
   ```
2. Ensure API_URL in frontend matches backend
3. Check if backend is running

#### Issue 4: Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solutions:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

#### Issue 5: React App Not Loading
```
Blank page or "Cannot GET /"
```

**Solutions:**
1. Check browser console for errors
2. Verify Vite dev server is running
3. Check if index.html exists
4. Clear browser cache
5. Try incognito mode

#### Issue 6: Notifications Not Working
```
Notifications not appearing
```

**Solutions:**
1. Check if notificationHelper is creating notifications
2. Verify notification routes are working
3. Check if user is authenticated
4. Look for errors in backend logs
5. Test notification creation manually via Postman

#### Issue 7: Contest Data Not Loading
```
Contests page shows "No contests available"
```

**Solutions:**
1. Check if Codeforces/CodeChef APIs are accessible
2. Look for API rate limiting errors
3. Verify internet connection
4. Check backend logs for fetch errors
5. Try accessing contest APIs directly in browser

#### Issue 8: Dark Mode Not Persisting
```
Theme resets to light mode on refresh
```

**Solutions:**
1. Check if localStorage is enabled in browser
2. Verify ThemeProvider is wrapping App
3. Check localStorage in DevTools
4. Ensure localStorage.getItem('theme') is called on mount
5. Try different browser

### Debug Tips

**1. Enable Detailed Logging**
```javascript
// Backend
console.log('Request:', req.method, req.url);
console.log('User:', req.user);
console.log('Body:', req.body);

// Frontend
console.log('API Response:', response.data);
console.log('Current State:', state);
```

**2. Use Browser DevTools**
- Network tab: Check API requests
- Console tab: Check for errors
- Application tab: Check localStorage
- React DevTools: Inspect component state

**3. Test API with Postman**
- Create collection for all endpoints
- Test without frontend
- Verify request/response format

**4. Check MongoDB with Compass**
- View actual data in database
- Verify schema structure
- Test queries manually

---

## Conclusion

This documentation covers the complete SGIPC project. You now understand:

✅ Overall architecture and data flow  
✅ Database schema and relationships  
✅ Authentication system (JWT)  
✅ Frontend component structure  
✅ Backend API organization  
✅ All features in detail  
✅ Deployment process  
✅ Common issues and solutions  

For questions or issues, refer to:
- README.md for quick setup
- This file for detailed understanding
- GitHub Issues for bug reports
- Stack Overflow for general questions

**Happy Coding! 🚀**
