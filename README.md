# 🚀 SGIPC - Programming Club Website# SGIPC - Programming Club Website



<div align="center">A modern, professional website for SGIPC (Programming Club) with competitive programming features, dark/light mode support, and a fully integrated backend.



![SGIPC Logo](https://img.shields.io/badge/SGIPC-Programming%20Club-blue?style=for-the-badge)## 🚀 Features

[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)- **🎨 Dark/Light Mode** - Beautiful theme switcher with persistence

[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)- **🔐 Role-based Authentication System** (Ready for implementation)

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)- **🏆 Competitive Programming Contests**

- **📝 Blog Platform with Comments & Nested Replies**

A comprehensive full-stack web application for managing a university programming club with features including contest tracking, blog system, resource sharing, and user management.- **📚 Resource Sharing System**

- **👥 Team Formation & Management**

[Features](#features) • [Tech Stack](#tech-stack) • [Installation](#installation) • [Usage](#usage) • [Contributing](#contributing)- **📢 Notice Board & Notifications**

- **💻 Problem Archive from Multiple Judges**

</div>- **🏅 Real-time Leaderboards**

- **📱 Fully Responsive Design**

---

## 🛠️ Tech Stack

## 📋 Table of Contents

### Frontend

- [About](#about)- React 18

- [Features](#features)- React Router v6

- [Tech Stack](#tech-stack)- Tailwind CSS

- [Project Structure](#project-structure)- Framer Motion (animations)

- [Installation](#installation)- Lucide React (icons)

- [Usage](#usage)- Axios (API calls)

- [Environment Variables](#environment-variables)- Vite (build tool)

- [API Documentation](#api-documentation)

- [Contributing](#contributing)### Backend

- [License](#license)- Node.js

- Express.js

---- MongoDB with Mongoose

- JWT Authentication

## 🎯 About

## 📦 Installation & Setup

**SGIPC (Shah Jalal University Inter-University Programming Club)** is a modern, feature-rich platform designed to connect programming enthusiasts, facilitate competitive programming, and foster a collaborative learning environment. The platform enables students to participate in contests, share knowledge through blogs, access learning resources, and stay updated with club activities.

### Quick Start (Recommended)

---

```bash

## ✨ Features# 1. Install all dependencies

npm run install-all

### 🔐 Authentication & Authorization

- **JWT-based Authentication** - Secure user login and registration# 2. Create .env file in root directory

- **Role-based Access Control** - Separate admin and user permissions# MONGODB_URI=your_mongodb_connection_string

- **Protected Routes** - Client-side and server-side route protection# PORT=5000

- **Password Encryption** - Bcrypt hashing for secure password storage# NODE_ENV=development



### 🏆 Contest Management# 3. Run both frontend and backend together

- **Live Contest Tracking** - Real-time contest data from Codeforces and CodeChefnpm run dev

- **Contest Categories** - Running, Upcoming, and Recent contests```

- **Live Countdown Timers** - Dynamic countdown for contest start/end

- **Platform Filtering** - Filter contests by platform (Codeforces/CodeChef)That's it! The application will be running at:

- **Progress Bars** - Visual progress indicators for running contests- **Frontend**: http://localhost:3000

- **Backend API**: http://localhost:5000

### 📝 Blog System

- **Create & Edit Blogs** - Rich text blog creation with markdown support### Alternative: Run Separately

- **Comment System** - Nested comments with reply functionality

- **Like/Unlike** - Interactive engagement on blogs and comments**Terminal 1 - Backend:**

- **Author Profiles** - Click on author names to view their profiles```bash

- **Real-time Updates** - Live comment and like count updatesnpm run backend

```

### 📚 Resources

- **Resource Sharing** - Upload and share programming resources**Terminal 2 - Frontend:**

- **Comment & Discuss** - Interactive discussions on resources```bash

- **Categorization** - Organized resource managementnpm run frontend

```

### 🔔 Notifications

- **Real-time Notifications** - Instant updates for user interactions## 🎨 Design Features

- **Notification Types** - Comments, replies, likes, and system notifications

- **Mark as Read** - Track read/unread notifications- **🌙 Dark/Light Mode** - Toggle between themes with smooth transitions

- **Notification Center** - Centralized notification management- **💾 Theme Persistence** - Your preference is saved automatically

- **📱 Responsive Design** - Mobile, tablet, and desktop optimized

### 📢 Notices- **✨ Smooth Animations** - Professional transitions and effects

- **Admin Notices** - Important announcements from administrators- **🎯 Grid Background** - Competitive programming aesthetic

- **Notice Management** - Create, edit, and delete notices (admin only)- **💎 Glassmorphism Effects** - Modern UI design

- **Pinned Notices** - Highlight important notices- **🎨 Custom Color Palette** - Optimized for readability in both themes

- **♿ Accessible** - WCAG compliant with keyboard navigation

### 👤 User Profiles

- **Profile Customization** - Update bio, social links, and profile picture## 📱 Pages

- **Activity Tracking** - View user's blogs, comments, and contributions

- **Public Profiles** - View other users' profiles- ✅ **Home** - Hero section, features, upcoming contests, recent blogs

- **Statistics Dashboard** - Personal performance metrics- ✅ **Blogs** - Full CRUD, comments, nested replies, like/dislike, search & filters

- 🔜 **Resources** - Share and discover learning materials

### 👑 Admin Dashboard- 🔜 **Contests** - Browse and register for programming contests

- **User Management** - View and manage all users- 🔜 **Problems** - Practice problems from various judges

- **Content Moderation** - Manage blogs, resources, and comments- 🔜 **Teams** - Create and manage teams (max 3 members)

- **Notice Management** - Create and publish announcements- 🔜 **Profile** - User dashboard and statistics

- **Analytics** - View platform statistics and insights- 🔜 **Admin Panel** - For authorized roles (President, etc.)



### 🎨 UI/UX Features## 🔐 User Roles

- **Dark/Light Mode** - Seamless theme switching with persistent preference

- **Responsive Design** - Mobile-first, fully responsive layout- President

- **Modern Animations** - Smooth transitions and micro-interactions- General Secretary

- **Professional Design** - Clean, intuitive user interface- Treasurer

- **Loading States** - Skeleton loaders and loading indicators- Organizing Secretary

- **Error Handling** - User-friendly error messages- Assistant General Secretary

- Assistant Organizing Secretary

---- Batch Representative

- Contest Manager

## 🛠️ Tech Stack- Assistant Contest Manager

- Workshop Manager

### Frontend- Assistant Workshop Manager

- **React 18** - Modern React with Hooks- Executive Member

- **React Router v6** - Client-side routing- Member

- **Tailwind CSS** - Utility-first CSS framework

- **Axios** - HTTP client for API calls## 🎯 Theme System

- **Lucide React** - Beautiful icon library

- **Framer Motion** - Animation library### Features

- **Vite** - Next-generation frontend tooling- 🌙 **Dark Mode** - Perfect for night coding

- ☀️ **Light Mode** - Optimized for daylight

### Backend- 🔄 **Smooth Transitions** - 300ms color animations

- **Node.js** - JavaScript runtime- 💾 **Auto-Save** - Theme preference stored in localStorage

- **Express.js** - Web application framework- 🖥️ **System Detection** - Automatically detects OS preference

- **MongoDB** - NoSQL database- 📍 **Toggle Button** - Located in navbar, beautifully animated

- **Mongoose** - MongoDB object modeling

- **JWT** - JSON Web Tokens for authentication### Usage

- **Bcrypt.js** - Password hashingClick the Sun/Moon icon in the navbar to toggle between themes. Your preference will be saved automatically and persist across sessions.

- **CORS** - Cross-Origin Resource Sharing

## 📚 Documentation

### Development Tools

- **Nodemon** - Auto-restart development server- **[COMPLETE_SETUP.md](COMPLETE_SETUP.md)** - Comprehensive setup guide

- **Concurrently** - Run multiple commands concurrently- **[CHANGES_SUMMARY.md](CHANGES_SUMMARY.md)** - All changes and fixes

- **ESM Modules** - Modern JavaScript module system- **[THEME_GUIDE.md](THEME_GUIDE.md)** - Theme system visual guide

- **dotenv** - Environment variable management- **[BLOGS_FEATURES.md](BLOGS_FEATURES.md)** - Blog page features

- **[QUICKSTART.md](QUICKSTART.md)** - Quick start guide

---

## 🔧 Scripts

## 📁 Project Structure

```bash

```npm run dev          # Run both frontend and backend

MainProject/npm run backend      # Run backend only

├── backend/npm run frontend     # Run frontend only

│   ├── config/npm run install-all  # Install all dependencies

│   │   └── db.js                 # MongoDB configurationnpm run build        # Build frontend for production

│   ├── middleware/```

│   │   └── auth.js               # Authentication middleware

│   ├── models/## 🐛 Troubleshooting

│   │   ├── User.js               # User schema

│   │   ├── Blog.js               # Blog schema### Port Already in Use

│   │   ├── BlogComment.js        # Blog comment schema```bash

│   │   ├── Resource.js           # Resource schemanpx kill-port 3000  # Kill frontend port

│   │   ├── ResourceComment.js    # Resource comment schemanpx kill-port 5000  # Kill backend port

│   │   ├── Notice.js             # Notice schema```

│   │   ├── Notification.js       # Notification schema

│   │   └── index.js              # Model exports### Theme Not Working

│   ├── routes/- Clear browser cache

│   │   ├── auth.js               # Authentication routes- Check localStorage in DevTools

│   │   ├── users.js              # User management routes- Ensure ThemeProvider wraps entire app

│   │   ├── blogs.js              # Blog routes

│   │   ├── resources.js          # Resource routes### MongoDB Connection Error

│   │   ├── notices.js            # Notice routes- Check `.env` file exists

│   │   ├── notifications.js      # Notification routes- Verify MONGODB_URI is correct

│   │   └── admin.js              # Admin routes- Ensure MongoDB is accessible

│   ├── seeders/

│   │   ├── createAdmin.js        # Create admin user## 🤝 Contributing

│   │   └── fixPasswords.js       # Password utility

│   ├── utils/Contributions are welcome! Please feel free to submit a Pull Request.

│   │   └── notificationHelper.js # Notification utilities

│   └── server.js                 # Express server entry point## 📄 License

├── frontend/

│   ├── src/This project is licensed under the ISC License.

│   │   ├── components/

│   │   │   ├── AuthModal.jsx     # Login/Register modal## 👥 Team

│   │   │   ├── Navbar.jsx        # Navigation bar

│   │   │   ├── ProtectedRoute.jsx # Route protectionMade with ❤️ by SGIPC Team

│   │   │   └── ThemeToggle.jsx   # Dark/Light mode toggle

│   │   ├── context/---

│   │   │   ├── AuthContext.jsx   # Authentication context

│   │   │   └── ThemeContext.jsx  # Theme context**Status**: ✅ Fully Functional  

│   │   ├── pages/**Theme System**: ✅ Complete  

│   │   │   ├── Home.jsx          # Landing page**Backend API**: ✅ Ready for Routes  

│   │   │   ├── About.jsx         # About page**Frontend**: ✅ Production Ready  

│   │   │   ├── Contests.jsx      # Contests page

│   │   │   ├── Blogs.jsx         # Blogs pageFor detailed information, check the documentation files in the project root.

│   │   │   ├── Resources.jsx     # Resources page
│   │   │   ├── Notices.jsx       # Notices page
│   │   │   ├── Profile.jsx       # User profile
│   │   │   ├── Settings.jsx      # User settings
│   │   │   ├── Admin.jsx         # Admin dashboard
│   │   │   ├── AdminNotices.jsx  # Admin notice management
│   │   │   └── AllNotifications.jsx # Notifications page
│   │   ├── services/
│   │   │   ├── api.js            # API service
│   │   │   └── resourceAPI.js    # Resource API service
│   │   ├── utils/
│   │   │   └── timeUtils.js      # Time formatting utilities
│   │   ├── App.jsx               # Main App component
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Global styles
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── vite.config.js
├── .env                          # Environment variables
├── package.json
└── README.md
```

---

## 🚀 Installation

### Prerequisites
- **Node.js** (v16 or higher)
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### Step 1: Clone the Repository
```bash
git clone https://github.com/dipraru/Programming-Club-Website.git
cd Programming-Club-Website/MainProject
```

### Step 2: Install Dependencies
```bash
# Install all dependencies (backend + frontend)
npm run install-all

# OR install separately
npm install                    # Backend dependencies
cd frontend && npm install     # Frontend dependencies
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory:

```env
# MongoDB Configuration
MONGODB_URI=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here

# Server Configuration
PORT=5000

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### Step 4: Create Admin User
```bash
npm run create-admin
```
Follow the prompts to create an admin account.

### Step 5: Start Development Servers
```bash
# Run both backend and frontend concurrently
npm run dev

# OR run separately
npm run backend    # Backend only (http://localhost:5000)
npm run frontend   # Frontend only (http://localhost:3000)
```

---

## 💻 Usage

### User Workflow
1. **Register/Login** - Create an account or login
2. **Browse Contests** - View live contests from Codeforces and CodeChef
3. **Read Blogs** - Explore blogs written by community members
4. **Share Resources** - Upload and access learning resources
5. **Participate** - Comment, like, and engage with content
6. **Profile** - Customize your profile and track your activity

### Admin Workflow
1. **Login as Admin** - Use admin credentials
2. **Access Admin Dashboard** - View analytics and manage content
3. **Create Notices** - Publish important announcements
4. **Moderate Content** - Review and manage user submissions
5. **Manage Users** - View and manage user accounts

### Available Scripts

```bash
# Development
npm run dev              # Run both backend and frontend
npm run backend          # Run backend only
npm run frontend         # Run frontend only

# Production
npm run build            # Build frontend for production

# Database
npm run create-admin     # Create admin user
npm run fix-passwords    # Fix user passwords (utility)

# Installation
npm run install-all      # Install all dependencies
```

---

## 🌍 Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `JWT_SECRET` | Secret key for JWT tokens | Yes | - |
| `PORT` | Backend server port | No | 5000 |
| `FRONTEND_URL` | Frontend URL for CORS | No | http://localhost:3000 |

---

## 📡 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "studentId": "2021000001",
  "password": "securePassword123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

### Blog Endpoints

#### Get All Blogs
```http
GET /api/blogs
Authorization: Bearer <token>
```

#### Create Blog
```http
POST /api/blogs
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My Blog Title",
  "content": "Blog content here..."
}
```

#### Add Comment
```http
POST /api/blogs/:blogId/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Great blog post!"
}
```

### Contest Endpoints

#### Get All Contests
```http
GET /api/contests
Authorization: Bearer <token>
```

*For complete API documentation, refer to [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)*

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**
   ```bash
   git commit -m "Add some AmazingFeature"
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

### Contribution Guidelines
- Follow the existing code style
- Write clear commit messages
- Add comments for complex logic
- Update documentation as needed
- Test your changes thoroughly

---

## 🐛 Known Issues

- Team model not yet implemented (shows warnings in console)
- Contest data fetching may fail if external APIs are down
- Profile picture upload feature pending implementation

---

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Dipra Rudra Paul** - [GitHub](https://github.com/dipraru)

---

## 🙏 Acknowledgments

- **Codeforces API** - Contest data
- **CodeChef API** - Contest data
- **Tailwind CSS** - Styling framework
- **Lucide Icons** - Icon library
- **MongoDB Atlas** - Database hosting

---

## 📞 Support

For support, email sgipc@university.edu or open an issue in the repository.

---

<div align="center">

Made with ❤️ by SGIPC Team

⭐ Star this repository if you find it helpful!

</div>
