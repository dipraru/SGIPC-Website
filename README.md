# SGIPC - Programming Club Website

A modern, professional website for SGIPC (Programming Club) with competitive programming features, dark/light mode support, and a fully integrated backend.

## 🚀 Features

- **🎨 Dark/Light Mode** - Beautiful theme switcher with persistence
- **🔐 Role-based Authentication System** (Ready for implementation)
- **🏆 Competitive Programming Contests**
- **📝 Blog Platform with Comments & Nested Replies**
- **📚 Resource Sharing System**
- **👥 Team Formation & Management**
- **📢 Notice Board & Notifications**
- **💻 Problem Archive from Multiple Judges**
- **🏅 Real-time Leaderboards**
- **📱 Fully Responsive Design**

## 🛠️ Tech Stack

### Frontend
- React 18
- React Router v6
- Tailwind CSS
- Framer Motion (animations)
- Lucide React (icons)
- Axios (API calls)
- Vite (build tool)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication

## 📦 Installation & Setup

### Quick Start (Recommended)

```bash
# 1. Install all dependencies
npm run install-all

# 2. Create .env file in root directory
# MONGODB_URI=your_mongodb_connection_string
# PORT=5000
# NODE_ENV=development

# 3. Run both frontend and backend together
npm run dev
```

That's it! The application will be running at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Alternative: Run Separately

**Terminal 1 - Backend:**
```bash
npm run backend
```

**Terminal 2 - Frontend:**
```bash
npm run frontend
```

## 🎨 Design Features

- **🌙 Dark/Light Mode** - Toggle between themes with smooth transitions
- **💾 Theme Persistence** - Your preference is saved automatically
- **📱 Responsive Design** - Mobile, tablet, and desktop optimized
- **✨ Smooth Animations** - Professional transitions and effects
- **🎯 Grid Background** - Competitive programming aesthetic
- **💎 Glassmorphism Effects** - Modern UI design
- **🎨 Custom Color Palette** - Optimized for readability in both themes
- **♿ Accessible** - WCAG compliant with keyboard navigation

## 📱 Pages

- ✅ **Home** - Hero section, features, upcoming contests, recent blogs
- ✅ **Blogs** - Full CRUD, comments, nested replies, like/dislike, search & filters
- 🔜 **Resources** - Share and discover learning materials
- 🔜 **Contests** - Browse and register for programming contests
- 🔜 **Problems** - Practice problems from various judges
- 🔜 **Teams** - Create and manage teams (max 3 members)
- 🔜 **Profile** - User dashboard and statistics
- 🔜 **Admin Panel** - For authorized roles (President, etc.)

## 🔐 User Roles

- President
- General Secretary
- Treasurer
- Organizing Secretary
- Assistant General Secretary
- Assistant Organizing Secretary
- Batch Representative
- Contest Manager
- Assistant Contest Manager
- Workshop Manager
- Assistant Workshop Manager
- Executive Member
- Member

## 🎯 Theme System

### Features
- 🌙 **Dark Mode** - Perfect for night coding
- ☀️ **Light Mode** - Optimized for daylight
- 🔄 **Smooth Transitions** - 300ms color animations
- 💾 **Auto-Save** - Theme preference stored in localStorage
- 🖥️ **System Detection** - Automatically detects OS preference
- 📍 **Toggle Button** - Located in navbar, beautifully animated

### Usage
Click the Sun/Moon icon in the navbar to toggle between themes. Your preference will be saved automatically and persist across sessions.

## 📚 Documentation

- **[COMPLETE_SETUP.md](COMPLETE_SETUP.md)** - Comprehensive setup guide
- **[CHANGES_SUMMARY.md](CHANGES_SUMMARY.md)** - All changes and fixes
- **[THEME_GUIDE.md](THEME_GUIDE.md)** - Theme system visual guide
- **[BLOGS_FEATURES.md](BLOGS_FEATURES.md)** - Blog page features
- **[QUICKSTART.md](QUICKSTART.md)** - Quick start guide

## 🔧 Scripts

```bash
npm run dev          # Run both frontend and backend
npm run backend      # Run backend only
npm run frontend     # Run frontend only
npm run install-all  # Install all dependencies
npm run build        # Build frontend for production
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
npx kill-port 3000  # Kill frontend port
npx kill-port 5000  # Kill backend port
```

### Theme Not Working
- Clear browser cache
- Check localStorage in DevTools
- Ensure ThemeProvider wraps entire app

### MongoDB Connection Error
- Check `.env` file exists
- Verify MONGODB_URI is correct
- Ensure MongoDB is accessible

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the ISC License.

## 👥 Team

Made with ❤️ by SGIPC Team

---

**Status**: ✅ Fully Functional  
**Theme System**: ✅ Complete  
**Backend API**: ✅ Ready for Routes  
**Frontend**: ✅ Production Ready  

For detailed information, check the documentation files in the project root.
