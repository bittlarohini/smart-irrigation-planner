import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>About SmartIrri</h3>
          <p>
            Smart irrigation planner helping farmers optimize water usage 
            for better crop yield and sustainable farming.
          </p>
          <div className="social-links">
            <a href="#"><FaFacebook /></a>
            <a href="#"><FaTwitter /></a>
            <a href="#"><FaInstagram /></a>
            <a href="#"><FaYoutube /></a>
          </div>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Dashboard</Link></li>
            <li><Link to="/planner">Irrigation Planner</Link></li>
            <li><Link to="/schedule">Schedule</Link></li>
            <li><Link to="/analytics">Analytics</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Resources</h3>
          <ul>
            <li><Link to="/guide">Farmer's Guide</Link></li>
            <li><Link to="/tips">Water Saving Tips</Link></li>
            <li><Link to="/crops">Crop Database</Link></li>
            <li><Link to="/soil">Soil Types</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Contact</h3>
          <ul>
            <li>📞 Farmer Helpline: 1800-123-4567</li>
            <li>✉️ support@smartirri.com</li>
            <li>📍 Agricultural Extension Office</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2024 Smart Irrigation Planner. All rights reserved.</p>
        <p>Made with 💚 for our farmers</p>
      </div>
    </footer>
  );
};

export default Footer;