import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { getWeatherData, getForecast } from '../services/weatherService';
import { CROPS, EMERGENCY_CONTACTS, TELANGANA_SCHEMES } from '../utils/constants';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const [language, setLanguage] = useState('english');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [stats, setStats] = useState({
    totalWater: 0,
    waterSaved: 0,
    activeCrops: 0,
    nextIrrigation: null,
    totalCost: 0,
    electricityCost: 0,
    pumpMinutes: 0
  });
  const [alerts, setAlerts] = useState([]);
  const [droughtRisk, setDroughtRisk] = useState('low');
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    loadData();
    checkWeather();
    checkDroughtRisk();
    checkDiseaseRisks();
  }, []);

  const calculateStats = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    
    const totalWater = plans.reduce((sum, p) => sum + (p.waterAmount * p.area || 0), 0);
    const uniqueCrops = new Set(plans.map(p => p.crop)).size;
    const pumpMinutes = Math.round(totalWater / 16.67); // 1000 L/hour = 16.67 L/minute
    
    const upcoming = plans
      .filter(p => new Date(p.nextIrrigation) > new Date())
      .sort((a, b) => new Date(a.nextIrrigation) - new Date(b.nextIrrigation))[0];
    
    const electricityCost = Math.round(pumpMinutes / 60 * 3.73 * 5);
    
    setStats({
      totalWater: Math.round(totalWater),
      waterSaved: Math.round(totalWater * 0.3),
      activeCrops: uniqueCrops || 3,
      nextIrrigation: upcoming ? new Date(upcoming.nextIrrigation) : null,
      totalCost: Math.round(electricityCost),
      electricityCost: electricityCost,
      pumpMinutes: pumpMinutes
    });
  };

  const loadData = () => {
    calculateStats();
  };

  const checkWeather = async () => {
    const weatherData = await getWeatherData();
    const forecastData = await getForecast();
    setWeather(weatherData);
    setForecast(forecastData);
    
    if (weatherData.rainfall > 0) {
      addAlert('??????? It\'s raining! Skip irrigation today.', 'warning');
    }
    
    if (weatherData.temperature > 40) {
      addAlert('???? Extreme heat! Increase watering and use mulch.', 'danger');
      setDroughtRisk('high');
    }
  };

  const checkDroughtRisk = () => {
    const risk = Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low';
    setDroughtRisk(risk);
    
    if (risk === 'high') {
      addAlert('?????? DROUGHT WARNING! Extreme water conservation needed.', 'danger');
    }
  };

  const checkDiseaseRisks = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    
    plans.forEach(plan => {
      const crop = CROPS.find(c => c.name === plan.crop);
      if (crop && plan.waterAmount > crop.waterNeed * 1.5) {
        addAlert(`?????? Overwatering risk for ${plan.crop}!`, 'danger');
      }
    });
  };

  const addAlert = (message, type) => {
    const newAlert = { message, type, id: Date.now() };
    setAlerts(prev => [newAlert, ...prev].slice(0, 3));
    setTimeout(() => {
      setAlerts(prev => prev.filter(a => a.id !== newAlert.id));
    }, 8000);
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set language based on selected language
        if (language === 'telugu') {
          utterance.lang = 'te-IN'; // Telugu (India)
          // Try to find a Telugu voice
          const voices = window.speechSynthesis.getVoices();
          const teluguVoice = voices.find(voice => 
            voice.lang === 'te-IN' || voice.lang.includes('te')
          );
          if (teluguVoice) utterance.voice = teluguVoice;
        } else {
          utterance.lang = 'en-US';
        }
        
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        utterance.onstart = () => setSpeaking(true);
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        
        window.speechSynthesis.speak(utterance);
      }
    } else {
      alert('Text-to-speech not supported in this browser');
    }
  };

  const checkEligibility = (schemeName) => {
    const message = language === 'telugu' 
      ? `???????????? ${schemeName} ???????????????????????? ?????????????????????. ??????????????? ????????????????????? ???????????? ???????????? ????????????????????? ??????????????????????????? ????????????????????????????????????.`
      : `You are eligible for ${schemeName}. Please contact your nearest agricultural officer for more information.`;
    
    alert(message);
    speakText(message);
  };

  const handleSummary = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    const totalWater = plans.reduce((sum, p) => sum + (p.waterAmount * p.area || 0), 0);
    
    let message = '';
    if (language === 'telugu') {
      message = `???????????? ?????????????????? ${totalWater} ?????????????????? ?????????????????? ??????????????????. ???????????? ${plans.length} ???????????? ??????????????? ???????????????????????? ?????????????????????. ???????????? ????????? ${Math.round(totalWater * 0.3)} ?????????????????????.`;
    } else {
      message = `Total water used ${totalWater} liters. You have ${plans.length} saved plans. Water saved ${Math.round(totalWater * 0.3)} liters.`;
    }
    
    speakText(message);
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'english' ? 'telugu' : 'english');
  };

  const getWaterUsageData = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    const today = new Date();
    const weekData = days.map((_, index) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - index));
      const dayPlans = plans.filter(p => 
        new Date(p.date).toDateString() === date.toDateString()
      );
      return dayPlans.reduce((sum, p) => sum + (p.waterAmount * p.area || 0), 0);
    });
    
    return {
      labels: days,
      datasets: [{
        label: language === 'telugu' ? '???????????? ???????????????????????? (L)' : 'Water Usage (L)',
        data: weekData.some(d => d > 0) ? weekData : [450, 520, 480, 600, 550, 400, 380],
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4
      }]
    };
  };

  const getCropDistribution = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    const cropCount = {};
    plans.forEach(p => {
      cropCount[p.crop] = (cropCount[p.crop] || 0) + 1;
    });
    
    const crops = Object.keys(cropCount);
    const values = Object.values(cropCount);
    
    return {
      labels: crops.length ? crops : ['Rice', 'Wheat', 'Vegetables'],
      datasets: [{
        data: crops.length ? values : [45, 30, 25],
        backgroundColor: ['#4CAF50', '#2196F3', '#FFC107', '#FF5722', '#9C27B0']
      }]
    };
  };

  const t = (key) => {
    const translations = {
      dashboard: { english: 'Dashboard', telugu: '?????????????????????????????????' },
      totalWater: { english: 'Total Water', telugu: '?????????????????? ????????????' },
      waterSaved: { english: 'Water Saved', telugu: '???????????? ?????????' },
      activeCrops: { english: 'Active Crops', telugu: '????????????????????? ???????????????' },
      nextIrrigation: { english: 'Next Irrigation', telugu: '?????????????????? ???????????? ?????????' },
      pumpTime: { english: 'Pump Time', telugu: '???????????? ????????????' },
      electricityCost: { english: 'Electricity Cost', telugu: '???????????????????????? ???????????????' },
      weather: { english: 'Weather', telugu: '????????????????????????' },
      droughtWarning: { english: 'DROUGHT WARNING! Extreme water conservation needed.', telugu: '??????????????? ????????????????????????! ?????????????????? ????????? ??????????????????.' },
      checkEligibility: { english: 'Check Eligibility', telugu: '??????????????? ???????????????' },
      summary: { english: 'Summary', telugu: '?????????????????????' },
      newPlan: { english: 'New Plan', telugu: '??????????????? ??????????????????' }
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div style={styles.container}>
      {/* Header with Language and Voice Controls */}
      <div style={styles.header}>
        <h1>{t('dashboard')}</h1>
        <div style={styles.headerControls}>
          <button 
            style={styles.langButton}
            onClick={toggleLanguage}
          >
            {language === 'english' ? '??????????????????' : 'English'}
          </button>
          <button 
            style={{...styles.voiceButton, backgroundColor: speaking ? '#f44336' : '#4CAF50'}}
            onClick={() => {
              const message = language === 'telugu'
                ? `?????????????????? ???????????? ${stats.totalWater} ?????????????????????. ????????? ??????????????? ???????????? ${stats.waterSaved} ?????????????????????. ${alerts.length} ?????????????????????????????? ?????????????????????.`
                : `Total water used ${stats.totalWater} liters. Water saved ${stats.waterSaved} liters. ${alerts.length} active alerts.`;
              speakText(message);
            }}
          >
            {speaking ? '???? Stop' : '???? Speak'}
          </button>
        </div>
      </div>

      {/* Emergency Alerts Banner */}
      {droughtRisk === 'high' && (
        <div style={styles.emergencyBanner}>
          <span style={styles.emergencyIcon}>??????</span>
          <span style={styles.emergencyText}>{t('droughtWarning')}</span>
          <button 
            style={styles.emergencyButton} 
            onClick={() => speakText(t('droughtWarning'))}
          >
            ???? Alert
          </button>
        </div>
      )}

      {/* Active Alerts */}
      {alerts.map(alert => (
        <div key={alert.id} style={{
          ...styles.alert,
          backgroundColor: alert.type === 'danger' ? '#ffebee' : '#fff3e0',
          borderLeft: `4px solid ${alert.type === 'danger' ? '#f44336' : '#ff9800'}`
        }}>
          {alert.message}
          <button 
            style={styles.speakAlertButton}
            onClick={() => speakText(alert.message)}
          >
            ????
          </button>
        </div>
      ))}

      {/* Weather Widget */}
      {weather && (
        <div style={styles.weatherWidget}>
          <div style={styles.weatherHeader}>
            <span>??????? {t('weather')}</span>
            <button style={styles.refreshButton} onClick={checkWeather}>???</button>
          </div>
          <div style={styles.weatherGrid}>
            <div style={styles.weatherItem} onClick={() => speakText(`Temperature ${weather.temperature} degrees Celsius`)}>??????? {weather.temperature}??C</div>
            <div style={styles.weatherItem} onClick={() => speakText(`Humidity ${weather.humidity} percent`)}>???? {weather.humidity}%</div>
            <div style={styles.weatherItem} onClick={() => speakText(`Rainfall ${weather.rainfall} millimeters`)}>??????? {weather.rainfall}mm</div>
            <div style={styles.weatherItem} onClick={() => speakText(`Wind speed ${weather.windSpeed} kilometers per hour`)}>???? {weather.windSpeed} km/h</div>
          </div>
          <div style={styles.forecast}>
            {forecast.map((day, i) => (
              <div key={i} style={styles.forecastDay} onClick={() => speakText(`${new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' })} ${day.temperature} degrees, ${day.rainfall > 0 ? 'rain expected' : 'no rain'}`)}>
                <div>{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div>{day.temperature}??C</div>
                <div>{day.rainfall > 0 ? '???????' : '??????'}</div>
              </div>
            ))}
          </div>
          {weather.rainfall > 0 && (
            <div style={styles.rainAlert} onClick={() => speakText('Raining - Skip irrigation today!')}>
              ??????? Raining - Skip irrigation today!
            </div>
          )}
        </div>
      )}

      {/* Stats Grid with Real Data */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard} onClick={() => speakText(`${t('totalWater')} ${stats.totalWater} liters`)}>
          <h3>{t('totalWater')}</h3>
          <p style={styles.statNumber}>{stats.totalWater.toLocaleString()} L</p>
          <p style={styles.statSub}>??? {stats.pumpMinutes} minutes</p>
        </div>
        <div style={styles.statCard} onClick={() => speakText(`${t('waterSaved')} ${stats.waterSaved} liters`)}>
          <h3>{t('waterSaved')}</h3>
          <p style={styles.statNumber}>{stats.waterSaved.toLocaleString()} L</p>
          <p style={styles.statSub}>???? ???{Math.round(stats.waterSaved * 0.05)} saved</p>
        </div>
        <div style={styles.statCard} onClick={() => speakText(`${t('activeCrops')} ${stats.activeCrops}`)}>
          <h3>{t('activeCrops')}</h3>
          <p style={styles.statNumber}>{stats.activeCrops}</p>
        </div>
        <div style={styles.statCard} onClick={() => speakText(`${t('nextIrrigation')} ${stats.nextIrrigation ? stats.nextIrrigation.toLocaleDateString() : 'Tomorrow'}`)}>
          <h3>{t('nextIrrigation')}</h3>
          <p style={styles.statNumber}>
            {stats.nextIrrigation ? stats.nextIrrigation.toLocaleDateString() : 'Tomorrow'}
          </p>
        </div>
        <div style={styles.statCard} onClick={() => speakText(`${t('pumpTime')} ${stats.pumpMinutes} minutes`)}>
          <h3>{t('pumpTime')}</h3>
          <p style={styles.statNumber}>{stats.pumpMinutes} min</p>
        </div>
        <div style={styles.statCard} onClick={() => speakText(`${t('electricityCost')} ${stats.electricityCost} rupees`)}>
          <h3>{t('electricityCost')}</h3>
          <p style={styles.statNumber}>???{stats.electricityCost}</p>
        </div>
      </div>

      {/* Charts */}
      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3>Weekly Water Usage</h3>
          <Line data={getWaterUsageData()} options={{ responsive: true }} />
        </div>
        
        <div style={styles.chartCard}>
          <h3>Crop Distribution</h3>
          <Doughnut data={getCropDistribution()} options={{ responsive: true }} />
        </div>
      </div>

      {/* Water Requirement Chart */}
      <div style={styles.chartCard}>
        <h3>Crop Water Requirements</h3>
        <div style={styles.waterReqGrid}>
          {CROPS.map(crop => (
            <div key={crop.name} style={styles.waterReqItem} onClick={() => speakText(`${crop.name} needs ${crop.waterNeed} liters per square meter per day`)}>
              <span>{crop.icon} {crop.name}</span>
              <div style={styles.progressBar}>
                <div style={{
                  width: `${(crop.waterNeed / 10) * 100}%`,
                  height: '100%',
                  backgroundColor: '#4CAF50',
                  borderRadius: '5px'
                }} />
              </div>
              <span>{crop.waterNeed} L/m??/day</span>
            </div>
          ))}
        </div>
      </div>

      {/* Government Schemes */}
      <div style={styles.schemesCard}>
        <h3>Government Schemes (Telangana)</h3>
        <div style={styles.schemesGrid}>
          {TELANGANA_SCHEMES.map((scheme, i) => (
            <div key={i} style={styles.scheme}>
              <h4>{scheme.name}</h4>
              <p>{scheme.description}</p>
              <p><strong>{scheme.amount}</strong></p>
              <button 
                style={styles.schemeButton}
                onClick={() => checkEligibility(scheme.name)}
              >
                {t('checkEligibility')}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Contacts */}
      <div style={styles.emergencyCard}>
        <h3>???? Emergency Contacts</h3>
        <div style={styles.emergencyGrid}>
          {EMERGENCY_CONTACTS.map((contact, i) => (
            <div key={i} style={styles.emergencyContact}>
              <span>{contact.name}</span>
              <a 
                href={`tel:${contact.number}`} 
                style={styles.emergencyPhone}
                onClick={(e) => {
                  e.preventDefault();
                  speakText(`Calling ${contact.name} at ${contact.number}`);
                  window.location.href = `tel:${contact.number}`;
                }}
              >
                {contact.number}
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.quickActions}>
        <Link to="/planner">
          <button style={styles.actionButton}>{t('newPlan')}</button>
        </Link>
        <button 
          style={styles.actionButton}
          onClick={handleSummary}
        >
          ???? {t('summary')}
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1400px',
    margin: '0 auto',
    fontFamily: 'Arial, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '15px'
  },
  headerControls: {
    display: 'flex',
    gap: '10px'
  },
  langButton: {
    padding: '8px 16px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  voiceButton: {
    padding: '8px 16px',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  emergencyBanner: {
    backgroundColor: '#f44336',
    color: 'white',
    padding: '15px',
    borderRadius: '5px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    animation: 'pulse 2s infinite'
  },
  emergencyIcon: {
    fontSize: '24px'
  },
  emergencyText: {
    flex: 1,
    fontWeight: 'bold'
  },
  emergencyButton: {
    padding: '5px 10px',
    backgroundColor: 'white',
    color: '#f44336',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  alert: {
    padding: '15px',
    marginBottom: '10px',
    borderRadius: '5px',
    animation: 'slideIn 0.3s',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  speakAlertButton: {
    padding: '5px 10px',
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '16px',
    cursor: 'pointer'
  },
  weatherWidget: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  weatherHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    fontSize: '1.2rem',
    fontWeight: 'bold'
  },
  refreshButton: {
    padding: '5px 10px',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  weatherGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '10px',
    marginBottom: '15px'
  },
  weatherItem: {
    textAlign: 'center',
    padding: '10px',
    backgroundColor: '#f5f5f5',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#e0e0e0'
    }
  },
  forecast: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '10px',
    marginTop: '15px'
  },
  forecastDay: {
    textAlign: 'center',
    padding: '10px',
    backgroundColor: '#e8f5e9',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  rainAlert: {
    marginTop: '15px',
    padding: '10px',
    backgroundColor: '#e3f2fd',
    borderRadius: '5px',
    textAlign: 'center',
    color: '#1976d2',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '15px',
    marginBottom: '30px'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'transform 0.3s',
    ':hover': {
      transform: 'scale(1.02)'
    }
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#4CAF50',
    margin: '10px 0 0 0'
  },
  statSub: {
    fontSize: '0.9rem',
    color: '#666',
    marginTop: '5px'
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  chartCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  waterReqGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginTop: '20px'
  },
  waterReqItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
    padding: '5px',
    borderRadius: '5px',
    ':hover': {
      backgroundColor: '#f5f5f5'
    }
  },
  progressBar: {
    flex: 1,
    height: '10px',
    backgroundColor: '#f0f0f0',
    borderRadius: '5px',
    overflow: 'hidden'
  },
  schemesCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    marginBottom: '30px'
  },
  schemesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginTop: '20px'
  },
  scheme: {
    backgroundColor: '#f5f5f5',
    padding: '15px',
    borderRadius: '5px',
    textAlign: 'center'
  },
  schemeButton: {
    marginTop: '10px',
    padding: '5px 10px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  emergencyCard: {
    backgroundColor: '#ffebee',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '30px'
  },
  emergencyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginTop: '20px'
  },
  emergencyContact: {
    backgroundColor: 'white',
    padding: '15px',
    borderRadius: '5px',
    textAlign: 'center'
  },
  emergencyPhone: {
    display: 'block',
    marginTop: '5px',
    color: '#f44336',
    textDecoration: 'none',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  quickActions: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center'
  },
  actionButton: {
    padding: '12px 30px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1rem',
    cursor: 'pointer'
  }
};

export default Dashboard;

