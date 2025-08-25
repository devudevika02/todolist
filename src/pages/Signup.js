import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // ✅ Set CSRF token on load
  useEffect(() => {
    api.get("csrf/")
      .then((res) => {
        const csrfToken = res.data.csrfToken;
        api.defaults.headers.common["X-CSRFToken"] = csrfToken;
        console.log("✅ CSRF token set:", csrfToken);
      })
      .catch(() => toast.error("❌ Failed to get CSRF token"));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/register/", { email, password });
      toast.success("Signup successful!");
      navigate("/login");
    } catch (err) {
      console.log("Signup error:", err.response?.data);

      const data = err.response?.data;
      if (data?.email) {
        toast.error("Email: " + data.email[0]);
      } else if (data?.password) {
        toast.error("Password: " + data.password[0]);
      } else {
        toast.error("Signup failed.");
      }
    }
  };

  return (
    <div className="container mt-5">
      <ToastContainer position="top-center" />
      <nav className="navbar bg-light mb-4 shadow-sm">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">✅ Listö</span>
        </div>
      </nav>

      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-4">
          <div className="card shadow">
            <div className="card-body">
              <h3 className="text-center mb-4">Sign Up</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Email"
                    value={email}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password"
                    value={password}
                    required
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  Sign Up
                </button>
              </form>
              <p className="mt-3 text-center">
                Already have an account?{" "}
                <span
                  className="text-primary"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate("/login")}
                >
                  Log in
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
