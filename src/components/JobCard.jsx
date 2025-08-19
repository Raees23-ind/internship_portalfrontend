// frontend/src/components/JobCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

/**
 * Professional Job Card
 * - shows title, company, location, salary badge, skills chips and a "View" CTA
 * - uses framer-motion for subtle hover lift
 */
export default function JobCard({ job }) {
  // Defensive: job may be null / have missing fields
  const title = job?.title || "Untitled role";
  const company = job?.company || "Unknown company";
  const location = job?.location || "Remote";
  const salary = job?.salary || "";
  const skills = (job?.skills || "").split(',').map(s => s.trim()).filter(Boolean);

  return (
    <motion.article
      className="job-card"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, boxShadow: "0 28px 60px rgba(9,30,66,0.12)" }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      tabIndex={0}
      role="article"
      aria-labelledby={`job-title-${job?.id || Math.random()}`}
    >
      <header className="job-card-head">
        <div>
          <h3 id={`job-title-${job?.id || Math.random()}`} className="job-card-title">{title}</h3>
          <div className="job-card-sub muted">
            <span className="company">{company}</span>
            <span className="sep">•</span>
            <span className="location">{location}</span>
          </div>
        </div>

        <div className="job-badges">
          <span className="badge badge-internship" aria-hidden>Internship</span>
        </div>
      </header>

      <div className="job-card-body">
        {salary && <div className="job-salary"><strong>Salary:</strong> {salary}</div>}
        {skills.length > 0 && (
          <div className="skills">
            {skills.slice(0, 6).map((s, idx) => (
              <span key={idx} className="skill-chip">{s}</span>
            ))}
            {skills.length > 6 && <span className="skill-more">+{skills.length - 6}</span>}
          </div>
        )}
      </div>

      <footer className="job-card-footer">
        <Link to={`/job/${job?.id}`} className="view-link" aria-label={`View details for ${title}`}>
          View
          <svg className="arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M5 12h14M13 5l6 7-6 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>
      </footer>
    </motion.article>
  );
}
