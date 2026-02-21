import React, { useState, useEffect } from 'react';
import { Line, Pie, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

const Analytics = () => {
  const [stats, setStats] = useState({
    totalWater: 0,
    avgWater: 0,
    totalSessions: 0,
    waterSaved: 0,
    mostUsedCrop: '',
    efficiency: 0
  });

  useEffect(() => {
    calculateStats();
  }, []);

  const calculateStats = () => {
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    
    const totalWater = plans.reduce((sum, p) => sum + (p.waterAmount * p.area || 0), 0);
    const totalSessions = plans.length;
    const avgWater = totalSessions > 0 ? totalWater / totalSessions : 0;
    
    // Count crops
    const cropCount = {};
    plans.forEach(p => {
      cropCount[p.crop] = (cropCount[p.crop] || 0) + 1;
    });
    
    const mostUsedCrop = Object.keys(cropCount).reduce((a, b) => 
      cropCount[a] > cropCount[b] ? a : b, 'None');
    
    setStats({
      totalWater: Math.round(totalWater),
      avgWater: Math.round(avgWater),
      totalSessions,
      waterSaved: Math.round(totalWater * 0.3), // Estimated 30% savings
      mostUsedCrop,
      efficiency: 85
    });
  };

  // Sample data for charts
  const weeklyData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Water Usage (L)',
      data: [450, 520, 480, 600, 550, 400, 380],
      backgroundColor: 'rgba(76, 175, 80, 0.2)',
      borderColor: '#4CAF50',
      borderWidth: 2
    }]
  };

  const cropData = {
    labels: ['Rice', 'Wheat', 'Vegetables', 'Corn', 'Others'],
    datasets: [{
      data: [45, 25, 15, 10, 5],
      backgroundColor: ['#4CAF50', '#2196F3', '#FFC107', '#FF5722', '#9C27B0']
    }]
  };

  const monthlyData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Water Usage',
      data: [12000, 13500, 11000, 15000, 18000, 16000],
      backgroundColor: '#4CAF50'
    }]
  };

  return (
    <div style={styles.container}>
      <h1>Analytics Dashboard</h1>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <h3>Total Water Used</h3>
          <p style={styles.statNumber}>{stats.totalWater.toLocaleString()} L</p>
        </div>
        <div style={styles.statCard}>
          <h3>Water Saved</h3>
          <p style={styles.statNumber}>{stats.waterSaved.toLocaleString()} L</p>
        </div>
        <div style={styles.statCard}>
          <h3>Irrigation Sessions</h3>
          <p style={styles.statNumber}>{stats.totalSessions}</p>
        </div>
        <div style={styles.statCard}>
          <h3>Efficiency</h3>
          <p style={styles.statNumber}>{stats.efficiency}%</p>
        </div>
      </div>

      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3>Weekly Water Usage</h3>
          <Line data={weeklyData} options={{ responsive: true }} />
        </div>

        <div style={styles.chartCard}>
          <h3>Crop Distribution</h3>
          <Pie data={cropData} options={{ responsive: true }} />
        </div>
      </div>

      <div style={styles.chartCard}>
        <h3>Monthly Comparison</h3>
        <Bar data={monthlyData} options={{ responsive: true }} />
      </div>

      <div style={styles.insightsCard}>
        <h2>Smart Insights</h2>
        <div style={styles.insightsGrid}>
          <div style={styles.insight}>
            <h4>Most Grown Crop</h4>
            <p style={styles.insightValue}>{stats.mostUsedCrop}</p>
          </div>
          <div style={styles.insight}>
            <h4>Average per Session</h4>
            <p style={styles.insightValue}>{stats.avgWater} L</p>
          </div>
          <div style={styles.insight}>
            <h4>Peak Usage Time</h4>
            <p style={styles.insightValue}>Morning (6-8 AM)</p>
          </div>
          <div style={styles.insight}>
            <h4>Recommendation</h4>
            <p style={styles.insightValue}>Use drip irrigation</p>
          </div>
        </div>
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
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#4CAF50',
    margin: '10px 0 0 0'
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
    marginBottom: '30px'
  },
  insightsCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
  },
  insightsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginTop: '20px'
  },
  insight: {
    backgroundColor: '#f5f5f5',
    padding: '15px',
    borderRadius: '5px',
    textAlign: 'center'
  },
  insightValue: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#2E7D32',
    margin: '10px 0 0 0'
  }
};

export default Analytics;
