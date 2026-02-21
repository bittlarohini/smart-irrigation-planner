import React, { useState, useEffect } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { FaWater, FaLeaf, FaCalendarAlt, FaTint, FaBolt, FaSeedling } from 'react-icons/fa';
import { MdSavings, MdTimeline } from 'react-icons/md';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

const Analytics = () => {
  const { language } = useAuth();
  const [plans, setPlans] = useState([]);
  const [stats, setStats] = useState({
    totalWater: 0,
    avgWater: 0,
    totalSessions: 0,
    waterSaved: 0,
    mostUsedCrop: 'None',
    cropDistribution: {},
    monthlyData: [],
    weeklyData: [],
    efficiency: 0,
    totalElectricityCost: 0,
    pumpHours: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Load plans from localStorage (your database)
    const savedPlans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    console.log('Analytics loading plans:', savedPlans); // Debug log
    setPlans(savedPlans);
    calculateStats(savedPlans);
  };

  const calculateStats = (plansData) => {
    if (!plansData || plansData.length === 0) {
      // No data - show empty state
      setStats({
        totalWater: 0,
        avgWater: 0,
        totalSessions: 0,
        waterSaved: 0,
        mostUsedCrop: 'None',
        cropDistribution: {},
        monthlyData: [],
        weeklyData: [],
        efficiency: 0,
        totalElectricityCost: 0,
        pumpHours: 0
      });
      return;
    }

    // Calculate total water from all plans
    const totalWater = plansData.reduce((sum, plan) => {
      const waterAmount = plan.totalWater || (plan.waterPerSqm * plan.area) || 0;
      return sum + waterAmount;
    }, 0);

    // Calculate average water per session
    const avgWater = totalWater / plansData.length;

    // Calculate water saved (estimated 30%)
    const waterSaved = Math.round(totalWater * 0.3);

    // Calculate electricity cost (₹5 per unit, pump 5HP = 3.73 kW)
    const totalMinutes = plansData.reduce((sum, plan) => {
      return sum + (plan.minutes || plan.pumpMinutes || 0);
    }, 0);
    const pumpHours = Math.round(totalMinutes / 60 * 10) / 10;
    const totalElectricityCost = Math.round(pumpHours * 3.73 * 5);

    // Calculate crop distribution
    const cropCount = {};
    plansData.forEach(plan => {
      const crop = plan.crop || 'Unknown';
      cropCount[crop] = (cropCount[crop] || 0) + 1;
    });

    // Find most used crop
    let mostUsedCrop = 'None';
    let maxCount = 0;
    Object.entries(cropCount).forEach(([crop, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mostUsedCrop = crop;
      }
    });

    // Calculate weekly data (last 7 days)
    const weeklyLabels = [];
    const weeklyValues = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      weeklyLabels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
      
      const dayWater = plansData
        .filter(plan => {
          const planDate = new Date(plan.date || plan.createdAt || Date.now());
          return planDate.toDateString() === date.toDateString();
        })
        .reduce((sum, plan) => {
          return sum + (plan.totalWater || (plan.waterPerSqm * plan.area) || 0);
        }, 0);
      
      weeklyValues.push(Math.round(dayWater));
    }

    // Calculate monthly data (last 6 months)
    const monthlyLabels = [];
    const monthlyValues = [];
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(today);
      date.setMonth(date.getMonth() - i);
      monthlyLabels.push(date.toLocaleDateString('en-US', { month: 'short' }));
      
      const monthWater = plansData
        .filter(plan => {
          const planDate = new Date(plan.date || plan.createdAt || Date.now());
          return planDate.getMonth() === date.getMonth() && 
                 planDate.getFullYear() === date.getFullYear();
        })
        .reduce((sum, plan) => {
          return sum + (plan.totalWater || (plan.waterPerSqm * plan.area) || 0);
        }, 0);
      
      monthlyValues.push(Math.round(monthWater));
    }

    // Calculate efficiency (based on consistency)
    const efficiency = plansData.length > 0 
      ? Math.min(100, Math.round((plansData.filter(p => p.completed).length / plansData.length) * 100))
      : 0;

    setStats({
      totalWater: Math.round(totalWater),
      avgWater: Math.round(avgWater),
      totalSessions: plansData.length,
      waterSaved: waterSaved,
      mostUsedCrop: mostUsedCrop,
      cropDistribution: cropCount,
      weeklyData: { labels: weeklyLabels, values: weeklyValues },
      monthlyData: { labels: monthlyLabels, values: monthlyValues },
      efficiency: efficiency,
      totalElectricityCost: totalElectricityCost,
      pumpHours: pumpHours
    });
  };

  // Chart data for weekly water usage
  const weeklyChartData = {
    labels: stats.weeklyData.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: language === 'telugu' ? 'నీటి వినియోగం (L)' : 'Water Usage (L)',
      data: stats.weeklyData.values || [0, 0, 0, 0, 0, 0, 0],
      backgroundColor: 'rgba(76, 175, 80, 0.2)',
      borderColor: '#4CAF50',
      borderWidth: 2,
      tension: 0.4,
      fill: true
    }]
  };

  // Chart data for monthly comparison
  const monthlyChartData = {
    labels: stats.monthlyData.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: language === 'telugu' ? 'నీటి వినియోగం (L)' : 'Water Usage (L)',
      data: stats.monthlyData.values || [0, 0, 0, 0, 0, 0],
      backgroundColor: '#4CAF50',
      borderRadius: 5
    }]
  };

  // Chart data for crop distribution
  const cropChartData = {
    labels: Object.keys(stats.cropDistribution).length > 0 
      ? Object.keys(stats.cropDistribution) 
      : ['No Data'],
    datasets: [{
      data: Object.values(stats.cropDistribution).length > 0 
        ? Object.values(stats.cropDistribution) 
        : [1],
      backgroundColor: ['#4CAF50', '#2196F3', '#FFC107', '#FF5722', '#9C27B0', '#FF9800'],
      borderWidth: 0
    }]
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>
        {language === 'telugu' ? 'విశ్లేషణ' : 'Analytics'}
      </h1>

      {plans.length === 0 ? (
        // Empty State - No Data
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>📊</span>
          <h2>No Data Available</h2>
          <p>Create some irrigation plans in the Planner to see analytics</p>
          <button 
            style={styles.goToPlannerBtn}
            onClick={() => window.location.href = '/planner'}
          >
            ➕ Go to Planner
          </button>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <FaWater style={styles.statIcon} />
              <div>
                <span style={styles.statValue}>{stats.totalWater.toLocaleString()} L</span>
                <span style={styles.statLabel}>
                  {language === 'telugu' ? 'మొత్తం నీరు' : 'Total Water'}
                </span>
              </div>
            </div>

            <div style={styles.statCard}>
              <MdSavings style={styles.statIcon} />
              <div>
                <span style={styles.statValue}>{stats.waterSaved.toLocaleString()} L</span>
                <span style={styles.statLabel}>
                  {language === 'telugu' ? 'నీరు ఆదా' : 'Water Saved'}
                </span>
              </div>
            </div>

            <div style={styles.statCard}>
              <FaCalendarAlt style={styles.statIcon} />
              <div>
                <span style={styles.statValue}>{stats.totalSessions}</span>
                <span style={styles.statLabel}>
                  {language === 'telugu' ? 'మొత్తం సెషన్లు' : 'Total Sessions'}
                </span>
              </div>
            </div>

            <div style={styles.statCard}>
              <FaSeedling style={styles.statIcon} />
              <div>
                <span style={styles.statValue}>{stats.mostUsedCrop}</span>
                <span style={styles.statLabel}>
                  {language === 'telugu' ? 'ఎక్కువగా వాడిన పంట' : 'Most Used Crop'}
                </span>
              </div>
            </div>

            <div style={styles.statCard}>
              <FaBolt style={styles.statIcon} />
              <div>
                <span style={styles.statValue}>₹{stats.totalElectricityCost}</span>
                <span style={styles.statLabel}>
                  {language === 'telugu' ? 'విద్యుత్ ఖర్చు' : 'Electricity Cost'}
                </span>
              </div>
            </div>

            <div style={styles.statCard}>
              <MdTimeline style={styles.statIcon} />
              <div>
                <span style={styles.statValue}>{stats.pumpHours} hrs</span>
                <span style={styles.statLabel}>
                  {language === 'telugu' ? 'పంపు సమయం' : 'Pump Hours'}
                </span>
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div style={styles.chartsGrid}>
            {/* Weekly Water Usage */}
            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>
                📈 {language === 'telugu' ? 'వారం నీటి వినియోగం' : 'Weekly Water Usage'}
              </h3>
              <Line data={weeklyChartData} options={{
                responsive: true,
                plugins: {
                  legend: { display: false },
                  tooltip: { enabled: true }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }} />
            </div>

            {/* Crop Distribution */}
            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>
                🥧 {language === 'telugu' ? 'పంటల పంపిణీ' : 'Crop Distribution'}
              </h3>
              <div style={{ height: '250px', display: 'flex', justifyContent: 'center' }}>
                <Doughnut data={cropChartData} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom' },
                    tooltip: { enabled: true }
                  }
                }} />
              </div>
            </div>

            {/* Monthly Comparison */}
            <div style={{...styles.chartCard, gridColumn: 'span 2'}}>
              <h3 style={styles.chartTitle}>
                📊 {language === 'telugu' ? 'నెలవారీ పోలిక' : 'Monthly Comparison'}
              </h3>
              <Bar data={monthlyChartData} options={{
                responsive: true,
                plugins: {
                  legend: { display: false },
                  tooltip: { enabled: true }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }} />
            </div>
          </div>

          {/* Insights Section */}
          <div style={styles.insightsCard}>
            <h2 style={styles.insightsTitle}>
              💡 {language === 'telugu' ? 'విశ్లేషణాత్మక అంతర్దృష్టులు' : 'Analytical Insights'}
            </h2>
            <div style={styles.insightsGrid}>
              <div style={styles.insight}>
                <span style={styles.insightIcon}>💧</span>
                <div>
                  <h4>{language === 'telugu' ? 'సగటు నీరు' : 'Average Water'}</h4>
                  <p style={styles.insightValue}>{stats.avgWater} L {language === 'telugu' ? 'ప్రతి సెషన్‌కు' : 'per session'}</p>
                </div>
              </div>
              
              <div style={styles.insight}>
                <span style={styles.insightIcon}>🌱</span>
                <div>
                  <h4>{language === 'telugu' ? 'ప్రధాన పంట' : 'Primary Crop'}</h4>
                  <p style={styles.insightValue}>{stats.mostUsedCrop}</p>
                </div>
              </div>
              
              <div style={styles.insight}>
                <span style={styles.insightIcon}>⚡</span>
                <div>
                  <h4>{language === 'telugu' ? 'సామర్థ్యం' : 'Efficiency'}</h4>
                  <p style={styles.insightValue}>{stats.efficiency}%</p>
                </div>
              </div>
              
              <div style={styles.insight}>
                <span style={styles.insightIcon}>💰</span>
                <div>
                  <h4>{language === 'telugu' ? 'ఆదా' : 'Savings'}</h4>
                  <p style={styles.insightValue}>{stats.waterSaved} L</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  title: {
    color: '#2E7D32',
    fontSize: '28px',
    marginBottom: '30px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 20px',
    backgroundColor: 'white',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  emptyIcon: {
    fontSize: '64px',
    display: 'block',
    marginBottom: '20px'
  },
  goToPlannerBtn: {
    marginTop: '20px',
    padding: '12px 30px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '16px',
    cursor: 'pointer'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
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
    gap: '15px'
  },
  statIcon: {
    fontSize: '32px',
    color: '#4CAF50'
  },
  statValue: {
    display: 'block',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  statLabel: {
    fontSize: '13px',
    color: '#666'
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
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
  insightsCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  insightsTitle: {
    color: '#333',
    marginBottom: '20px',
    fontSize: '18px'
  },
  insightsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '15px'
  },
  insight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px'
  },
  insightIcon: {
    fontSize: '24px'
  },
  insightValue: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#2E7D32',
    margin: '5px 0 0 0'
  }
};

export default Analytics;