// frontend/src/pages/Contact.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function Contact(){
  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="container">
          <div className="contact-hero-inner">
            <div className="contact-left">
              <h1>Contact Us</h1>
              <p className="lead">Have questions or feedback? Send us a message and we’ll respond within 24–48 hours.</p>

              <div className="contact-cards">
                <div className="info-card">
                  <h4>Support</h4>
                  <p className="muted">kadvekarraees79@gmail.com</p>
                </div>

                <div className="info-card">
                  <h4>Phone</h4>
                  <p className="muted">+91-7820806691</p>
                </div>

                <div className="info-card">
                  <h4>Location</h4>
                  <p className="muted">Navi Mumbai, India</p>
                </div>
              </div>

              <div style={{marginTop:18}}>
                <h3 style={{marginBottom:8}}>Follow us</h3>
                <div className="social-row">
                  <a className="social-pill" href="https://www.instagram.com/its_raees_1137?igsh=bHF6M2Vmbm53NWtk" target="_blank" rel="noreferrer">
                    {/* Instagram icon */}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M7 2H17C20.3137 2 23 4.68629 23 8V16C23 19.3137 20.3137 22 17 22H7C3.68629 22 1 19.3137 1 16V8C1 4.68629 3.68629 2 7 2Z" fill="currentColor" opacity="0.04"/>
                      <path d="M12 7.5C9.51472 7.5 7.5 9.51472 7.5 12C7.5 14.4853 9.51472 16.5 12 16.5C14.4853 16.5 16.5 14.4853 16.5 12C16.5 9.51472 14.4853 7.5 12 7.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M18.5 6.2H18.51" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M7 2H17C20.3137 2 23 4.68629 23 8V16C23 19.3137 20.3137 22 17 22H7C3.68629 22 1 19.3137 1 16V8C1 4.68629 3.68629 2 7 2Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>@its_raees_1137</span>
                  </a>

                  <a className="social-pill" href="https://www.linkedin.com/in/raees-kadvekar" target="_blank" rel="noreferrer">
                    {/* LinkedIn simple icon */}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M4.98 3.5C4.98 4.88071 3.79071 6.07 2.41 6.07C1.02929 6.07 -0.160004 4.88071 -0.160004 3.5C-0.160004 2.11929 1.02929 0.93 2.41 0.93C3.79071 0.93 4.98 2.11929 4.98 3.5Z" fill="currentColor" />
                      <path d="M6.5 8.5H-1V23H6.5V8.5Z" fill="currentColor"/>
                      <path d="M14.5 8.5C12.567 8.5 11 10.067 11 12V23H18.5V14.5C18.5 12.567 16.933 11 15 11C14.75 11 14.5 11 14.5 11V8.5Z" fill="currentColor"/>
                    </svg>
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container cta-small" style={{marginTop:28}}>
        <div className="cta-panel small">
          <h3>Need help with your profile?</h3>
          <p className="muted">We can help tune your resume and profile to improve recruiter responses. Contact us and we’ll guide you.</p>
          
        </div>
      </section>

      <div style={{height:40}} />
    </div>
  );
}
