// frontend/src/pages/Login.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverMessage, setServerMessage] = useState("");

  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  useEffect(() => {
    const e = {};
    if (!email.trim()) {
      e.email = "Email is required";
    } else if (!emailRx.test(email.trim())) {
      e.email = "Please enter a valid email address";
    }

    if (!password) {
      e.password = "Password is required";
    } else if (password.length < 6) {
      e.password = "Password must be at least 6 characters";
    }

    setErrors(e);
  }, [email, password]);

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setServerMessage("");

    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      const payload = { email: email.trim(), password };
      const res = await API.post("/accounts/login/", payload);

      const access = res?.data?.access;
      const refresh = res?.data?.refresh;
      const user = res?.data?.user || res?.data || {};

      // ✅ Always use localStorage for access so interceptor works
      if (access) {
        localStorage.setItem("access", access);
        if (refresh) localStorage.setItem("refresh", refresh);
      }

      // Store user info in same place for consistency
      const role = user.role || "student";
      const username = user.username || user.email || "";
      localStorage.setItem("role", role);
      localStorage.setItem("username", username);

      // notify other components in same tab (Header listens for this)
      try {
        window.dispatchEvent(new Event("authChange"));
      } catch (err) {
        // ignore if dispatch fails for any reason
        // (shouldn't happen in modern browsers)
      }

      // Optional: clear from sessionStorage to avoid stale data
      sessionStorage.removeItem("access");
      sessionStorage.removeItem("refresh");
      sessionStorage.removeItem("role");
      sessionStorage.removeItem("username");

      if (role === "recruiter") navigate("/dashboard-recruiter");
      else navigate("/dashboard-student");
    } catch (err) {
      console.error("Login error:", err);
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === "string" ? err.response.data : null) ||
        err?.message ||
        "Login failed";
      setServerMessage(typeof detail === "string" ? detail : JSON.stringify(detail));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ padding: "36px 0" }}>
      <div className="container">
        <div className="auth-card" role="main" aria-labelledby="login-heading">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div>
              <h2 id="login-heading" style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#07132a" }}>
                Welcome back
              </h2>
              <p className="muted" style={{ marginTop: 6 }}>
                Sign in with your email to continue.
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 6 }}>
                New here? <Link to="/signup">Create an account</Link>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ marginTop: 18 }} noValidate>
            {/* Email */}
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>Email</label>
              <input
                aria-label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => markTouched("email")}
                placeholder="you@example.com"
                className={errors.email && touched.email ? "input error" : "input"}
                autoComplete="email"
              />
              {errors.email && touched.email && <div className="field-error" role="alert">{errors.email}</div>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>Password</label>
              <input
                aria-label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => markTouched("password")}
                placeholder="Enter your password"
                className={errors.password && touched.password ? "input error" : "input"}
                autoComplete="current-password"
              />
              {errors.password && touched.password && <div className="field-error" role="alert">{errors.password}</div>}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18 }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setEmail("");
                  setPassword("");
                  setTouched({});
                  setServerMessage("");
                }}
                disabled={busy}
              >
                Reset
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ minWidth: 220, textAlign: "right", color: "#6b7280", fontSize: 14 }}>
                  {serverMessage && <span style={{ color: "#a21caf", fontWeight: 700 }}>{serverMessage}</span>}
                </div>
                <button
                  type="submit"
                  className="cta-primary"
                  disabled={busy || Object.keys(errors).length > 0}
                  aria-disabled={busy || Object.keys(errors).length > 0}
                >
                  {busy ? "Signing in..." : "Sign in"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
