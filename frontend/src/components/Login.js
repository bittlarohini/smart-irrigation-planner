import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, language } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(email, password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(language === 'telugu' 
        ? '????????????????????? ???????????? ??????????????????????????? ???????????????' 
        : 'Invalid email or password');
    }
    
    setLoading(false);
  };

  // Telugu translations
  const t = {
    welcome: language === 'telugu' ? '?????????????????????' : 'Welcome Back',
    subtitle: language === 'telugu' 
      ? '?????? ???????????????????????? ?????????????????? ??????????????????' 
      : 'Login to your account',
    email: language === 'telugu' ? '?????????????????????' : 'Email',
    password: language === 'telugu' ? '???????????????????????????' : 'Password',
    login: language === 'telugu' ? '??????????????????' : 'Login',
    loggingIn: language === 'telugu' ? '?????????????????? ????????????????????????...' : 'Logging in...',
    noAccount: language === 'telugu' 
      ? '???????????? ????????????? ??????????????? ??????????????????' 
      : 'Don\'t have an account? Register',
    forgotPassword: language === 'telugu' 
      ? '??????????????????????????? ??????????????????????????????????' 
      : 'Forgot Password?',
    show: language === 'telugu' ? '?????????????????????' : 'Show',
    hide: language === 'telugu' ? '????????????' : 'Hide'
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header with Farm Icon */}
        <div style={styles.header}>
          <span style={styles.icon}>????</span>
          <h1 style={styles.title}>{t.welcome}</h1>
          <p style={styles.subtitle}>{t.subtitle}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div style={styles.error}>
            ?????? {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>{t.email}</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>????</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                placeholder="farmer@example.com"
                required
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>{t.password}</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>????</span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                placeholder="????????????????????????"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.showPassword}
              >
                {showPassword ? '???????' : '?????????????????'}
              </button>
            </div>
          </div>

          <div style={styles.forgotPassword}>
            <Link to="/forgot-password" style={styles.forgotLink}>
              {t.forgotPassword}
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
            {loading ? t.loggingIn : t.login}
          </button>
        </form>

        {/* Register Link */}
        <div style={styles.register}>
          <p>{t.noAccount}</p>
          <Link to="/register" style={styles.registerLink}>
            {language === 'telugu' ? '??????????????? ??????????????????' : 'Register Now'}
          </Link>
        </div>

        {/* Farmer-Friendly Features */}
        <div style={styles.features}>
          <div style={styles.feature}>
            <span>????</span>
            <span>{language === 'telugu' ? '???????????????' : 'Free'}</span>
          </div>
          <div style={styles.feature}>
            <span>???????</span>
            <span>{language === 'telugu' ? '??????????????????' : 'Telugu'}</span>
          </div>
          <div style={styles.feature}>
            <span>????</span>
            <span>{language === 'telugu' ? '????????????????????????' : 'Offline'}</span>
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
    fontSize: '14px',
    border: '1px solid #ffcdd2'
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
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    fontSize: '16px',
    color: '#999'
  },
  input: {
    width: '100%',
    padding: '12px 40px 12px 40px',
    fontSize: '16px',
    border: '2px solid #e0e0e0',
    borderRadius: '10px',
    outline: 'none',
    transition: 'border-color 0.3s'
  },
  showPassword: {
    position: 'absolute',
    right: '12px',
    background: 'none',
    border: 'none',
    fontSize: '16px',
    cursor: 'pointer',
    color: '#999'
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
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s'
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
