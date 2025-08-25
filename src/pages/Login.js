import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // ✅ Get CSRF token on load
  useEffect(() => {
    api.get("csrf/")
      .then((res) => {
        const csrfToken = res.data.csrfToken;
        api.defaults.headers.common["X-CSRFToken"] = csrfToken;
        console.log("✅ CSRF token set:", csrfToken);
      })
      .catch(() => toast.error("❌ Failed to get CSRF token"));
  }, []);

  // ✅ Handle login form submit
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await api.post("login/", { email, password });
      localStorage.setItem("loggedIn", "true");
      toast.success("✅ Login successful");
      navigate("/Dashboard");
    } catch (err) {
      console.error("Login error:", err.response?.data);
      toast.error("❌ Login failed. Check email/password.");
    }
  };

  return (
    <>
      <ToastContainer position="top-center" autoClose={2000} />

      {/* ✅ Brand Navbar */}
      <nav className="navbar navbar-light bg-primary">
        <div className="container">
          <span className="navbar-brand mb-0 h1 text-white fs-3">
            ✅ Listö
          </span>
        </div>
      </nav>

      {/* ✅ Login Form */}
      <div className="container d-flex align-items-center justify-content-center min-vh-100 bg-light">
        <div
          className="card shadow-sm p-4 w-100"
          style={{ maxWidth: "400px", marginTop: "-100px" }}
        >
          <h4 className="text-center mb-3">Welcome Back</h4>
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label">Email address</label>
              <input
                type="email"
                className="form-control"
                placeholder="Enter email"
                value={email}
                required
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary w-100">
              Log In
            </button>
          </form>

          <div className="text-center mt-3">
            <small>
              Don't have an account?{" "}
              <span
                className="text-decoration-underline text-primary"
                style={{ cursor: "pointer" }}
                onClick={() => navigate("/signup")}
              >
                Sign up
              </span>
            </small>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
