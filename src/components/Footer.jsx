// frontend/src/components/Footer.jsx
import React from 'react';

export default function Footer(){
  return (
    <footer className="footer" role="contentinfo">
      <div className="container footer-container">
        <div className="footer-section">
          <h4>Internship Portal</h4>
          <p>Connecting students with recruiters for valuable career opportunities.</p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/dashboard-student">Internships</a></li>
            <li><a href="/about">About Us</a></li>
            <li><a href="/contact">Contact</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <p>Email: kadvekarraees79@gmail.com</p>
          <p>Phone: +91-7820806691</p>

          <div className="footer-socials" aria-label="Follow us">
            {/* Instagram */}
            <a
              href="https://www.instagram.com/its_raees_1137?igsh=bHF6M2Vmbm53NWtk"
              className="social-icon insta"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram (opens in new tab)"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
                <path d="M7 2H17C20.3137 2 23 4.6863 23 8V16C23 19.3137 20.3137 22 17 22H7C3.6863 22 1 19.3137 1 16V8C1 4.6863 3.6863 2 7 2Z" opacity="0.04" />
                <path d="M12 7.5A4.5 4.5 0 1 0 12 16.5A4.5 4.5 0 1 0 12 7.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                <circle cx="18.5" cy="6.2" r="0.7" fill="currentColor"/>
              </svg>
            </a>

            {/* LinkedIn */}
            <a
              href="https://www.linkedin.com/in/raees-kadvekar"
              className="social-icon linkedin"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn (opens in new tab)"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
                <path d="M4.98 3.5C4.98 4.8807 3.79 6.07 2.41 6.07C1.03 6.07 -0.16 4.8807 -0.16 3.5C-0.16 2.1193 1.03 0.93 2.41 0.93C3.79 0.93 4.98 2.1193 4.98 3.5Z" transform="translate(3 3)"/>
                <path d="M6.5 8.5H-1V23H6.5V8.5Z" transform="translate(3 0)"/>
                <path d="M14.5 8.5C12.567 8.5 11 10.067 11 12V23H18.5V14.5C18.5 12.567 16.933 11 15 11C14.75 11 14.5 11 14.5 11V8.5Z" transform="translate(3 0)"/>
              </svg>
            </a>

            
            <a
              href="https://github.com"
              className="social-icon github"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub (opens in new tab)"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
                <path d="M12 .5C5.73.5.75 5.48.75 11.75c0 4.92 3.18 9.1 7.58 10.57.55.1.75-.24.75-.53 0-.26-.01-1.12-.02-2.03-3.08.67-3.73-1.47-3.73-1.47-.5-1.26-1.22-1.6-1.22-1.6-.99-.68.07-.67.07-.67 1.1.08 1.68 1.13 1.68 1.13.97 1.67 2.55 1.2 3.17.92.1-.72.38-1.2.69-1.48-2.46-.28-5.05-1.23-5.05-5.47 0-1.21.43-2.2 1.13-2.98-.12-.28-.49-1.4.11-2.92 0 0 .92-.3 3.02 1.13.88-.24 1.82-.36 2.76-.36.94 0 1.88.12 2.76.36 2.09-1.43 3.01-1.13 3.01-1.13.6 1.52.23 2.64.11 2.92.7.78 1.12 1.77 1.12 2.98 0 4.25-2.6 5.19-5.07 5.47.39.34.73 1.02.73 2.06 0 1.48-.01 2.67-.01 3.03 0 .29.2.64.76.53 4.39-1.47 7.56-5.65 7.56-10.57C23.25 5.48 18.27.5 12 .5z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Internship Portal. All rights reserved.
      </div>
    </footer>
  );
}
