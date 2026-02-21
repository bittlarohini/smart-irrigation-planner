import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const location = useLocation();
  const { user, logout, language, setLanguage } = useAuth();
  
  const isActive = (path) => {
    return location.pathname === path ? styles.activeLink : styles.link;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'english' ? 'telugu' : 'english');
  };

  if (!user) return null;

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <Link to="/dashboard" style={styles.logo}>
          <span style={styles.logoIcon}>????</span>
          <span style={styles.logoText}>SmartIrri</span>
        </Link>
        
        <div style={styles.navLinks}>
          <Link to="/dashboard" style={isActive('/dashboard')}>
            ???? {language === 'telugu' ? '?????????????????????????????????' : 'Dashboard'}
          </Link>
          <Link to="/planner" style={isActive('/planner')}>
            ???? {language === 'telugu' ? '?????????????????????' : 'Planner'}
          </Link>
          <Link to="/schedule" style={isActive('/schedule')}>
            ???? {language === 'telugu' ? '????????????????????????' : 'Schedule'}
          </Link>
          <Link to="/analytics" style={isActive('/analytics')}>
            ???? {language === 'telugu' ? '????????????????????????' : 'Analytics'}
          </Link>
          <Link to="/history" style={isActive('/history')}>
            ???? {language === 'telugu' ? '??????????????????' : 'History'}
          </Link>
        </div>

        <div style={styles.userSection}>
          <button onClick={toggleLanguage} style={styles.langButton}>
            {language === 'english' ? '??????????????????' : 'English'}
          </button>
          
          <Link to="/profile" style={styles.profileLink}>
            <span style={styles.avatar}>
              {user.name?.charAt(0).toUpperCase()}
            </span>
            <span style={styles.userName}>{user.name}</span>
          </Link>
          
          <button onClick={logout} style={styles.logoutButton}>
            ????
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    backgroundColor: '#2E7D32',
    padding: '0.5rem 1rem',
    position: 'fixed',
    top: 0,
    width: '100%',
    zIndex: 1000,
    boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
    padding: '8px'
  },
  logoIcon: {
    fontSize: '24px'
  },
  logoText: {
    color: 'white',
    fontSize: '1.2rem',
    fontWeight: 'bold'
  },
  navLinks: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  link: {
    color: 'rgba(255,255,255,0.8)',
    textDecoration: 'none',
    padding: '8px 12px',
    borderRadius: '5px',
    transition: 'all 0.3s',
    fontSize: '14px'
  },
  activeLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '8px 12px',
    borderRadius: '5px',
    backgroundColor: 'rgba(255,255,255,0.2)',
    fontSize: '14px'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  langButton: {
    padding: '5px 10px',
    backgroundColor: 'transparent',
    color: 'white',
    border: '1px solid white',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  profileLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
    color: 'white',
    padding: '5px 10px',
    borderRadius: '5px',
    backgroundColor: 'rgba(255,255,255,0.1)'
  },
  avatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#FFC107',
    color: '#333',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold'
  },
  userName: {
    fontSize: '14px'
  },
  logoutButton: {
    padding: '8px 12px',
    backgroundColor: 'transparent',
    color: 'white',
    border: '1px solid rgba(255,255,255,0.3)',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px'
  }
};

export default Navbar;
