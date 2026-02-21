import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    farmLocation: '',
    farmSize: '',
    language: 'english'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  
  const { register, language } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError(language === 'telugu' 
        ? '????????????????????????????????? ???????????????????????? ????????????' 
        : 'Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError(language === 'telugu' 
        ? '??????????????????????????? ??????????????? 6 ???????????????????????? ??????????????????' 
        : 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    const result = await register(formData);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(language === 'telugu' 
        ? '??????????????? ???????????????????????????' 
        : 'Registration failed');
    }
    
    setLoading(false);
  };

  const nextStep = () => {
    if (step === 1) {
      if (!formData.name || !formData.email) {
        setError(language === 'telugu' 
          ? '???????????? ??????????????? ????????????????????? ???????????????????????????' 
          : 'Name and email are required');
        return;
      }
    }
    setStep(step + 1);
    setError('');
  };

  const prevStep = () => {
    setStep(step - 1);
    setError('');
  };

  const t = {
    register: language === 'telugu' ? '???????????????' : 'Register',
    createAccount: language === 'telugu' 
      ? '???????????? ?????????????????????????????????' 
      : 'Create Account',
    basicInfo: language === 'telugu' 
      ? '???????????????????????? ?????????????????????' 
      : 'Basic Information',
    farmDetails: language === 'telugu' 
      ? '????????????????????? ?????????????????????' 
      : 'Farm Details',
    name: language === 'telugu' ? '????????????' : 'Name',
    email: language === 'telugu' ? '?????????????????????' : 'Email',
    password: language === 'telugu' ? '???????????????????????????' : 'Password',
    confirmPassword: language === 'telugu' 
      ? '??????????????????????????? ???????????????????????????????????????' 
      : 'Confirm Password',
    farmLocation: language === 'telugu' 
      ? '????????????????????? ???????????????' 
      : 'Farm Location',
    farmSize: language === 'telugu' 
      ? '????????????????????? ?????????????????????????????? (??????????????????)' 
      : 'Farm Size (acres)',
    preferredLanguage: language === 'telugu' 
      ? '????????????????????? ?????????' 
      : 'Preferred Language',
    next: language === 'telugu' ? '??????????????????' : 'Next',
    back: language === 'telugu' ? '?????????????????????' : 'Back',
    registering: language === 'telugu' 
      ? '??????????????? ????????????????????????...' 
      : 'Registering...',
    haveAccount: language === 'telugu' 
      ? '???????????????????????? ???????????? ?????????????' 
      : 'Already have an account?'
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Progress Bar */}
        <div style={styles.progress}>
          <div style={{
            ...styles.progressBar,
            width: step === 1 ? '50%' : '100%'
          }} />
          <div style={styles.steps}>
            <span style={step === 1 ? styles.activeStep : styles.step}>1</span>
            <span style={styles.stepLine}>??????</span>
            <span style={step === 2 ? styles.activeStep : styles.step}>2</span>
          </div>
        </div>

        <h1 style={styles.title}>{t.createAccount}</h1>
        
        {error && (
          <div style={styles.error}>
            ?????? {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {step === 1 ? (
            // Step 1: Basic Info
            <div style={styles.stepContent}>
              <h3 style={styles.stepTitle}>{t.basicInfo}</h3>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>{t.name}</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Farmer Name"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>{t.email}</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="farmer@example.com"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>{t.password}</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="????????????????????????"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>{t.confirmPassword}</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="????????????????????????"
                  required
                />
              </div>

              <button
                type="button"
                onClick={nextStep}
                style={styles.nextButton}
              >
                {t.next} ???
              </button>
            </div>
          ) : (
            // Step 2: Farm Details
            <div style={styles.stepContent}>
              <h3 style={styles.stepTitle}>{t.farmDetails}</h3>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>{t.farmLocation}</label>
                <select
                  name="farmLocation"
                  value={formData.farmLocation}
                  onChange={handleChange}
                  style={styles.select}
                >
                  <option value="">Select District</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Ranga Reddy">Ranga Reddy</option>
                  <option value="Medak">Medak</option>
                  <option value="Warangal">Warangal</option>
                  <option value="Nizamabad">Nizamabad</option>
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>{t.farmSize}</label>
                <input
                  type="number"
                  name="farmSize"
                  value={formData.farmSize}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="5"
                  min="0.1"
                  step="0.1"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>{t.preferredLanguage}</label>
                <select
                  name="language"
                  value={formData.language}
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
                  onClick={prevStep}
                  style={styles.backButton}
                >
                  ??? {t.back}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={styles.registerButton}
                >
                  {loading ? t.registering : t.register}
                </button>
              </div>
            </div>
          )}
        </form>

        <div style={styles.login}>
          <p>{t.haveAccount}</p>
          <Link to="/login" style={styles.loginLink}>
            {language === 'telugu' ? '??????????????????' : 'Login'}
          </Link>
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
    maxWidth: '450px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
  },
  progress: {
    marginBottom: '30px',
    position: 'relative'
  },
  progressBar: {
    height: '4px',
    backgroundColor: '#4CAF50',
    borderRadius: '2px',
    transition: 'width 0.3s'
  },
  steps: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: '10px',
    gap: '10px'
  },
  step: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#e0e0e0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#999'
  },
  activeStep: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#4CAF50',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white'
  },
  stepLine: {
    color: '#e0e0e0'
  },
  title: {
    fontSize: '24px',
    color: '#333',
    marginBottom: '20px',
    textAlign: 'center'
  },
  error: {
    backgroundColor: '#ffebee',
    color: '#f44336',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px'
  },
  stepContent: {
    animation: 'fadeIn 0.3s'
  },
  stepTitle: {
    color: '#666',
    marginBottom: '20px',
    fontSize: '16px'
  },
  inputGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: '#555',
    fontSize: '14px'
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    outline: 'none'
  },
  select: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    outline: 'none',
    backgroundColor: 'white'
  },
  nextButton: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '10px'
  },
  buttonGroup: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: '10px',
    marginTop: '20px'
  },
  backButton: {
    padding: '14px',
    backgroundColor: '#e0e0e0',
    color: '#666',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer'
  },
  registerButton: {
    padding: '14px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer'
  },
  login: {
    textAlign: 'center',
    marginTop: '20px',
    padding: '20px 0 0',
    borderTop: '1px solid #eee'
  },
  loginLink: {
    color: '#4CAF50',
    textDecoration: 'none',
    fontWeight: '600',
    marginLeft: '5px'
  }
};

export default Register;
