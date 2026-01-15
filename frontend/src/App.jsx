import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import About from './pages/About';
import Blogs from './pages/Blogs';
import Resources from './pages/Resources';
import Notices from './pages/Notices';
import AllNotifications from './pages/AllNotifications';
import Admin from './pages/Admin';
import AdminNotices from './pages/AdminNotices';
import Profile from './pages/Profile';
import AdminProfile from './pages/AdminProfile';
import Settings from './pages/Settings';
import Contests from './pages/Contests';
import AdminHomeContent from './pages/AdminHomeContent';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen transition-colors duration-300 bg-light-50 dark:bg-dark-950">
            <Navbar />
            <Routes>
              {/* Public Route */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              
              {/* Protected Routes - Require Login (Regular Members Only) */}
              <Route 
                path="/blogs" 
                element={
                  <ProtectedRoute>
                    <Blogs />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/resources" 
                element={
                  <ProtectedRoute>
                    <Resources />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/contests" 
                element={
                  <ProtectedRoute>
                    <Contests />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/notices" 
                element={
                  <ProtectedRoute>
                    <Notices />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/notifications" 
                element={
                  <ProtectedRoute>
                    <AllNotifications />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile/:id" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                } 
              />
              
              {/* Admin Routes - Require Admin */}
              <Route 
                path="/admin/profile" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminProfile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/profile/:id" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Admin />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/blogs" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Blogs />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/resources" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Resources />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/notices" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminNotices />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/home-content" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminHomeContent />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/notifications" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AllNotifications />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/settings" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Settings />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/contests" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Contests isAdminView />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/problems" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <div className="min-h-screen pt-20 px-4">
                      <div className="max-w-7xl mx-auto">
                        <h1 className="text-3xl font-bold text-light-900 dark:text-dark-50 mb-4">Problems (Coming Soon)</h1>
                        <p className="text-light-600 dark:text-dark-400">Problem management will be available here.</p>
                      </div>
                    </div>
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
