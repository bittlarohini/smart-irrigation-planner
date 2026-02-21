import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login, language } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Mock login - accept any credentials for demo
    if (email && password) {
      await login(email, password);
      navigate('/dashboard');
    } else {
      setError('Please enter email and password');
    }
    
    setLoading(false);
  };

  // Simple text based on language
  const text = {
    welcome: language === 'telugu' ? 'స్వాగతం' : 'Welcome Back',
    subtitle: language === 'telugu' ? 'మీ ఖాతాలోకి లాగిన్ చేయండి' : 'Login to your account',
    email: language === 'telugu' ? 'ఇమెయిల్' : 'Email',
    password: language === 'telugu' ? 'పాస్వర్డ్' : 'Password',
    login: language === 'telugu' ? 'లాగిన్' : 'Login',
    loggingIn: language === 'telugu' ? 'లాగిన్ అవుతోంది...' : 'Logging in...',
    noAccount: language === 'telugu' ? 'ఖాతా లేదా?' : "Don't have an account?",
    register: language === 'telugu' ? 'నమోదు చేయండి' : 'Register',
    forgotPassword: language === 'telugu' ? 'పాస్వర్డ్ మర్చిపోయారా?' : 'Forgot Password?',
    free: language === 'telugu' ? 'ఉచితం' : 'Free',
    telugu: language === 'telugu' ? 'తెలుగు' : 'Telugu',
    offline: language === 'telugu' ? 'ఆఫ్‌లైన్' : 'Offline'
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.icon}>🚜</span>
          <h1 style={styles.title}>{text.welcome}</h1>
          <p style={styles.subtitle}>{text.subtitle}</p>
        </div>

        {error && (
          <div style={styles.error}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>{text.email}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              placeholder="farmer@example.com"
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>{text.password}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              placeholder="••••••••"
              required
            />
          </div>

          <div style={styles.forgotPassword}>
            <Link to="/forgot-password" style={styles.forgotLink}>
              {text.forgotPassword}
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.loginButton,
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? text.loggingIn : text.login}
          </button>
        </form>

        <div style={styles.register}>
          <p>{text.noAccount}</p>
          <Link to="/register" style={styles.registerLink}>
            {text.register}
          </Link>
        </div>

        <div style={styles.features}>
          <div style={styles.feature}>
            <span>🌾</span>
            <span>{text.free}</span>
          </div>
          <div style={styles.feature}>
            <span>🗣️</span>
            <span>{text.telugu}</span>
          </div>
          <div style={styles.feature}>
            <span>📴</span>
            <span>{text.offline}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #4CAF50 100%)',
    padding: '20px'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '40px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  icon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '10px'
  },
  title: {
    fontSize: '28px',
    color: '#333',
    marginBottom: '5px',
    fontWeight: '600'
  },
  subtitle: {
    color: '#666',
    fontSize: '14px'
  },
  error: {
    backgroundColor: '#ffebee',
    color: '#f44336',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px'
  },
  form: {
    marginBottom: '20px'
  },
  inputGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: '#555',
    fontSize: '14px',
    fontWeight: '500'
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    outline: 'none'
  },
  forgotPassword: {
    textAlign: 'right',
    marginBottom: '20px'
  },
  forgotLink: {
    color: '#4CAF50',
    textDecoration: 'none',
    fontSize: '14px'
  },
  loginButton: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  register: {
    textAlign: 'center',
    padding: '20px 0',
    borderTop: '1px solid #eee'
  },
  registerLink: {
    color: '#4CAF50',
    textDecoration: 'none',
    fontWeight: '600',
    marginLeft: '5px'
  },
  features: {
    display: 'flex',
    justifyContent: 'space-around',
    marginTop: '20px',
    padding: '20px 0 0',
    borderTop: '1px dashed #eee'
  },
  feature: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '5px',
    color: '#666',
    fontSize: '12px'
  }
};

export default Login;