import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Blogs from './pages/Blogs';
import Resources from './pages/Resources';
import './App.css';

function App() {
  const [user, setUser] = useState(null); // Will be replaced with actual auth later

  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen transition-colors duration-300 bg-light-50 dark:bg-dark-950">
          <Navbar user={user} setUser={setUser} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/resources" element={<Resources />} />
            {/* More routes will be added later */}
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
