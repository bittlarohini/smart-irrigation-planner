import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { FaTint, FaLeaf, FaCalendarAlt, FaSeedling, FaTemperatureHigh, FaWind } from 'react-icons/fa';
import { WiHumidity, WiRain, WiSunrise } from 'react-icons/wi';
import toast, { Toaster } from 'react-hot-toast';

// Register ChartJS components
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement
);

const Dashboard = () => {
  const { language } = useAuth();
  const [weather, setWeather] = useState({
    temp: 32,
    humidity: 65,
    rainfall: 0,
    windSpeed: 8,
    condition: 'Sunny'
  });
  
  const [stats, setStats] = useState({
    totalWater: 0,
    waterSaved: 0,
    activeCrops: 0,
    nextIrrigation: null,
    pumpMinutes: 0,
    electricityCost: 0
  });

  useEffect(() => {
    loadStats();
    checkAlerts();
  }, []);

  const loadStats = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    console.log('Dashboard loading plans:', plans); // Debug log
    
    const totalWater = plans.reduce((sum, p) => sum + (p.totalWater || 0), 0);
    const uniqueCrops = new Set(plans.map(p => p.crop)).size;
    const pumpMinutes = Math.round(totalWater / 16.67);
    
    const upcoming = plans
      .filter(p => new Date(p.nextIrrigation) > new Date())
      .sort((a, b) => new Date(a.nextIrrigation) - new Date(b.nextIrrigation))[0];
    
    const electricityCost = Math.round(pumpMinutes / 60 * 3.73 * 5);
    
    setStats({
      totalWater: Math.round(totalWater),
      waterSaved: Math.round(totalWater * 0.3),
      activeCrops: uniqueCrops || 0,
      nextIrrigation: upcoming ? new Date(upcoming.nextIrrigation) : null,
      pumpMinutes: pumpMinutes,
      electricityCost: electricityCost
    });
  };

  const checkAlerts = () => {
    if (weather.rainfall > 0) {
      toast('🌧️ Raining today - Skip irrigation!', {
        icon: '🌧️',
        style: { background: '#e3f2fd' }
      });
    }
    if (weather.temp > 40) {
      toast('🔥 Heat wave! Increase watering', {
        icon: '🔥',
        style: { background: '#ffebee' }
      });
    }
  };

  // Get real crop distribution data from localStorage
  const getCropDistributionData = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    
    if (plans.length === 0) {
      // Return default data if no plans
      return {
        labels: ['Rice', 'Wheat', 'Vegetables'],
        datasets: [{
          data: [45, 30, 25],
          backgroundColor: ['#4CAF50', '#FFC107', '#2196F3'],
          borderWidth: 0
        }]
      };
    }

    // Count occurrences of each crop
    const cropCount = {};
    plans.forEach(plan => {
      const crop = plan.crop || 'Unknown';
      cropCount[crop] = (cropCount[crop] || 0) + 1;
    });

    // Prepare data for chart
    const labels = Object.keys(cropCount);
    const data = Object.values(cropCount);
    
    // Generate colors for each crop
    const colors = [
      '#4CAF50', '#FFC107', '#2196F3', '#FF5722', 
      '#9C27B0', '#FF9800', '#795548', '#607D8B'
    ];

    return {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 0
      }]
    };
  };

  const waterUsageData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Water Usage (L)',
      data: [450, 520, 480, 600, 550, 400, 380],
      borderColor: '#4CAF50',
      backgroundColor: 'rgba(76, 175, 80, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  // Get weather icon based on condition
  const getWeatherIcon = () => {
    switch(weather.condition) {
      case 'Sunny': return '☀️';
      case 'Cloudy': return '☁️';
      case 'Rainy': return '🌧️';
      case 'Storm': return '⛈️';
      case 'Windy': return '💨';
      default: return '☀️';
    }
  };

  return (
    <div style={styles.container}>
      <Toaster position="top-right" />
      
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>
          {language === 'telugu' ? 'డాష్‌బోర్డ్' : 'Dashboard'}
        </h1>
        <div style={styles.date}>
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Weather Widget */}
      <div style={styles.weatherWidget}>
        <div style={styles.weatherHeader}>
          <span style={styles.weatherTitle}>
            {getWeatherIcon()} {language === 'telugu' ? 'వాతావరణం' : 'Weather'}
          </span>
          <span style={styles.weatherLocation}>Hyderabad, Telangana</span>
        </div>
        
        <div style={styles.weatherGrid}>
          <div style={styles.weatherItem}>
            <FaTemperatureHigh style={styles.weatherIcon} />
            <span style={styles.weatherValue}>{weather.temp}°C</span>
            <span style={styles.weatherLabel}>Temperature</span>
          </div>
          
          <div style={styles.weatherItem}>
            <WiHumidity style={styles.weatherIcon} />
            <span style={styles.weatherValue}>{weather.humidity}%</span>
            <span style={styles.weatherLabel}>Humidity</span>
          </div>
          
          <div style={styles.weatherItem}>
            <WiRain style={styles.weatherIcon} />
            <span style={styles.weatherValue}>{weather.rainfall}mm</span>
            <span style={styles.weatherLabel}>Rainfall</span>
          </div>
          
          <div style={styles.weatherItem}>
            <FaWind style={styles.weatherIcon} />
            <span style={styles.weatherValue}>{weather.windSpeed} km/h</span>
            <span style={styles.weatherLabel}>Wind Speed</span>
          </div>
          
          <div style={styles.weatherItem}>
            <WiSunrise style={styles.weatherIcon} />
            <span style={styles.weatherValue}>{weather.condition}</span>
            <span style={styles.weatherLabel}>Condition</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <FaTint color="#4CAF50" size={28} />
          <div style={styles.statContent}>
            <span style={styles.statValue}>{stats.totalWater.toLocaleString()} L</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'మొత్తం నీరు' : 'Total Water'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <FaLeaf color="#4CAF50" size={28} />
          <div style={styles.statContent}>
            <span style={styles.statValue}>{stats.waterSaved.toLocaleString()} L</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'నీరు ఆదా' : 'Water Saved'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <FaSeedling color="#4CAF50" size={28} />
          <div style={styles.statContent}>
            <span style={styles.statValue}>{stats.activeCrops}</span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'చురుకైన పంటలు' : 'Active Crops'}
            </span>
          </div>
        </div>

        <div style={styles.statCard}>
          <FaCalendarAlt color="#4CAF50" size={28} />
          <div style={styles.statContent}>
            <span style={styles.statValue}>
              {stats.nextIrrigation 
                ? stats.nextIrrigation.toLocaleDateString() 
                : (language === 'telugu' ? 'లేదు' : 'None')}
            </span>
            <span style={styles.statLabel}>
              {language === 'telugu' ? 'తదుపరి తడి' : 'Next Irrigation'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>
            📊 {language === 'telugu' ? 'వారం నీటి వినియోగం' : 'Weekly Water Usage'}
          </h3>
          <Line data={waterUsageData} options={{
            responsive: true,
            plugins: { legend: { display: false } }
          }} />
        </div>
        
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>
            🥧 {language === 'telugu' ? 'పంటల పంపిణీ' : 'Crop Distribution'}
          </h3>
          <div style={{ height: '250px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut 
              data={getCropDistributionData()} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { 
                    position: 'bottom',
                    labels: { font: { size: 14 } }
                  },
                  tooltip: { enabled: true }
                }
              }} 
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.actions}>
        <Link to="/planner">
          <button style={styles.primaryButton}>
            ➕ {language === 'telugu' ? 'కొత్త ప్లాన్' : 'New Plan'}
          </button>
        </Link>
        <Link to="/schedule">
          <button style={styles.secondaryButton}>
            📅 {language === 'telugu' ? 'షెడ్యూల్' : 'Schedule'}
          </button>
        </Link>
        <Link to="/analytics">
          <button style={styles.secondaryButton}>
            📊 {language === 'telugu' ? 'విశ్లేషణ' : 'Analytics'}
          </button>
        </Link>
      </div>

      {/* Tip of the Day */}
      <div style={styles.tipCard}>
        <span style={styles.tipIcon}>💡</span>
        <span style={styles.tipText}>
          {language === 'telugu' 
            ? 'చిట్కా: ఉదయం 6-8 గంటల మధ్య నీరు పెట్టండి. ఇది 30% నీటిని ఆదా చేస్తుంది.'
            : 'Tip: Water between 6-8 AM to save 30% water.'}
        </span>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '25px',
    flexWrap: 'wrap',
    gap: '15px'
  },
  title: {
    color: '#2E7D32',
    fontSize: '28px',
    margin: 0
  },
  date: {
    color: '#666',
    fontSize: '16px',
    backgroundColor: '#f5f5f5',
    padding: '8px 15px',
    borderRadius: '20px'
  },
  weatherWidget: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    marginBottom: '25px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  weatherHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '10px',
    borderBottom: '1px solid #eee'
  },
  weatherTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#333'
  },
  weatherLocation: {
    fontSize: '14px',
    color: '#666',
    backgroundColor: '#f5f5f5',
    padding: '4px 12px',
    borderRadius: '15px'
  },
  weatherGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '15px'
  },
  weatherItem: {
    textAlign: 'center',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    transition: 'transform 0.2s'
  },
  weatherIcon: {
    fontSize: '24px',
    color: '#4CAF50',
    marginBottom: '8px',
    display: 'block'
  },
  weatherValue: {
    display: 'block',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '4px'
  },
  weatherLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#666'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '20px',
    marginBottom: '30px'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    transition: 'transform 0.2s'
  },
  statContent: {
    flex: 1
  },
  statValue: {
    display: 'block',
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: '4px'
  },
  statLabel: {
    fontSize: '13px',
    color: '#666'
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '30px'
  },
  chartCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  chartTitle: {
    color: '#333',
    marginBottom: '15px',
    fontSize: '16px'
  },
  actions: {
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
    transition: 'all 0.3s'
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
    transition: 'all 0.3s'
  },
  tipCard: {
    backgroundColor: '#e8f5e9',
    padding: '15px 20px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1px solid #4CAF50'
  },
  tipIcon: {
    fontSize: '20px'
  },
  tipText: {
    color: '#2E7D32',
    fontSize: '14px'
  }
};

export default Dashboard;