// frontend/src/pages/JobDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { motion } from "framer-motion";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);

  // modal & form state
  const [showModal, setShowModal] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  useEffect(() => {
    setLoadingJob(true);
    API.get(`/jobs/${id}/`)
      .then((r) => setJob(r.data))
      .catch((err) => {
        console.error("Failed to load job", err);
      })
      .finally(() => setLoadingJob(false));
  }, [id]);

  function showToast(text, type = "info") {
    window.dispatchEvent(new CustomEvent("toast", { detail: { message: text, type } }));
  }

  function companyInitials(name = "") {
    if (!name) return "IP";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + (parts[1][0] || "")).toUpperCase();
  }

  function handleFileChange(e) {
    const f = e.target.files?.[0];
    if (!f) {
      setResumeFile(null);
      setFileName("");
      return;
    }
    // validation
    const allowedExt = /\.(pdf|doc|docx)$/i;
    const allowedMime = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const maxBytes = 5 * 1024 * 1024;
    if (!allowedMime.includes(f.type) && !allowedExt.test(f.name)) {
      setFormError("Only PDF / DOC / DOCX files are allowed.");
      setResumeFile(null);
      setFileName("");
      return;
    }
    if (f.size > maxBytes) {
      setFormError("File too large — max 5 MB.");
      setResumeFile(null);
      setFileName("");
      return;
    }
    setFormError("");
    setResumeFile(f);
    setFileName(f.name);
  }

  async function handleApply(e) {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    const token = localStorage.getItem("access");
    if (!token) {
      showToast("Please login to apply.", "error");
      navigate("/login");
      return;
    }

    // both intro and resume required as you asked
    if (!resumeText.trim()) {
      setFormError("Please paste a short intro (2–5 lines).");
      return;
    }
    if (!resumeFile) {
      setFormError("Please upload your resume (PDF/DOC/DOCX).");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("job", id);
      fd.append("resume_text", resumeText.trim());
      fd.append("resume_file", resumeFile);

      await API.post("/applications/", fd, { headers: { "Content-Type": "multipart/form-data" } });

      setFormSuccess("Applied successfully — recruiters will contact you soon.");
      showToast("Application submitted — good luck!", "success");

      // clear & close
      setResumeText("");
      setResumeFile(null);
      setFileName("");
      setTimeout(() => setShowModal(false), 900);
    } catch (err) {
      console.error("apply error", err);
      const serverMsg = err.response?.data?.detail || err.response?.data || err.message;
      setFormError(typeof serverMsg === "string" ? serverMsg : "Failed to apply. Try again.");
      showToast("Error when applying — please check message box.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingJob) return <div className="container" style={{ padding: 40 }}>Loading...</div>;
  if (!job) return <div className="container" style={{ padding: 40 }}>Job not found.</div>;

  // parse skills into array
  const skills = (job.skills || "").split(",").map(s => s.trim()).filter(Boolean);
  const recruiter = job.recruiter || ""; // serializer returns recruiter username
  const posted = job.created_at ? new Date(job.created_at).toLocaleDateString() : "";

  return (
    <div className="job-detail-page">
      <div className="container">
        <div className="job-hero">
          <motion.div
            className="job-card-wrapper"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36 }}
          >
            {/* LEFT: Job details */}
            <div className="job-card job-card--detail" tabIndex={0}>
              <div className="company-block">
                <div className="company-avatar">{companyInitials(job.company)}</div>
                <div className="company-info">
                  <div className="company-name">{job.company}</div>
                  <div className="posted-meta muted">{posted && `Posted ${posted}`} {recruiter ? ` • by ${recruiter}` : ""}</div>
                </div>
              </div>

              <h1 className="role-title">{job.title}</h1>

              <div className="meta-row muted">
                <div className="meta-item">{job.location || "Remote"}</div>
                <div className="meta-sep">•</div>
                <div className="meta-item"><strong>Type:</strong> Internship</div>
                <div className="meta-sep">•</div>
                <div className="meta-item"><strong>Salary:</strong> {job.salary || "Not specified"}</div>
              </div>

              <p className="job-full-desc">{job.description}</p>

              {skills.length > 0 && (
                <div className="skills-row" aria-hidden>
                  {skills.map((s, i) => <span key={i} className="skill-pill">{s}</span>)}
                </div>
              )}
            </div>

            {/* RIGHT: Apply panel */}
            <div className="apply-panel">
              <div className="apply-card">
                <div className="apply-top">
                  <div>
                    <h3 className="apply-title">Interested?</h3>
                    <div className="muted small">One click to start — recruiter will receive your profile and resume.</div>
                  </div>
                </div>

                <div className="apply-body">
                  <div className="salary-badge" style={{ marginBottom: 10 }}>Salary: {job.salary || "Not specified"}</div>

                  <button
                    className="btn-primary large"
                    onClick={() => setShowModal(true)}
                    aria-haspopup="dialog"
                  >
                    Apply Now
                  </button>

                  <div className="muted small" style={{ marginTop: 12 }}>
                    By applying you share your profile and resume with the recruiter.
                  </div>

                  <div style={{ height: 8 }} />

                  <div className="recruiter-box">
                    <div className="rec-avatar">{(recruiter && recruiter[0]) ? recruiter[0].toUpperCase() : "R"}</div>
                    <div>
                      <div className="rec-name">{recruiter || "Recruiter"}</div>
                      <div className="muted small">Verified recruiter</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        </div>
      </div>

      {/* Modal for apply (centered) */}
      {showModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <motion.div className="modal-card"
            initial={{ opacity: 0, scale: 0.98, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="modal-header">
              <h3>Apply for {job.title}</h3>
              <button className="modal-close" aria-label="Close" onClick={() => setShowModal(false)}>×</button>
            </div>

            <p className="muted" style={{ marginTop: 6 }}>
              Please paste a short introduction (2–5 lines) and attach your resume (PDF/DOC/DOCX, max 5 MB).
            </p>

            <form className="modal-form" onSubmit={handleApply} noValidate>
              <label className="form-label">Paste resume / write intro</label>
              <textarea
                className="input textarea"
                rows={5}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="I am a final-year CS student with strong Python and React experience..."
                required
              />

              <label className="form-label">Upload resume (PDF / DOC / DOCX)</label>
              <div className="file-row">
                <label className="file-input-cta">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    required
                  />
                  <span className="file-cta">Choose file</span>
                </label>
                <div className="file-info">
                  {fileName ? <div className="file-name">{fileName}</div> : <div className="muted">No file chosen</div>}
                </div>
              </div>

              {formError && <div className="form-error" style={{ marginTop: 12 }}>{formError}</div>}
              {formSuccess && <div className="form-success" style={{ marginTop: 12 }}>{formSuccess}</div>}

              <div className="form-actions" style={{ marginTop: 14 }}>
                <button type="button" className="btn-ghost" onClick={() => { setResumeText(""); setResumeFile(null); setFileName(""); setFormError(""); setFormSuccess(""); }}>
                  Reset
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? "Applying..." : "Submit Application"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
