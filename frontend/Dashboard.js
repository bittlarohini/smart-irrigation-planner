import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { 
  FaTint, FaLeaf, FaCalendarAlt, FaChartLine, FaExclamationTriangle, 
  FaCloudSun, FaWind, FaTemperatureHigh, FaWater, FaBolt, FaClock,
  FaCheckCircle, FaExclamationCircle, FaBell, FaMapMarkerAlt,
  FaSeedling, FaTree, FaCarrot, FaAppleAlt, FaWheatAlt
} from 'react-icons/fa';
import { WiHumidity, WiRain, WiSunrise, WiSunset } from 'react-icons/wi';
import { MdAgriculture, MdWaterDrop, MdTimer, MdSavings } from 'react-icons/md';
import toast, { Toaster } from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const { language } = useAuth();
  const [weather, setWeather] = useState({
    temperature: 32,
    humidity: 65,
    rainfall: 0,
    windSpeed: 8,
    condition: 'Sunny',
    forecast: [
      { day: 'Mon', temp: 32, rain: 0, icon: '☀️' },
      { day: 'Tue', temp: 31, rain: 0, icon: '⛅' },
      { day: 'Wed', temp: 30, rain: 5, icon: '🌧️' },
      { day: 'Thu', temp: 29, rain: 10, icon: '🌧️' },
      { day: 'Fri', temp: 31, rain: 0, icon: '☀️' }
    ]
  });
  
  const [stats, setStats] = useState({
    totalWater: 12450,
    waterSaved: 3735,
    activeCrops: 3,
    nextIrrigation: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    pumpMinutes: 52,
    electricityCost: 26,
    waterSavedPercent: 30,
    healthyCrops: 85
  });

  const [alerts, setAlerts] = useState([
    { id: 1, type: 'warning', message: '🌧️ Rain expected tomorrow - Skip irrigation', icon: <WiRain /> },
    { id: 2, type: 'success', message: '✅ Water savings this week: 1,250 liters', icon: <FaCheckCircle /> },
    { id: 3, type: 'info', message: '🌱 Rice crop entering flowering stage - Increase water', icon: <FaSeedling /> }
  ]);

  const [crops, setCrops] = useState([
    { name: 'Rice', area: 2.5, water: 450, health: 92, icon: <FaSeedling color="#4CAF50" /> },
    { name: 'Wheat', area: 1.8, water: 320, health: 88, icon: <FaWheatAlt color="#FFA000" /> },
    { name: 'Vegetables', area: 1.2, water: 280, health: 95, icon: <FaCarrot color="#FF5722" /> }
  ]);

  useEffect(() => {
    loadData();
    checkAlerts();
  }, []);

  const loadData = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    if (plans.length > 0) {
      // Calculate real stats from plans
      const totalWater = plans.reduce((sum, p) => sum + (p.waterAmount * p.area || 0), 0);
      const uniqueCrops = new Set(plans.map(p => p.crop)).size;
      
      setStats(prev => ({
        ...prev,
        totalWater: Math.round(totalWater),
        waterSaved: Math.round(totalWater * 0.3),
        activeCrops: uniqueCrops || 3
      }));
    }
  };

  const checkAlerts = () => {
    // Weather-based alerts
    if (weather.rainfall > 0) {
      toast.custom((t) => (
        <div style={styles.alertToast}>
          <WiRain size={24} color="#2196F3" />
          <span>🌧️ Raining today - Skip irrigation!</span>
        </div>
      ));
    }

    if (weather.temperature > 40) {
      toast.custom((t) => (
        <div style={{...styles.alertToast, backgroundColor: '#ffebee'}}>
          <FaExclamationTriangle color="#f44336" size={20} />
          <span>🔥 Heat wave! Increase watering.</span>
        </div>
      ));
    }
  };

  const getCropIcon = (cropName) => {
    const icons = {
      'Rice': <FaSeedling color="#4CAF50" size={24} />,
      'Wheat': <FaWheatAlt color="#FFA000" size={24} />,
      'Corn': <FaTree color="#8BC34A" size={24} />,
      'Tomato': <FaAppleAlt color="#F44336" size={24} />,
      'Vegetables': <FaCarrot color="#FF9800" size={24} />
    };
    return icons[cropName] || <FaLeaf color="#4CAF50" size={24} />;
  };

  const waterUsageData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: language === 'telugu' ? 'నీటి వినియోగం (L)' : 'Water Usage (L)',
      data: [450, 520, 480, 600, 550, 400, 380],
      borderColor: '#4CAF50',
      backgroundColor: 'rgba(76, 175, 80, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const cropDistributionData = {
    labels: ['Rice', 'Wheat', 'Vegetables'],
    datasets: [{
      data: [45, 30, 25],
      backgroundColor: ['#4CAF50', '#FFC107', '#2196F3'],
      borderWidth: 0
    }]
  };

  return (
    <div style={styles.container}>
      <Toaster position="top-right" />
      
      {/* Header with Welcome and Stats */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>
            {language === 'telugu' ? '🌾 స్మార్ట్ ఇరిగేషన్' : '🌾 Smart Irrigation'}
          </h1>
          <p style={styles.subtitle}>
            {language === 'telugu' 
              ? 'మీ వ్యవసాయ డాష్‌బోర్డ్' 
              : 'Your Farm Dashboard'}
          </p>
        </div>
        <div style={styles.dateBadge}>
          <FaCalendarAlt />
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Alerts Section */}
      <div style={styles.alertsContainer}>
        {alerts.map(alert => (
          <div key={alert.id} style={{
            ...styles.alertCard,
            backgroundColor: alert.type === 'warning' ? '#fff3e0' : 
                            alert.type === 'success' ? '#e8f5e9' : '#e3f2fd',
            borderLeft: `4px solid ${
              alert.type === 'warning' ? '#ff9800' : 
              alert.type === 'success' ? '#4CAF50' : '#2196F3'
            }`
          }}>
            <span style={styles.alertIcon}>{alert.icon}</span>
            <span style={styles.alertMessage}>{alert.message}</span>
            <button style={styles.alertClose}>×</button>
          </div>
        ))}
      </div>

      {/* Weather Widget */}
      <div style={styles.weatherWidget}>
        <div style={styles.weatherHeader}>
          <span style={styles.weatherTitle}>
            <FaCloudSun /> {language === 'telugu' ? 'వాతావరణం' : 'Weather'}
          </span>
          <span style={styles.weatherLocation}>
            <FaMapMarkerAlt /> Hyderabad
          </span>
        </div>
        
        <div style={styles.weatherMain}>
          <div style={styles.currentWeather}>
            <span style={styles.weatherIcon}>
              {weather.condition === 'Sunny' ? '☀️' : '⛅'}
            </span>
            <div>
              <span style={styles.temperature}>{weather.temperature}°C</span>
              <span style={styles.condition}>{weather.condition}</span>
            </div>
          </div>
          
          <div style={styles.weatherDetails}>
            <div style={styles.weatherDetail}>
              <WiHumidity size={24} />
              <span>{weather.humidity}% Humidity</span>
            </div>
            <div style={styles.weatherDetail}>
              <WiRain size={24} />
              <span>{weather.rainfall}mm Rain</span>
            </div>
            <div style={styles.weatherDetail}>
              <FaWind size={20} />
              <span>{weather.windSpeed} km/h Wind</span>
            </div>
          </div>
        </div>

        <div style={styles.forecast}>
          {weather.forecast.map((day, i) => (
            <div key={i} style={styles.forecastDay}>
              <span style={styles.forecastDayName}>{day.day}</span>
              <span style={styles.forecastIcon}>{day.icon}</span>
              <span style={styles.forecastTemp}>{day.temp}°</span>
              {day.rain > 0 && <span style={styles.forecastRain}>🌧️{day.rain}mm</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <FaTint color="#4CAF50" size={24} />
          </div>
          <div style={styles.statContent}>
            <span style={styles.statValue}>{stats.totalWater.toLocaleString()} L</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'మొత్తం నీరు' : 'Total Water'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <MdSavings color="#4CAF50" size={24} />
          </div>
          <div style={styles.statContent}>
            <span style={styles.statValue}>{stats.waterSaved.toLocaleString()} L</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'నీరు ఆదా' : 'Water Saved'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <FaLeaf color="#4CAF50" size={24} />
          </div>
          <div style={styles.statContent}>
            <span style={styles.statValue}>{stats.activeCrops}</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'చురుకైన పంటలు' : 'Active Crops'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <FaCalendarAlt color="#4CAF50" size={24} />
          </div>
          <div style={styles.statContent}>
            <span style={styles.statValue}>
              {stats.nextIrrigation ? stats.nextIrrigation.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Tomorrow'}
            </span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'తదుపరి తడి' : 'Next Irrigation'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <MdTimer color="#4CAF50" size={24} />
          </div>
          <div style={styles.statContent}>
            <span style={styles.statValue}>{stats.pumpMinutes} min</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'పంపు సమయం' : 'Pump Time'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <FaBolt color="#4CAF50" size={24} />
          </div>
          <div style={styles.statContent}>
            <span style={styles.statValue}>₹{stats.electricityCost}</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'విద్యుత్ ఖర్చు' : 'Electricity Cost'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <FaChartLine size={20} color="#4CAF50" />
            <h3>{language === 'telugu' ? 'వారం నీటి వినియోగం' : 'Weekly Water Usage'}</h3>
          </div>
          <Line data={waterUsageData} options={{
            responsive: true,
            plugins: { legend: { display: false } }
          }} />
        </div>

        <div style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <FaLeaf size={20} color="#4CAF50" />
            <h3>{language === 'telugu' ? 'పంటల పంపిణీ' : 'Crop Distribution'}</h3>
          </div>
          <div style={{ height: '250px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={cropDistributionData} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom' } }
            }} />
          </div>
        </div>
      </div>

      {/* Active Crops Section */}
      <div style={styles.cropsSection}>
        <h3 style={styles.sectionTitle}>
          <FaSeedling /> {language === 'telugu' ? 'చురుకైన పంటలు' : 'Active Crops'}
        </h3>
        <div style={styles.cropsGrid}>
          {crops.map((crop, index) => (
            <div key={index} style={styles.cropCard}>
              <div style={styles.cropHeader}>
                {crop.icon}
                <span style={styles.cropName}>{crop.name}</span>
              </div>
              <div style={styles.cropDetails}>
                <div style={styles.cropDetail}>
                  <FaWater size={14} color="#4CAF50" />
                  <span>{crop.water} L/day</span>
                </div>
                <div style={styles.cropDetail}>
                  <MdAgriculture size={14} color="#4CAF50" />
                  <span>{crop.area} acres</span>
                </div>
                <div style={styles.cropDetail}>
                  <FaCheckCircle size={14} color="#4CAF50" />
                  <span>Health {crop.health}%</span>
                </div>
              </div>
              <div style={styles.progressBar}>
                <div style={{...styles.progressFill, width: `${crop.health}%`}} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.quickActions}>
        <Link to="/planner">
          <button style={styles.primaryButton}>
            <FaCalendarAlt /> {language === 'telugu' ? 'కొత్త ప్లాన్' : 'New Plan'}
          </button>
        </Link>
        <Link to="/schedule">
          <button style={styles.secondaryButton}>
            <FaClock /> {language === 'telugu' ? 'షెడ్యూల్' : 'Schedule'}
          </button>
        </Link>
        <Link to="/analytics">
          <button style={styles.secondaryButton}>
            <FaChartLine /> {language === 'telugu' ? 'విశ్లేషణ' : 'Analytics'}
          </button>
        </Link>
      </div>

      {/* Water Saving Tip */}
      <div style={styles.tipCard}>
        <FaExclamationCircle color="#4CAF50" size={20} />
        <span>
          {language === 'telugu' 
            ? '💡 చిట్కా: ఉదయం 6-8 గంటల మధ్య నీరు పెట్టండి. ఇది 30% నీటిని ఆదా చేస్తుంది.'
            : '💡 Tip: Water between 6-8 AM to save 30% water.'}
        </span>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1400px',
    margin: '0 auto',
    backgroundColor: '#f8f9fa',
    minHeight: '100vh'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '15px'
  },
  title: {
    fontSize: '28px',
    color: '#2E7D32',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  subtitle: {
    color: '#666',
    margin: '5px 0 0 0'
  },
  dateBadge: {
    backgroundColor: 'white',
    padding: '10px 20px',
    borderRadius: '30px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#666'
  },
  alertsContainer: {
    marginBottom: '20px'
  },
  alertCard: {
    padding: '15px 20px',
    borderRadius: '10px',
    marginBottom: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    position: 'relative',
    animation: 'slideIn 0.3s ease'
  },
  alertIcon: {
    fontSize: '20px'
  },
  alertMessage: {
    flex: 1,
    fontSize: '14px'
  },
  alertClose: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#999'
  },
  weatherWidget: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  weatherHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  weatherTitle: {
    fontSize: '18px',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#333'
  },
  weatherLocation: {
    fontSize: '14px',
    color: '#666',
    display: 'flex',
    alignItems: 'center',
    gap: '5px'
  },
  weatherMain: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '15px'
  },
  currentWeather: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px'
  },
  weatherIcon: {
    fontSize: '48px'
  },
  temperature: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
    display: 'block'
  },
  condition: {
    fontSize: '16px',
    color: '#666'
  },
  weatherDetails: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap'
  },
  weatherDetail: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#666',
    fontSize: '14px'
  },
  forecast: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '10px',
    borderTop: '1px solid #eee',
    paddingTop: '15px'
  },
  forecastDay: {
    textAlign: 'center',
    padding: '8px',
    borderRadius: '8px',
    backgroundColor: '#f5f5f5'
  },
  forecastDayName: {
    display: 'block',
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px'
  },
  forecastIcon: {
    fontSize: '20px',
    display: 'block',
    marginBottom: '5px'
  },
  forecastTemp: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#333',
    display: 'block'
  },
  forecastRain: {
    fontSize: '10px',
    color: '#2196F3',
    display: 'block',
    marginTop: '3px'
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
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    transition: 'transform 0.2s',
    cursor: 'pointer',
    ':hover': {
      transform: 'translateY(-5px)'
    }
  },
  statIconContainer: {
    width: '50px',
    height: '50px',
    borderRadius: '12px',
    backgroundColor: '#e8f5e9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  statContent: {
    flex: 1
  },
  statValue: {
    display: 'block',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  statLabel: {
    fontSize: '12px',
    color: '#666'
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
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  chartHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '15px'
  },
  cropsSection: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: 0,
    marginBottom: '20px',
    color: '#333'
  },
  cropsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px'
  },
  cropCard: {
    backgroundColor: '#f8f9fa',
    padding: '15px',
    borderRadius: '12px'
  },
  cropHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px'
  },
  cropName: {
    fontWeight: '600',
    color: '#333'
  },
  cropDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '10px'
  },
  cropDetail: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '12px',
    color: '#666'
  },
  progressBar: {
    height: '6px',
    backgroundColor: '#e0e0e0',
    borderRadius: '3px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: '3px'
  },
  quickActions: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap'
  },
  primaryButton: {
    padding: '12px 30px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '25px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 2px 5px rgba(76, 175, 80, 0.3)',
    transition: 'all 0.3s',
    ':hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 10px rgba(76, 175, 80, 0.4)'
    }
  },
  secondaryButton: {
    padding: '12px 30px',
    backgroundColor: 'white',
    color: '#4CAF50',
    border: '2px solid #4CAF50',
    borderRadius: '25px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#4CAF50',
      color: 'white'
    }
  },
  tipCard: {
    backgroundColor: '#e8f5e9',
    padding: '15px 20px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#2E7D32',
    fontSize: '14px',
    border: '1px solid #4CAF50'
  }
};

export default Dashboard;
