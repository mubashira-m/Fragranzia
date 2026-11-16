
import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="about-footer">

      <div className="about-footer-main">

        {/* BRAND */}
        <div className="about-footer-brand">
          <h2>Fragranzia</h2>
        </div>

        {/* PAGES */}
        <div className="about-footer-column">
          <h4>Pages</h4>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/gifting">Gifting</Link>
          <Link to="/about">About</Link>
          <Link to="/profile">Profile</Link>
        </div>

        {/* QUICK LINKS */}
        <div className="about-footer-column">
          <h4>Quick Links</h4>
          <Link to="/privacy-policy">Privacy policy</Link>
          <Link to="/terms">Terms and conditions</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/contact">Customer service</Link>
        </div>

        {/* CONTACT */}
        <div className="about-footer-column about-contact">

          <h4>Contact Us</h4>

          <p>✉ info.fragranzia@gmail.com</p>
          <p>☎ +91 9876543210</p>

          <h4 className="social-heading">Social Media</h4>

          <div className="about-social-icons">
            <a href="https://instagram.com" target="_blank" rel="noreferrer">◎</a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">ⓕ</a>
            <a href="https://x.com" target="_blank" rel="noreferrer">𝕏</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer">▶</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer">in</a>
          </div>

        </div>

      </div>

      {/* FOOTER BOTTOM */}
      <div className="about-footer-bottom">

        <div className="footer-legal-links">
          <span>Web Accessibility</span>
          <span>|</span>
          <Link to="/terms">Terms of Use</Link>
          <span>|</span>
          <Link to="/privacy-policy">Privacy Statement</Link>
          <span>|</span>
          <Link to="/contact">Contact Us</Link>
        </div>

        <p>
          © 2026 Fragranzia Company. All rights reserved.
        </p>

      </div>

    </footer>
  );
}

export default Footer;
