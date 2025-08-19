// frontend/src/pages/About.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function About(){
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container">
          <div className="about-hero-inner">
            <div className="about-hero-left">
              <h1>About Internship Portal</h1>
              <p className="lead">
                We connect talented students with verified recruiters and meaningful internships — fast, simple and trusted.
                Our mission is to make early-career opportunities accessible to everyone.
              </p>

              <div className="about-cta">
                <Link to="/dashboard-student" className="cta-primary">Browse Internships</Link>
              </div>
            </div>

            <div className="about-hero-right">
              <div className="card stats-card">
                <div className="stat">
                  <div className="stat-value">500+</div>
                  <div className="stat-label">Verified Internships</div>
                </div>
                <div className="stat">
                  <div className="stat-value">2k+</div>
                  <div className="stat-label">Students Registered</div>
                </div>
                <div className="stat">
                  <div className="stat-value">800+</div>
                  <div className="stat-label">Applications Processed</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="team-section">
        <div className="container">
          <h2>Meet founder of Internship Portal</h2>
          <p className="muted">Small, passionate Developer dedicated to building a fair internship marketplace.</p>

          <div className="team-grid">
            <div className="team-card">
              <div className="team-avatar">RK</div>
              <div className="team-info">
                <strong>Raees Kadvekar</strong>
                <div className="muted">Founder & Designer</div>

                {/* Social links: Instagram + LinkedIn */}
                <div className="socials" style={{ marginTop: 10, display: 'flex', gap: 12 }}>
                  {/* Instagram */}
                  <a
                    href="https://www.instagram.com/its_raees_1137?igsh=bHF6M2Vmbm53NWtk"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="insta-link"
                    aria-label="Open Raees on Instagram (opens in new tab)"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                      <path d="M7 2H17C20.3137 2 23 4.68629 23 8V16C23 19.3137 20.3137 22 17 22H7C3.68629 22 1 19.3137 1 16V8C1 4.68629 3.68629 2 7 2Z" fill="currentColor" opacity="0.04"/>
                      <path d="M12 7.5C9.51472 7.5 7.5 9.51472 7.5 12C7.5 14.4853 9.51472 16.5 12 16.5C14.4853 16.5 16.5 14.4853 16.5 12C16.5 9.51472 14.4853 7.5 12 7.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M18.5 6.2H18.51" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M7 2H17C20.3137 2 23 4.68629 23 8V16C23 19.3137 20.3137 22 17 22H7C3.68629 22 1 19.3137 1 16V8C1 4.68629 3.68629 2 7 2Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="insta-handle">@its_raees_1137</span>
                  </a>

                  {/* LinkedIn */}
                  <a
                    href="https://www.linkedin.com/in/raees-kadvekar-5b61a0360?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="linkedin-link"
                    aria-label="Open Raees on LinkedIn (opens in new tab)"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M4.98 3.5C4.98 4.88071 3.79071 6.07 2.41 6.07C1.02929 6.07 -0.160004 4.88071 -0.160004 3.5C-0.160004 2.11929 1.02929 0.93 2.41 0.93C3.79071 0.93 4.98 2.11929 4.98 3.5Z" transform="translate(3 3)"/>
                      <path d="M6.5 8.5H-1V23H6.5V8.5Z" transform="translate(3 0)"/>
                      <path d="M14.5 8.5C12.567 8.5 11 10.067 11 12V23H18.5V14.5C18.5 12.567 16.933 11 15 11C14.75 11 14.5 11 14.5 11V8.5Z" transform="translate(3 0)"/>
                    </svg>
                    <span>Raees Kadvekar</span>
                  </a>
                </div>

              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container how-it-works">
        <h2>How it works</h2>
        <div className="how-grid">
          <div className="how-card">
            <h3>Discover</h3>
            <p>Search internships by skill, location, or company. Use tags to find roles that match your goals.</p>
          </div>
          <div className="how-card">
            <h3>Apply</h3>
            <p>Apply with a short intro or resume. Recruiters get your details and can contact you directly.</p>
          </div>
          <div className="how-card">
            <h3>Hire</h3>
            <p>Recruiters review applicants, update statuses and onboard the right candidates quickly.</p>
          </div>
        </div>
      </section>

      <section className="values-section container">
        <h2>Our values</h2>
        <div className="values-grid">
          <div className="value">
            <h4>Transparency</h4>
            <p>We ensure clear information in every posting and fair communication between students and recruiters.</p>
          </div>
          <div className="value">
            <h4>Trust</h4>
            <p>Recruitment partners are verified and applications are private — trust is our priority.</p>
          </div>
          <div className="value">
            <h4>Accessibility</h4>
            <p>We make internships discoverable for students from all backgrounds and geographies.</p>
          </div>
        </div>
      </section>

      <section className="container cta-section">
        <div className="cta-panel">
          <h3>Ready to find your next internship?</h3>
          <p className="muted">
            Create a profile, upload your resume and start applying today. Recruiters — post verified internships and review applicants from your dashboard.
          </p>
        </div>
      </section>

      <div style={{height:40}} />
    </div>
  );
}
