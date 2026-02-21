import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, logout, updateProfile, language } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    farmLocation: user?.farmLocation || '',
    farmSize: user?.farmSize || '',
    preferredLanguage: user?.preferredLanguage || 'english'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const result = await updateProfile(formData);
    
    if (result.success) {
      setMessage(language === 'telugu' 
        ? '???????????????????????? ??????????????????????????????????????????' 
        : 'Profile updated successfully');
      setIsEditing(false);
    } else {
      setMessage(language === 'telugu' 
        ? '?????????????????? ???????????????????????????' 
        : 'Update failed');
    }
    
    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const t = {
    profile: language === 'telugu' ? '????????????????????????' : 'Profile',
    edit: language === 'telugu' ? '?????????????????????' : 'Edit',
    save: language === 'telugu' ? '???????????? ????????????' : 'Save',
    cancel: language === 'telugu' ? '??????????????? ????????????' : 'Cancel',
    logout: language === 'telugu' ? '???????????? ???????????????' : 'Logout',
    name: language === 'telugu' ? '????????????' : 'Name',
    email: language === 'telugu' ? '?????????????????????' : 'Email',
    farmLocation: language === 'telugu' ? '????????????????????? ???????????????' : 'Farm Location',
    farmSize: language === 'telugu' ? '????????????????????? ??????????????????????????????' : 'Farm Size',
    language: language === 'telugu' ? '?????????' : 'Language',
    memberSince: language === 'telugu' ? '???????????????????????? ???????????????' : 'Member Since',
    stats: language === 'telugu' ? '????????????????????????' : 'Statistics'
  };

  if (!user) {
    return null;
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.avatar}>
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <h1 style={styles.title}>{t.profile}</h1>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              style={styles.editButton}
            >
              ??? {t.edit}
            </button>
          )}
        </div>

        {/* Message */}
        {message && (
          <div style={styles.message}>
            {message}
          </div>
        )}

        {/* Profile Form */}
        {isEditing ? (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{t.name}</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>{t.farmLocation}</label>
              <select
                name="farmLocation"
                value={formData.farmLocation}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="Hyderabad">Hyderabad</option>
                <option value="Ranga Reddy">Ranga Reddy</option>
                <option value="Medak">Medak</option>
                <option value="Warangal">Warangal</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>{t.farmSize} (acres)</label>
              <input
                type="number"
                name="farmSize"
                value={formData.farmSize}
                onChange={handleChange}
                style={styles.input}
                min="0.1"
                step="0.1"
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>{t.language}</label>
              <select
                name="preferredLanguage"
                value={formData.preferredLanguage}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="english">English</option>
                <option value="telugu">??????????????????</option>
              </select>
            </div>

            <div style={styles.buttonGroup}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={styles.cancelButton}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={loading}
                style={styles.saveButton}
              >
                {loading ? '...' : t.save}
              </button>
            </div>
          </form>
        ) : (
          <div style={styles.info}>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>{t.name}:</span>
              <span style={styles.infoValue}>{user.name}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>{t.email}:</span>
              <span style={styles.infoValue}>{user.email}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>{t.farmLocation}:</span>
              <span style={styles.infoValue}>{user.farmLocation || 'Not set'}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>{t.farmSize}:</span>
              <span style={styles.infoValue}>{user.farmSize || '0'} acres</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>{t.language}:</span>
              <span style={styles.infoValue}>
                {user.preferredLanguage === 'telugu' ? '??????????????????' : 'English'}
              </span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>{t.memberSince}:</span>
              <span style={styles.infoValue}>
                {new Date(user.joinDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        )}

        {/* Statistics */}
        <div style={styles.stats}>
          <h3 style={styles.statsTitle}>{t.stats}</h3>
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <span style={styles.statValue}>12</span>
              <span style={styles.statLabel}>
                {language === 'telugu' ? '????????????????????????' : 'Plans'}
              </span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statValue}>3,450</span>
              <span style={styles.statLabel}>
                {language === 'telugu' ? '???????????? (L)' : 'Water (L)'}
              </span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statValue}>85%</span>
              <span style={styles.statLabel}>
                {language === 'telugu' ? '?????????' : 'Saved'}
              </span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={styles.logoutButton}
        >
          ???? {t.logout}
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    padding: '20px',
    backgroundColor: '#f5f5f5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '30px',
    width: '100%',
    maxWidth: '500px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '30px',
    position: 'relative'
  },
  avatar: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    backgroundColor: '#4CAF50',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: 'bold'
  },
  title: {
    fontSize: '24px',
    color: '#333',
    margin: 0,
    flex: 1
  },
  editButton: {
    padding: '8px 16px',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  message: {
    backgroundColor: '#e8f5e9',
    color: '#4CAF50',
    padding: '10px',
    borderRadius: '5px',
    marginBottom: '20px'
  },
  form: {
    marginBottom: '30px'
  },
  inputGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    color: '#666'
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '16px'
  },
  select: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '16px',
    backgroundColor: 'white'
  },
  buttonGroup: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    marginTop: '20px'
  },
  cancelButton: {
    padding: '10px',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  saveButton: {
    padding: '10px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  info: {
    marginBottom: '30px'
  },
  infoRow: {
    display: 'flex',
    padding: '10px 0',
    borderBottom: '1px solid #f0f0f0'
  },
  infoLabel: {
    width: '120px',
    color: '#666'
  },
  infoValue: {
    flex: 1,
    color: '#333',
    fontWeight: '500'
  },
  stats: {
    marginBottom: '30px'
  },
  statsTitle: {
    color: '#333',
    marginBottom: '15px'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px'
  },
  statCard: {
    backgroundColor: '#f5f5f5',
    padding: '15px',
    borderRadius: '10px',
    textAlign: 'center'
  },
  statValue: {
    display: 'block',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#4CAF50'
  },
  statLabel: {
    fontSize: '12px',
    color: '#666'
  },
  logoutButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '16px',
    cursor: 'pointer'
  }
};

export default Profile;
