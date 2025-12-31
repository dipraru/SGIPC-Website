<div align="center">

# 🚀 SGIPC Programming Club

### *A Modern Full-Stack Platform for Competitive Programming Community*

[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

[Features](#-key-features) • [Tech Stack](#️-tech-stack) • [Getting Started](#-getting-started) • [API Docs](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 📖 Overview

**SGIPC (Special Group Interested in Programming Contest)** is a comprehensive full-stack web application designed to empower university programming clubs with modern tools for competitive programming, knowledge sharing, and community engagement. Built with the MERN stack, it provides a seamless experience for both administrators and members.

### ✨ What Makes It Special

- 🎨 **Beautiful UI/UX** - Modern design with dark/light mode support and smooth animations
- 🔐 **Secure Authentication** - JWT-based authentication with role-based access control
- ⚡ **Real-time Updates** - Live notifications, contest tracking, and leaderboards
- 📱 **Fully Responsive** - Optimized for mobile, tablet, and desktop devices
- 🛡️ **Production Ready** - Comprehensive error handling and security measures

---

## 🎯 Key Features

### For Members

| Feature | Description |
|---------|-------------|
| **Contest Tracking** | Live contests from Codeforces & CodeChef with countdown timers |
| **Blog Platform** | Create, share, and discuss programming topics with nested comments |
| **Resource Library** | Access curated programming resources with community discussions |
| **Profile Management** | Customize profiles with competitive programming handles (CF, AtCoder, etc.) |
| **Notifications** | Real-time updates for comments, likes, and important announcements |
| **Notice Board** | Stay informed with official club announcements |

### For Administrators

| Feature | Description |
|---------|-------------|
| **User Management** | Approve registrations, manage roles, and moderate users |
| **Content Moderation** | Review and manage blogs, resources, and comments |
| **Notice System** | Create and publish priority-based announcements |
| **Analytics Dashboard** | Monitor platform statistics and user engagement |
| **Ban Management** | Temporary or permanent bans with automatic expiry handling |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 18** | Modern UI library with Hooks |
| **React Router v6** | Client-side routing |
| **Tailwind CSS** | Utility-first styling |
| **Axios** | HTTP client for API calls |
| **Framer Motion** | Smooth animations |
| **Lucide React** | Modern icon library |
| **Vite** | Lightning-fast build tool |

### Backend
| Technology | Purpose |
|-----------|---------|
| **Node.js** | JavaScript runtime |
| **Express.js** | Web application framework |
| **MongoDB** | NoSQL database |
| **Mongoose** | ODM for MongoDB |
| **JWT** | Secure authentication |
| **Bcrypt.js** | Password hashing |

### DevOps & Tools
- **Nodemon** - Auto-restart during development
- **Concurrently** - Run multiple processes
- **ESM Modules** - Modern JavaScript modules
- **dotenv** - Environment management

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (local or Atlas) - [Setup Guide](https://www.mongodb.com/cloud/atlas)
- **Git** - [Download](https://git-scm.com/)

### Installation

#### 1️⃣ Clone the Repository

```bash
git clone https://github.com/dipraru/SGIPC-Website.git
cd SGIPC-Website
```

#### 2️⃣ Install Dependencies

```bash
# Install all dependencies (backend + frontend) in one command
npm run install-all
```

#### 3️⃣ Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sgipc?retryWrites=true&w=majority

# Authentication
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long

# Server
PORT=5000
NODE_ENV=development

# Frontend (for CORS)
FRONTEND_URL=http://localhost:5173
```

> **Note:** Replace `MONGODB_URI` with your actual MongoDB connection string from [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).

#### 4️⃣ Create Admin Account

```bash
npm run create-admin
```

Follow the interactive prompts to set up your admin credentials.

#### 5️⃣ Start Development Servers

```bash
# Run both backend and frontend concurrently (Recommended)
npm run dev
```

**Your application is now running:**
- 🎨 Frontend: [http://localhost:5173](http://localhost:5173)
- 🔌 Backend API: [http://localhost:5000](http://localhost:5000)

### Alternative: Run Separately

```bash
# Terminal 1 - Backend
npm run backend

# Terminal 2 - Frontend
npm run frontend
```

---

## 📝 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Run both backend and frontend concurrently |
| `npm run backend` | Start backend server only |
| `npm run frontend` | Start frontend development server |
| `npm run install-all` | Install all dependencies for both projects |
| `npm run build` | Build frontend for production |
| `npm run create-admin` | Create a new admin user |
| `npm run fix-passwords` | Utility to reset user passwords |

---

## 📁 Project Structure

```
SGIPC-Website/
├── backend/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── middleware/
│   │   └── auth.js                  # JWT authentication & authorization
│   ├── models/
│   │   ├── User.js                  # User schema with roles
│   │   ├── Blog.js                  # Blog posts
│   │   ├── BlogComment.js           # Nested comments
│   │   ├── Contest.js               # Contest tracking
│   │   ├── Leaderboard.js           # User rankings
│   │   ├── Notice.js                # Announcements
│   │   ├── Notification.js          # Real-time notifications
│   │   ├── Problem.js               # Problem archive
│   │   ├── Resource.js              # Learning resources
│   │   ├── ResourceComment.js       # Resource discussions
│   │   ├── Submission.js            # Contest submissions
│   │   ├── Team.js                  # Team management
│   │   └── index.js                 # Model exports
│   ├── routes/
│   │   ├── auth.js                  # Authentication endpoints
│   │   ├── users.js                 # User management
│   │   ├── blogs.js                 # Blog CRUD operations
│   │   ├── resources.js             # Resource management
│   │   ├── contests.js              # Contest tracking
│   │   ├── notices.js               # Notice board
│   │   ├── notifications.js         # Notification system
│   │   └── admin.js                 # Admin panel
│   ├── seeders/
│   │   ├── createAdmin.js           # Admin creation script
│   │   └── fixPasswords.js          # Password utilities
│   ├── utils/
│   │   └── notificationHelper.js    # Notification logic
│   └── server.js                    # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthModal.jsx        # Login/Register modal
│   │   │   ├── Navbar.jsx           # Navigation with notifications
│   │   │   ├── ProtectedRoute.jsx   # Route protection
│   │   │   └── ThemeToggle.jsx      # Dark/Light mode switcher
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # Auth state management
│   │   │   └── ThemeContext.jsx     # Theme state management
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Landing page
│   │   │   ├── About.jsx            # About page
│   │   │   ├── Blogs.jsx            # Blog listing & creation
│   │   │   ├── Resources.jsx        # Resource library
│   │   │   ├── Contests.jsx         # Contest tracking
│   │   │   ├── Notices.jsx          # Notice board
│   │   │   ├── Profile.jsx          # User profile
│   │   │   ├── Settings.jsx         # User settings
│   │   │   ├── Admin.jsx            # Admin dashboard
│   │   │   ├── AdminNotices.jsx     # Notice management
│   │   │   ├── AdminProfile.jsx     # Admin profile
│   │   │   └── AllNotifications.jsx # Notification center
│   │   ├── services/
│   │   │   ├── api.js               # API client configuration
│   │   │   └── resourceAPI.js       # Resource API calls
│   │   ├── utils/
│   │   │   └── timeUtils.js         # Date/time formatting
│   │   ├── App.jsx                  # Root component with routing
│   │   ├── main.jsx                 # React entry point
│   │   ├── App.css                  # Component styles
│   │   └── index.css                # Global styles & Tailwind
│   ├── index.html                   # HTML template
│   ├── vite.config.js               # Vite configuration
│   ├── tailwind.config.js           # Tailwind configuration
│   ├── postcss.config.js            # PostCSS configuration
│   └── package.json                 # Frontend dependencies
├── .env                             # Environment variables (git-ignored)
├── .gitignore                       # Git ignore rules
├── package.json                     # Root dependencies & scripts
├── PROJECT_DOCUMENTATION.md         # Detailed documentation
└── README.md                        # This file
```

---

## 🌍 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MONGODB_URI` | ✅ Yes | - | MongoDB connection string |
| `JWT_SECRET` | ✅ Yes | - | Secret key for JWT token generation |
| `PORT` | ❌ No | 5000 | Backend server port |
| `NODE_ENV` | ❌ No | development | Environment mode (development/production) |
| `FRONTEND_URL` | ❌ No | http://localhost:3000 | Frontend URL for CORS |

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Core Endpoints

#### 🔐 Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | Login user | ❌ |
| POST | `/logout` | Logout user | ✅ |
| GET | `/me` | Get current user info | ✅ |
| POST | `/change-password` | Change password | ✅ |

**Example: Register**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePass123",
    "studentId": "CSE202401",
    "batch": "2024",
    "department": "Computer Science & Engineering",
    "phone": "01712345678"
  }'
```

**Example: Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePass123"
  }'
```

#### 📝 Blogs (`/api/blogs`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all blogs | ✅ |
| GET | `/:id` | Get single blog | ✅ |
| POST | `/` | Create blog | ✅ |
| PUT | `/:id` | Update blog | ✅ |
| DELETE | `/:id` | Delete blog | ✅ |
| POST | `/:id/comments` | Add comment | ✅ |
| POST | `/:id/like` | Like/unlike blog | ✅ |

#### 📚 Resources (`/api/resources`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all resources | ✅ |
| GET | `/:id` | Get single resource | ✅ |
| POST | `/` | Create resource | ✅ |
| PUT | `/:id` | Update resource | ✅ |
| DELETE | `/:id` | Delete resource | ✅ |
| POST | `/:id/comments` | Add comment | ✅ |

#### 🏆 Contests (`/api/contests`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all contests | ✅ |
| GET | `/:id` | Get single contest | ✅ |

#### 🔔 Notifications (`/api/notifications`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get user notifications | ✅ |
| PATCH | `/:id/read` | Mark notification as read | ✅ |
| PATCH | `/mark-all-read` | Mark all as read | ✅ |
| DELETE | `/:id` | Delete notification | ✅ |

#### 👑 Admin (`/api/admin`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/users` | Get all users | ✅ Admin |
| GET | `/pending-users` | Get pending approvals | ✅ Admin |
| POST | `/approve-user/:id` | Approve user | ✅ Admin |
| POST | `/reject-user/:id` | Reject user | ✅ Admin |
| POST | `/ban-user/:id` | Ban user | ✅ Admin |
| POST | `/unban-user/:id` | Unban user | ✅ Admin |
| GET | `/stats` | Get platform statistics | ✅ Admin |

> **📖 For complete API documentation with request/response examples, see [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)**

---

## 🎨 Features Showcase

### Dark/Light Mode
- ☀️ **Light Mode** - Clean, bright interface for daylight
- 🌙 **Dark Mode** - Easy on the eyes for night coding
- 🔄 **Smooth Transitions** - 300ms animated theme switching
- 💾 **Persistent** - Remembers your preference across sessions
- 🖥️ **System Detection** - Automatically detects OS preference

### User Roles & Permissions

```
Admin ─────────┬─────── Full access to all features
               │
Member ────────┼─────── Create blogs, comments, view resources
               │
Pending ───────┴─────── Limited access until approved
```

**Available Roles:**
- 👑 Admin
- 🏆 President
- 📝 General Secretary
- 💰 Treasurer
- 📋 Organizing Secretary
- 🤝 Assistant General Secretary
- 📊 Batch Representative
- 🎯 Contest Manager
- 📚 Workshop Manager
- ⭐ Executive Member
- 👤 Member (default)

---

## 🚀 Deployment

### Deploy to Production

#### Backend Deployment (Heroku/Railway)

1. Set environment variables on hosting platform
2. Ensure `NODE_ENV=production`
3. Update CORS origin to production frontend URL

```bash
# Example for Railway
railway init
railway add
railway up
```

#### Frontend Deployment (Vercel/Netlify)

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Deploy the `dist` folder

3. Set environment variables:
   ```
   VITE_API_URL=https://your-backend-url.com/api
   ```

### Production Checklist

- [ ] Change JWT_SECRET to a strong random string
- [ ] Use production MongoDB cluster
- [ ] Enable MongoDB authentication
- [ ] Configure CORS for production domains
- [ ] Set up SSL/TLS certificates
- [ ] Enable rate limiting
- [ ] Configure logging and monitoring
- [ ] Set up automated backups
- [ ] Test all features in production environment

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### How to Contribute

1. **Fork the Repository**
   ```bash
   # Click the 'Fork' button on GitHub
   ```

2. **Clone Your Fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/SGIPC-Website.git
   cd SGIPC-Website
   ```

3. **Create a Feature Branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

4. **Make Your Changes**
   - Write clean, readable code
   - Follow existing code style
   - Add comments for complex logic
   - Test thoroughly

5. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "✨ feat: add amazing feature"
   ```

6. **Push to Your Fork**
   ```bash
   git push origin feature/amazing-feature
   ```

7. **Open a Pull Request**
   - Go to the original repository
   - Click "New Pull Request"
   - Describe your changes clearly

### Contribution Guidelines

- 📝 Follow the existing code style and conventions
- ✅ Test your changes before submitting
- 📚 Update documentation if needed
- 🐛 Include issue number if fixing a bug
- 💬 Write clear commit messages
- 🔄 Keep pull requests focused on a single feature/fix

### Code Style

```javascript
// Use descriptive variable names
const userNotifications = await getNotifications(userId);

// Add JSDoc comments for functions
/**
 * Fetches user notifications from the database
 * @param {string} userId - The user's ID
 * @returns {Promise<Array>} Array of notifications
 */
async function getNotifications(userId) {
  // Implementation
}
```

---

## 🐛 Troubleshooting

### Common Issues and Solutions

#### Port Already in Use

```bash
# Find and kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Find and kill process on port 5173 (frontend)
lsof -ti:5173 | xargs kill -9
```

#### MongoDB Connection Error

```
✅ Check .env file exists in root directory
✅ Verify MONGODB_URI is correct
✅ Ensure MongoDB is running (if local)
✅ Check network firewall settings
✅ Verify MongoDB Atlas IP whitelist (if using Atlas)
```

#### Frontend Can't Connect to Backend

```
✅ Ensure backend is running on port 5000
✅ Check VITE_API_URL in frontend/.env
✅ Verify CORS settings in backend/server.js
✅ Check browser console for errors
```

#### Theme Not Persisting

```
✅ Clear browser cache and localStorage
✅ Check browser console for errors
✅ Verify ThemeContext is wrapping the app
✅ Test in incognito mode
```

#### Authentication Issues

```
✅ Check token is being sent in Authorization header
✅ Verify JWT_SECRET matches in backend
✅ Clear localStorage and login again
✅ Check token expiration (default: 7 days)
```

### Getting Help

- 📧 Email: [dipra5565@gmail.com](mailto:dipra5565@gmail.com)
- 🐛 Issues: [GitHub Issues](https://github.com/dipraru/SGIPC-Website/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/dipraru/SGIPC-Website/discussions)

---

## 📚 Documentation

- **[PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)** - Comprehensive technical documentation

---

## 📄 License

This project is licensed under the **ISC License**.

```
ISC License

Copyright (c) 2024 Dipra Datta

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

---

## 👨‍💻 Author

<div align="center">

### **Dipra Datta**

[![GitHub](https://img.shields.io/badge/GitHub-dipraru-181717?style=flat-square&logo=github)](https://github.com/dipraru)
[![Email](https://img.shields.io/badge/Email-dipra5565%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:dipra5565@gmail.com)

*Full Stack Developer | Competitive Programmer | Open Source Enthusiast*

</div>

---

## 🙏 Acknowledgments

- **Codeforces** - Contest API integration
- **CodeChef** - Contest data provider
- **MongoDB Atlas** - Database hosting
- **Vercel** - Frontend hosting
- **Railway** - Backend hosting
- **Tailwind CSS** - Beautiful utility-first CSS framework
- **Lucide** - Elegant icon library
- **Framer Motion** - Smooth animations

---

## 🌟 Show Your Support

If you find this project helpful, please consider:

- ⭐ **Star this repository** on GitHub
- 🐛 **Report bugs** via GitHub Issues
- 💡 **Suggest features** via GitHub Discussions
- 🤝 **Contribute** by submitting pull requests
- 📢 **Share** with your fellow developers

---

<div align="center">

### 💙 Made with passion for the programming community

**[⬆ Back to Top](#-sgipc-programming-club)**

---

*Last Updated: January 2026*

</div>
