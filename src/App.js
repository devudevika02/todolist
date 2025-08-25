import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("loggedIn") === "true"
  );

  // 🔄 Automatically track login status
  useEffect(() => {
    const interval = setInterval(() => {
      setIsLoggedIn(localStorage.getItem("loggedIn") === "true");
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <ToastContainer position="top-center" autoClose={2000} />
      <Routes>
        {/* ✅ Now Signup is the root route */}
        <Route path="/" element={<Signup />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        
        {/* ✅ Dashboard is only shown if logged in */}
        <Route
          path="/dashboard"
          element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />}
        />
        
        {/* Redirect unknown routes to signup */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
