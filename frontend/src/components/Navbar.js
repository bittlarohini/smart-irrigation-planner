import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaHome, FaCalendarAlt, FaChartLine, FaHistory, 
  FaUser, FaSignOutAlt, FaLanguage, FaBell,
  FaTint, FaLeaf, FaCloudSun
} from 'react-icons/fa';
import { MdDashboard, MdAgriculture } from 'react-icons/md';
import toast from 'react-hot-toast';

const Navbar = () => {
  const location = useLocation();
  const { user, logout, language, setLanguage } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  // Mock notifications - replace with real data later
  const notifications = [
    { id: 1, message: '🌧️ Rain expected tomorrow', time: '5 min ago', read: false },
    { id: 2, message: '💧 Rice field needs watering', time: '1 hour ago', read: false },
    { id: 3, message: '✅ Water saved: 450L this week', time: '2 hours ago', read: true }
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { path: '/dashboard', icon: <MdDashboard size={20} />, labelEn: 'Dashboard', labelTe: 'డాష్‌బోర్డ్' },
    { path: '/planner', icon: <FaCalendarAlt size={18} />, labelEn: 'Planner', labelTe: 'ప్లానర్' },
    { path: '/schedule', icon: <MdAgriculture size={20} />, labelEn: 'Schedule', labelTe: 'షెడ్యూల్' },
    { path: '/analytics', icon: <FaChartLine size={18} />, labelEn: 'Analytics', labelTe: 'విశ్లేషణ' },
    { path: '/history', icon: <FaHistory size={18} />, labelEn: 'History', labelTe: 'చరిత్ర' }
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
    // Show a toast when bell is clicked (for demo)
    toast.success(`🔔 You have ${unreadCount} unread notifications`);
  };

  const markAsRead = (id) => {
    // In real app, this would update the notification status
    console.log('Marked notification as read:', id);
    toast.success('Notification marked as read');
  };

  if (!user) return null;

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        {/* Logo with bigger font */}
        <Link to="/dashboard" style={styles.logo}>
          <div style={styles.logoIcon}>
            <FaTint size={28} color="#4CAF50" />
            <FaLeaf size={24} color="#4CAF50" style={{ marginLeft: '-10px' }} />
          </div>
          <span style={styles.logoText}>SmartIrri</span>
        </Link>

        {/* Navigation Links - Bigger Font */}
        <div style={styles.navLinks}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                ...styles.navLink,
                ...(isActive(item.path) ? styles.activeNavLink : {})
              }}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span style={styles.navLabel}>
                {language === 'telugu' ? item.labelTe : item.labelEn}
              </span>
            </Link>
          ))}
        </div>

        {/* Right Section */}
        <div style={styles.rightSection}>
          {/* Language Toggle */}
          <button 
            onClick={() => setLanguage(language === 'english' ? 'telugu' : 'english')}
            style={styles.iconButton}
            title={language === 'english' ? 'Switch to Telugu' : 'తెలుగు కి మార్చండి'}
          >
            <FaLanguage size={20} />
          </button>

          {/* Bell Icon with Notifications - FIXED */}
          <div style={styles.notificationContainer}>
            <button 
              onClick={handleBellClick}
              style={styles.iconButton}
            >
              <FaBell size={20} />
              {unreadCount > 0 && (
                <span style={styles.notificationBadge}>{unreadCount}</span>
              )}
            </button>
            
            {/* Notification Dropdown */}
            {showNotifications && (
              <div style={styles.notificationDropdown}>
                <div style={styles.notificationHeader}>
                  <h4 style={styles.notificationTitle}>Notifications</h4>
                  <button 
                    onClick={() => setShowNotifications(false)}
                    style={styles.closeButton}
                  >
                    ×
                  </button>
                </div>
                <div style={styles.notificationList}>
                  {notifications.length > 0 ? (
                    notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        style={{
                          ...styles.notificationItem,
                          backgroundColor: notif.read ? '#f9f9f9' : '#e8f5e9'
                        }}
                        onClick={() => markAsRead(notif.id)}
                      >
                        <span style={styles.notificationMessage}>{notif.message}</span>
                        <span style={styles.notificationTime}>{notif.time}</span>
                      </div>
                    ))
                  ) : (
                    <div style={styles.noNotifications}>No notifications</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Weather Quick View - Bigger */}
          <div style={styles.weatherQuick}>
            <FaCloudSun size={20} />
            <span style={styles.weatherTemp}>32°C</span>
          </div>

          {/* Profile - Bigger */}
          <Link to="/profile" style={styles.profileLink}>
            <div style={styles.avatar}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <span style={styles.userName}>{user.name}</span>
          </Link>

          {/* Logout */}
          <button onClick={logout} style={styles.logoutButton} title="Logout">
            <FaSignOutAlt size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    backgroundColor: '#ffffff',
    padding: '1rem 2rem', // Increased padding
    position: 'fixed',
    top: 0,
    width: '100%',
    zIndex: 1000,
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    borderBottom: '2px solid #4CAF50'
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none'
  },
  logoIcon: {
    display: 'flex',
    alignItems: 'center'
  },
  logoText: {
    color: '#2E7D32',
    fontSize: '1.8rem', // Increased from 1.3rem
    fontWeight: 'bold',
    letterSpacing: '1px'
  },
  navLinks: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    flex: 1,
    justifyContent: 'center'
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px', // Increased padding
    borderRadius: '25px',
    color: '#666',
    textDecoration: 'none',
    fontSize: '16px', // Increased from 14px
    fontWeight: '500',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#e8f5e9',
      color: '#4CAF50'
    }
  },
  activeNavLink: {
    backgroundColor: '#e8f5e9',
    color: '#4CAF50',
    fontWeight: '600'
  },
  navIcon: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '18px'
  },
  navLabel: {
    fontSize: '16px' // Increased
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px' // Increased gap
  },
  iconButton: {
    position: 'relative',
    padding: '10px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    color: '#666',
    fontSize: '18px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#f5f5f5',
      color: '#4CAF50'
    }
  },
  notificationContainer: {
    position: 'relative'
  },
  notificationBadge: {
    position: 'absolute',
    top: '5px',
    right: '5px',
    backgroundColor: '#f44336',
    color: 'white',
    fontSize: '11px',
    fontWeight: 'bold',
    padding: '3px 6px',
    borderRadius: '10px',
    minWidth: '18px',
    textAlign: 'center'
  },
  notificationDropdown: {
    position: 'absolute',
    top: '50px',
    right: '0',
    width: '320px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.15)',
    zIndex: 1001,
    overflow: 'hidden'
  },
  notificationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 20px',
    borderBottom: '1px solid #eee',
    backgroundColor: '#f9f9f9'
  },
  notificationTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '600',
    color: '#333'
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#999',
    lineHeight: 1,
    ':hover': {
      color: '#333'
    }
  },
  notificationList: {
    maxHeight: '300px',
    overflowY: 'auto'
  },
  notificationItem: {
    padding: '15px 20px',
    borderBottom: '1px solid #f0f0f0',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    ':hover': {
      backgroundColor: '#f5f5f5'
    }
  },
  notificationMessage: {
    display: 'block',
    fontSize: '14px',
    color: '#333',
    marginBottom: '5px'
  },
  notificationTime: {
    fontSize: '12px',
    color: '#999'
  },
  noNotifications: {
    padding: '30px',
    textAlign: 'center',
    color: '#999',
    fontSize: '14px'
  },
  weatherQuick: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 15px',
    backgroundColor: '#e8f5e9',
    borderRadius: '25px',
    color: '#4CAF50',
    fontSize: '16px',
    fontWeight: '600'
  },
  weatherTemp: {
    fontSize: '16px',
    fontWeight: '600'
  },
  profileLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    color: '#333',
    padding: '8px 15px',
    borderRadius: '25px',
    ':hover': {
      backgroundColor: '#f5f5f5'
    }
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#4CAF50',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '16px'
  },
  userName: {
    fontSize: '16px',
    fontWeight: '500'
  },
  logoutButton: {
    padding: '10px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    color: '#f44336',
    fontSize: '18px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#ffebee'
    }
  }
};

export default Navbar;