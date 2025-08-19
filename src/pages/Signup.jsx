// frontend/src/pages/Signup.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

/*
  Single signup page with distinct Student vs Recruiter fields.
  - Sends minimal payload to backend: { username, email, password, password2, role }
  - Extra fields (contact, qualification, resume, companyName) are validated client-side
    and shown on the form. To persist them server-side you must update backend models/serializers.
*/

export default function Signup() {
  const navigate = useNavigate();

  // common
  const [role, setRole] = useState("student"); // 'student' | 'recruiter'
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  // student-only UI fields
  const [studentContact, setStudentContact] = useState("");
  const [studentLocation, setStudentLocation] = useState("");
  const [studentQualification, setStudentQualification] = useState("");
  const [resumeFile, setResumeFile] = useState(null);

  // recruiter-only UI fields
  const [companyName, setCompanyName] = useState("");
  const [recruiterContact, setRecruiterContact] = useState("");

  // UI state
  const [touched, setTouched] = useState({});
  const [clientErrors, setClientErrors] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // validators
  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const usernameRx = /^[A-Za-z0-9._-]{3,30}$/;
  const phoneRx = /^[+0-9\s-]{7,20}$/;
  const pwdRx = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  const allowedResumeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  // Build client-side validation for currently visible fields
  useEffect(() => {
    const e = {};

    // username
    if (!username.trim()) e.username = "Username is required.";
    else if (!usernameRx.test(username.trim()))
      e.username =
        "Username 3–30 chars. Use letters, numbers, ., _ or - (no spaces).";

    // email
    if (!email.trim()) e.email = "Email is required.";
    else if (!emailRx.test(email.trim())) e.email = "Enter a valid email address.";

    // password
    if (!password) e.password = "Password is required.";
    else if (!pwdRx.test(password))
      e.password =
        "Password must be ≥8 chars and include uppercase, lowercase, number and special character.";

    // confirm
    if (!password2) e.password2 = "Please confirm password.";
    else if (password !== password2) e.password2 = "Passwords do not match.";

    // role-specific
    if (role === "student") {
      if (!studentContact.trim()) e.studentContact = "Contact number is required.";
      else if (!phoneRx.test(studentContact)) e.studentContact = "Enter a valid phone number.";

      if (!studentQualification.trim()) e.studentQualification = "Qualification is required.";

      if (!resumeFile) e.resumeFile = "Please upload your resume (PDF/DOC/DOCX).";
      else if (!allowedResumeTypes.includes(resumeFile.type))
        e.resumeFile = "Allowed resume types: PDF, DOC, DOCX.";
      else if (resumeFile.size > 5 * 1024 * 1024) e.resumeFile = "Resume must be under 5 MB.";
    } else {
      // recruiter
      if (!companyName.trim()) e.companyName = "Company name is required.";
      if (!recruiterContact.trim()) e.recruiterContact = "Contact number is required.";
      else if (!phoneRx.test(recruiterContact)) e.recruiterContact = "Enter a valid phone number.";
    }

    setClientErrors(e);
    // clear server errors while user types
    setServerErrors({});
  }, [
    username,
    email,
    password,
    password2,
    role,
    studentContact,
    studentQualification,
    resumeFile,
    companyName,
    recruiterContact,
  ]);

  // helpers
  function touch(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  function handleFile(e) {
    const f = e.target.files[0];
    setResumeFile(f || null);
    setTouched((t) => ({ ...t, resumeFile: true }));
  }

  function renderFieldError(name) {
    const server = serverErrors[name];
    const client = clientErrors[name];
    const show = (touched[name] || server) && (server || client);
    if (!show) return null;
    return <div className="field-error" role="alert" style={{ marginTop: 8 }}>{server || client}</div>;
  }

  // role selector (toggle menu) state & handlers
  const [roleOpen, setRoleOpen] = useState(false);
  const roleRef = useRef(null);

  useEffect(() => {
    function onDocClick(e) {
      if (!roleRef.current) return;
      if (!roleRef.current.contains(e.target)) setRoleOpen(false);
    }
    function onEsc(e) {
      if (e.key === "Escape") setRoleOpen(false);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  function onRoleSelect(r) {
    if (r === role) {
      setRoleOpen(false);
      return;
    }
    setRole(r);
    setServerErrors({});
    setTouched({});
    setRoleOpen(false);
  }

  // Submit only sends minimal payload the backend expects (no resume/company extras),
  // so that registration remains compatible with your current Django serializer.
  async function handleSubmit(ev) {
    ev.preventDefault();

    // mark visible fields as touched so errors appear
    const touchedFields = {
      username: true,
      email: true,
      password: true,
      password2: true,
    };
    if (role === "student") {
      touchedFields.studentContact = true;
      touchedFields.studentQualification = true;
      touchedFields.resumeFile = true;
    } else {
      touchedFields.companyName = true;
      touchedFields.recruiterContact = true;
    }
    setTouched(touchedFields);

    // prevent submit if client-side errors exist for visible fields
    // gather keys that matter for current role
    const visibleKeys = ["username", "email", "password", "password2"];
    if (role === "student") visibleKeys.push("studentContact", "studentQualification", "resumeFile");
    else visibleKeys.push("companyName", "recruiterContact");

    const hasClientError = visibleKeys.some((k) => clientErrors[k]);
    if (hasClientError) {
      // scroll to first error field
      const first = visibleKeys.find((k) => clientErrors[k]);
      if (first) {
        const el = document.querySelector(`[name="${first}"]`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setBusy(true);
    setServerErrors({});
    setSuccessMessage("");

    try {
      const payload = {
        username: username.trim(),
        email: email.trim(),
        password,
        password2,
        role,
      };

      const res = await API.post("/accounts/register/", payload);

      // success
      setSuccessMessage("Account created. Redirecting to login...");
      // note about resume/company persistence
      if (resumeFile) {
        // Inform user: resume not uploaded automatically
        setSuccessMessage((m) => m + " (Upload resume later in your profile.)");
      }

      setTimeout(() => navigate("/login"), 1100);
    } catch (err) {
      // parse server errors: often { field: [msgs] } or { detail: "..." }
      const data = err?.response?.data;
      const se = {};

      if (!data) {
        se._error = err.message || "Registration failed. Try again.";
      } else if (typeof data === "string") {
        se._error = data;
      } else {
        for (const [k, v] of Object.entries(data)) {
          if (Array.isArray(v)) se[k] = v.join(" ");
          else if (typeof v === "object") se[k] = JSON.stringify(v);
          else se[k] = String(v);
        }
      }

      setServerErrors(se);

      // focus first server field error if present
      setTimeout(() => {
        const firstField = ["email", "username", "password", "password2", "companyName", "recruiterContact", "studentContact"].find(
          (f) => se[f]
        );
        if (firstField) {
          const el = document.querySelector(`[name="${firstField}"]`);
          if (el) el.focus();
        }
      }, 80);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ padding: "36px 0" }}>
      <div className="container">
        <div className="signup-card" style={{ maxWidth: 760, margin: "12px auto" }}>
          <div className="signup-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h2 className="signup-title" style={{ margin: 0 }}>Create an account</h2>
              <div className="muted" style={{ marginTop: 6 }}>
                Choose your role and fill the form. Password must be at least 8 characters and include uppercase, lowercase, number & symbol.
              </div>
            </div>

            {/* role selector: compact toggle menu */}
            <div ref={roleRef} style={{ position: "relative" }}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={roleOpen}
                onClick={() => setRoleOpen(o => !o)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setRoleOpen(true);
                  } else if (e.key === "Escape") {
                    setRoleOpen(false);
                  }
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #e6eef2",
                  background: "#fff",
                  cursor: "pointer",
                  fontWeight: 700
                }}
              >
                <span style={{ textTransform: "capitalize" }}>{role}</span>
                <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden style={{ transform: roleOpen ? 'rotate(180deg)' : 'none' }}>
                  <path d="M1 1l5 5 5-5" fill="none" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {roleOpen && (
                <div
                  role="menu"
                  aria-label="Choose role"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 8px)",
                    background: "#fff",
                    border: "1px solid #e6eef2",
                    borderRadius: 8,
                    boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
                    zIndex: 30,
                    minWidth: 160,
                    overflow: "hidden"
                  }}
                >
                  <button
                    role="menuitem"
                    onClick={() => onRoleSelect("student")}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "10px 12px",
                      textAlign: "left",
                      background: role === "student" ? "#f1f5f9" : "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: role === "student" ? 800 : 600
                    }}
                  >
                    Student
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => onRoleSelect("recruiter")}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "10px 12px",
                      textAlign: "left",
                      background: role === "recruiter" ? "#f1f5f9" : "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: role === "recruiter" ? 800 : 600
                    }}
                  >
                    Recruiter
                  </button>
                </div>
              )}
            </div>
          </div>

          <form className="signup-form" onSubmit={handleSubmit} noValidate style={{ marginTop: 14 }}>
            {/* common fields */}
            <div className="form-row">
              <label>Username</label>
              <input
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onBlur={() => touch("username")}
                className={clientErrors.username && touched.username ? "input error" : "input"}
                placeholder="Choose a public username"
                autoComplete="username"
              />
              {renderFieldError("username")}
            </div>

            <div className="form-row">
              <label>Email</label>
              <input
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => touch("email")}
                className={clientErrors.email && touched.email ? "input error" : "input"}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {renderFieldError("email")}
            </div>

            <div className="split-row">
              <div style={{ flex: 1 }}>
                <label>Password</label>
                <input
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => touch("password")}
                  className={clientErrors.password && touched.password ? "input error" : "input"}
                  placeholder="Strong password"
                  autoComplete="new-password"
                />
                {renderFieldError("password")}
              </div>
              <div style={{ flex: 1 }}>
                <label>Confirm password</label>
                <input
                  name="password2"
                  type="password"
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  onBlur={() => touch("password2")}
                  className={clientErrors.password2 && touched.password2 ? "input error" : "input"}
                  placeholder="Re-type password"
                  autoComplete="new-password"
                />
                {renderFieldError("password2")}
              </div>
            </div>

            {/* student-only */}
            {role === "student" && (
              <>
                <hr style={{ margin: "16px 0" }} />

                <div className="form-row">
                  <label>Contact Number</label>
                  <input
                    name="studentContact"
                    value={studentContact}
                    onChange={(e) => setStudentContact(e.target.value)}
                    onBlur={() => touch("studentContact")}
                    className={clientErrors.studentContact && touched.studentContact ? "input error" : "input"}
                    placeholder="+91-XXXXXXXXXX"
                  />
                  {renderFieldError("studentContact")}
                </div>

                <div className="split-row">
                  <div style={{ flex: 1 }}>
                    <label>Location</label>
                    <input
                      name="studentLocation"
                      value={studentLocation}
                      onChange={(e) => setStudentLocation(e.target.value)}
                      className="input"
                      placeholder="City, State"
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Qualification</label>
                    <input
                      name="studentQualification"
                      value={studentQualification}
                      onChange={(e) => setStudentQualification(e.target.value)}
                      onBlur={() => touch("studentQualification")}
                      className={clientErrors.studentQualification && touched.studentQualification ? "input error" : "input"}
                      placeholder="e.g. B.Tech (CS) - 3rd year"
                    />
                    {renderFieldError("studentQualification")}
                  </div>
                </div>

                <div className="form-row">
                  <label>Upload resume (PDF / DOC / DOCX — max 5 MB)</label>
                  <div className="file-row">
                    <label className="file-input-cta">
                      <span className="file-cta">Choose file</span>
                      <input type="file" accept=".pdf,.doc,.docx" onChange={handleFile} />
                    </label>
                    <div className="file-info">{resumeFile ? resumeFile.name : "No file chosen"}</div>
                  </div>
                  {renderFieldError("resumeFile")}
                </div>
              </>
            )}

            {/* recruiter-only */}
            {role === "recruiter" && (
              <>
                <hr style={{ margin: "16px 0" }} />

                <div className="form-row">
                  <label>Company name</label>
                  <input
                    name="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    onBlur={() => touch("companyName")}
                    className={clientErrors.companyName && touched.companyName ? "input error" : "input"}
                    placeholder="Your company or organization"
                  />
                  {renderFieldError("companyName")}
                </div>

                <div className="form-row">
                  <label>Contact number</label>
                  <input
                    name="recruiterContact"
                    value={recruiterContact}
                    onChange={(e) => setRecruiterContact(e.target.value)}
                    onBlur={() => touch("recruiterContact")}
                    className={clientErrors.recruiterContact && touched.recruiterContact ? "input error" : "input"}
                    placeholder="+91-XXXXXXXXXX"
                  />
                  {renderFieldError("recruiterContact")}
                </div>
              </>
            )}

            {/* server non-field error */}
            {serverErrors._error && <div className="form-error" role="alert" style={{ marginTop: 12 }}>{serverErrors._error}</div>}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18 }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setUsername("");
                  setEmail("");
                  setPassword("");
                  setPassword2("");
                  setStudentContact("");
                  setStudentLocation("");
                  setStudentQualification("");
                  setResumeFile(null);
                  setCompanyName("");
                  setRecruiterContact("");
                  setTouched({});
                  setServerErrors({});
                  setSuccessMessage("");
                }}
                disabled={busy}
              >
                Reset
              </button>

              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                {successMessage && <div className="form-success">{successMessage}</div>}
                <button
                  type="submit"
                  className="cta-primary"
                  disabled={busy || Object.keys(clientErrors).some((k) => {
                    // disable only if visible field has error
                    if (["username","email","password","password2"].includes(k)) return true;
                    if (role === "student" && ["studentContact","studentQualification","resumeFile"].includes(k)) return true;
                    if (role === "recruiter" && ["companyName","recruiterContact"].includes(k)) return true;
                    return false;
                  })}
                >
                  {busy ? "Creating..." : "Create account"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
