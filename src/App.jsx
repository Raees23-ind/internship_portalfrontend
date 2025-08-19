// frontend/src/App.jsx
import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';

export default function App(){
  const [role, setRole] = useState(null);

  // read role from localStorage on client-side
  useEffect(() => {
    try {
      const r = localStorage.getItem('role');
      setRole(r);
    } catch (err) {
      setRole(null);
    }
  }, []);

  return (
    <div>
      <main>
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-left fadeUp">
              <h1>Find internships that launch your career</h1>
              <p className="lead">Browse verified internships, apply in one click, and get discovered by recruiters. Students and recruiters — everything in one simple, beautiful portal.</p>

              <div className="cta-group">
                <Link to="/dashboard-student" className="cta-primary" style={{textDecoration:'none', display:'inline-flex', alignItems:'center'}}>Explore Internships</Link>

                {/* Post Internship should show only to recruiters */}
                {role === 'recruiter' && (
                  <Link to="/create-job" className="cta-secondary" style={{textDecoration:'none', display:'inline-flex', alignItems:'center'}}>Post an Internship</Link>
                )}
              </div>

              <div className="hero-features" style={{marginTop:18}}>
                <span className="feature-pill">500+ Verified Internships</span>
                <span className="feature-pill">Trusted Recruiters</span>
                <span className="feature-pill">Fast Applications</span>
              </div>
            </div>

            <div className="hero-right fadeUp">
              <div className="showcase-card">
                <h4>Quick Tip</h4>
                <p>Complete your profile with contact number and resume to increase recruiter interest. Recruiters can manage postings and review applications from their dashboard.</p>
              </div>
            </div>
          </div>
        </section>

        <section style={{paddingBottom:40}}>
          <div className="container">
            <h2 style={{marginTop:14}}>How it works</h2>
            <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16, marginTop:12}}>
              <div className="job-card fadeUp">
                <h3>Browse Internships</h3>
                <p className="muted">Find roles by skill, location, or company. Use filters to narrow down results.</p>
              </div>
              <div className="job-card fadeUp">
                <h3>Apply Easily</h3>
                <p className="muted">Submit a resume or a short intro and get notified when recruiters reach out.</p>
              </div>
              <div className="job-card fadeUp">
                <h3>Hire Faster</h3>
                <p className="muted">Recruiters can manage applicants and update statuses quickly.</p>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  )
}
