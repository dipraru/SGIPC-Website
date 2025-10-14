import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import './App.css';

function App() {
  const [user, setUser] = useState(null); // Will be replaced with actual auth later

  return (
    <Router>
      <div className="min-h-screen bg-dark-950">
        <Navbar user={user} setUser={setUser} />
        <Routes>
          <Route path="/" element={<Home />} />
          {/* More routes will be added later */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
