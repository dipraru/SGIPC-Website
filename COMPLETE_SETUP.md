# SGIPC Website - Complete Setup Guide

## 🎯 What's Been Fixed & Added

### ✅ **Backend Server Configuration**
- ✅ Properly configured Express server with CORS
- ✅ API routes structure ready
- ✅ MongoDB connection handling
- ✅ Development and production environments
- ✅ Concurrently package for running both servers

### ✅ **Dark/Light Mode Theme System**
- ✅ ThemeContext with React Context API
- ✅ ThemeToggle component with smooth animations
- ✅ Persistent theme storage (localStorage)
- ✅ System preference detection
- ✅ Smooth transitions between themes
- ✅ All components updated for both themes

### ✅ **Running the Application**
- ✅ Single command to run both servers
- ✅ Frontend on http://localhost:3000
- ✅ Backend API on http://localhost:5000
- ✅ Proper proxy configuration

## 🚀 How to Run Everything

### Option 1: Run Both Servers Together (RECOMMENDED)
```bash
npm run dev
```
This will start:
- Backend API server on http://localhost:5000
- Frontend dev server on http://localhost:3000

### Option 2: Run Separately

**Terminal 1 - Backend:**
```bash
npm run backend
```

**Terminal 2 - Frontend:**
```bash
npm run frontend
```

## 🎨 Theme System Features

### Theme Toggle Button
- Located in the navbar (top right)
- Sun icon for dark mode (switches to light)
- Moon icon for light mode (switches to dark)
- Smooth icon rotation animation
- Tooltip on hover

### Theme Persistence
- Saves your preference to localStorage
- Remembers theme on page reload
- Detects system preference on first visit

### Supported Themes
1. **Dark Mode** (Default)
   - Dark backgrounds (#020617, #0f172a, #1e293b)
   - Light text (#f8fafc)
   - Optimized for night coding

2. **Light Mode**
   - Light backgrounds (#ffffff, #fafafa, #f5f5f5)
   - Dark text (#171717, #262626)
   - Optimized for day use

## 📁 Project Structure

```
MainProject/
├── backend/
│   ├── server.js           # ✅ Fixed - Proper Express setup
│   ├── config/
│   │   └── db.js
│   └── models/             # All 12 models
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # ✅ Updated with theme support
│   │   │   └── ThemeToggle.jsx    # ✅ NEW - Theme switcher
│   │   ├── context/
│   │   │   └── ThemeContext.jsx   # ✅ NEW - Theme management
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   └── Blogs.jsx
│   │   ├── App.jsx                # ✅ Updated with ThemeProvider
│   │   └── index.css              # ✅ Updated with theme styles
│   └── package.json
│
├── package.json            # ✅ Updated scripts
└── .env                    # MongoDB connection
```

## 🔧 Backend API Structure

### Current Endpoints

```javascript
GET /api/health              // Health check
GET /api/*                   // 404 for undefined routes
```

### Ready for Addition
- `/api/auth/*` - Authentication
- `/api/blogs/*` - Blog CRUD
- `/api/contests/*` - Contest management
- `/api/users/*` - User management
- `/api/teams/*` - Team operations
- `/api/resources/*` - Resource sharing
- `/api/problems/*` - Problem management
- `/api/submissions/*` - Code submissions
- `/api/notices/*` - Notice board

## 🎨 Theme Implementation Details

### How It Works

1. **ThemeContext** provides theme state globally
2. **ThemeProvider** wraps the entire app
3. **useTheme()** hook used in any component
4. **Tailwind dark: and light:** prefixes for styles
5. **HTML class** toggles between 'dark' and 'light'

### Using Theme in Components

```jsx
import { useTheme } from '../context/ThemeContext';

function MyComponent() {
  const { theme, isDark, toggleTheme } = useTheme();
  
  return (
    <div className="dark:bg-dark-900 light:bg-white">
      <p className="dark:text-white light:text-black">
        Current theme: {theme}
      </p>
    </div>
  );
}
```

### Styling Both Themes

```jsx
// Dark and Light mode support
<div className="dark:bg-dark-900 light:bg-white 
                dark:text-white light:text-black
                dark:border-dark-800 light:border-light-300">
  Content
</div>

// Common styles (both modes)
<div className="rounded-lg shadow-xl transition-all">
  Content
</div>
```

## 📦 Dependencies Added

### Backend
- `cors` - Cross-Origin Resource Sharing
- `concurrently` - Run multiple commands

### Frontend (Already included)
- React Context API for state management
- Lucide React for icons (Sun/Moon)

## 🌐 Server Configuration

### Development
- Frontend: Vite dev server (http://localhost:3000)
- Backend: Express API (http://localhost:5000)
- Auto-reload on file changes

### Production (Ready for Deployment)
- Backend serves built frontend
- Single port deployment
- Static file serving from `/dist`

## 🎯 Complete Features List

### ✅ Frontend
- [x] Responsive Navbar
- [x] Home Page
- [x] Blogs Page (full CRUD UI)
- [x] Dark/Light Mode Toggle
- [x] Theme Persistence
- [x] Professional UI/UX
- [x] Mobile Responsive
- [x] Smooth Animations

### ✅ Backend
- [x] Express Server Setup
- [x] MongoDB Connection
- [x] CORS Configuration
- [x] API Structure Ready
- [x] All 12 Database Models
- [x] Development Environment
- [ ] Authentication (Next step)
- [ ] API Routes Implementation (Next step)

## 🚀 Next Steps (Backend Integration)

1. **Authentication System**
   ```javascript
   // Add to backend
   POST /api/auth/register
   POST /api/auth/login
   GET /api/auth/me
   ```

2. **Blog API**
   ```javascript
   GET /api/blogs          // Get all blogs
   POST /api/blogs         // Create blog
   PUT /api/blogs/:id      // Update blog
   GET /api/blogs/:id      // Get single blog
   ```

3. **Real-time Features**
   - Socket.io for notifications
   - Live contest updates
   - Real-time comments

## 📝 Environment Variables

Create `.env` file in root:
```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key
```

## 🎨 Customizing Themes

### Add Your Own Colors

Edit `tailwind.config.js`:
```javascript
colors: {
  light: {
    50: '#ffffff',    // Lightest
    100: '#fafafa',
    // ... customize as needed
  },
  dark: {
    950: '#020617',   // Darkest
    900: '#0f172a',
    // ... customize as needed
  }
}
```

### Change Default Theme

Edit `ThemeContext.jsx`:
```javascript
const [theme, setTheme] = useState('light'); // or 'dark'
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
npx kill-port 3000

# Kill process on port 5000
npx kill-port 5000
```

### Theme Not Persisting
- Check localStorage in browser DevTools
- Clear cache and reload
- Ensure ThemeProvider wraps entire app

### CORS Errors
- Ensure backend has `cors()` middleware
- Check Vite proxy configuration
- Verify API URL in frontend

## 📚 Resources

- [React Context API](https://react.dev/learn/passing-data-deeply-with-context)
- [Tailwind Dark Mode](https://tailwindcss.com/docs/dark-mode)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [MongoDB Mongoose](https://mongoosejs.com/docs/guide.html)

## 🎉 Summary

✅ **Fixed Issues:**
1. Server now properly configured
2. Both servers can run together with `npm run dev`
3. Frontend connects to backend API
4. Dark/Light mode fully implemented
5. Theme persists across sessions

✅ **New Features:**
1. Theme toggle button in navbar
2. Smooth theme transitions
3. System preference detection
4. All pages support both themes
5. Professional theme switcher animation

✅ **Ready for:**
1. Backend API development
2. Authentication implementation
3. Real data integration
4. Production deployment

---

**Status**: ✅ Fully Functional
**Theme System**: ✅ Complete
**Server Setup**: ✅ Fixed
**Development Ready**: ✅ Yes

Run `npm run dev` and enjoy your fully functional SGIPC website! 🚀
