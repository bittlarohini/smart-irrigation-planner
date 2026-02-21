import React, { useState, useEffect } from 'react';

const History = () => {
  const [plans, setPlans] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const saved = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    console.log('Loaded plans:', saved); // Debug: Check what's in storage
    setPlans(saved);
  };

  const clearHistory = () => {
    if (window.confirm('Clear all history?')) {
      localStorage.removeItem('irrigationPlans');
      setPlans([]);
    }
  };

  const exportAsCSV = () => {
    // Fix headers - remove the ???? symbols
    const headers = ['Date', 'Crop', 'Soil', 'Area (m²)', 'Water (L/m²)', 'Total Water (L)', 'Frequency (days)', 'Pump Time (min)'];
    
    // Map data correctly - handle different possible field names
    const csvData = plans.map(p => {
      // Handle different possible field names from different versions
      const waterPerSqm = p.waterPerSqm || p.waterAmount || 0;
      const totalWater = p.totalWater || (waterPerSqm * (p.area || 0)) || 0;
      
      return [
        new Date(p.date || p.createdAt || Date.now()).toLocaleDateString(),
        p.crop || p.cropType || 'Unknown',
        p.soil || p.soilType || 'Unknown',
        p.area || 0,
        waterPerSqm,
        Math.round(totalWater),
        p.frequency || 0,
        p.minutes || p.pumpMinutes || Math.round(totalWater / 16.67) || 0
      ];
    });
    
    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `irrigation-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // Filter plans based on selected time period
  const filteredPlans = plans.filter(p => {
    const planDate = new Date(p.date || p.createdAt || Date.now());
    const now = new Date();
    
    if (filter === 'week') {
      const weekAgo = new Date(now.setDate(now.getDate() - 7));
      return planDate >= weekAgo;
    }
    if (filter === 'month') {
      const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
      return planDate >= monthAgo;
    }
    return true;
  });

  // Calculate totals from filtered plans
  const totalWater = filteredPlans.reduce((sum, p) => {
    const waterPerSqm = p.waterPerSqm || p.waterAmount || 0;
    const area = p.area || 0;
    return sum + (waterPerSqm * area);
  }, 0);
  
  const avgWater = filteredPlans.length > 0 ? totalWater / filteredPlans.length : 0;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Irrigation History</h1>

      {/* Stats Summary */}
      <div style={styles.statsBar}>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Total Records</span>
          <span style={styles.statValue}>{filteredPlans.length}</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Total Water</span>
          <span style={styles.statValue}>{Math.round(totalWater)} L</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Average</span>
          <span style={styles.statValue}>{Math.round(avgWater)} L</span>
        </div>
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <div style={styles.filters}>
          <button 
            style={{...styles.filterBtn, ...(filter === 'all' ? styles.activeFilter : {})}}
            onClick={() => setFilter('all')}
          >
            All Time
          </button>
          <button 
            style={{...styles.filterBtn, ...(filter === 'month' ? styles.activeFilter : {})}}
            onClick={() => setFilter('month')}
          >
            Last 30 Days
          </button>
          <button 
            style={{...styles.filterBtn, ...(filter === 'week' ? styles.activeFilter : {})}}
            onClick={() => setFilter('week')}
          >
            Last 7 Days
          </button>
        </div>
        <div style={styles.actions}>
          <button style={styles.exportBtn} onClick={exportAsCSV}>
            📥 Export CSV
          </button>
          <button style={styles.clearBtn} onClick={clearHistory}>
            🗑️ Clear History
          </button>
        </div>
      </div>

      {/* Plans Table */}
      {filteredPlans.length > 0 ? (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Crop</th>
                <th>Soil</th>
                <th>Area (m²)</th>
                <th>Water (L/m²)</th>
                <th>Total (L)</th>
                <th>Frequency</th>
                <th>Pump Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlans.map((plan, index) => {
                // Safely access all fields with fallbacks
                const waterPerSqm = plan.waterPerSqm || plan.waterAmount || 0;
                const totalWater = plan.totalWater || (waterPerSqm * (plan.area || 0)) || 0;
                const pumpTime = plan.minutes || plan.pumpMinutes || Math.round(totalWater / 16.67) || 0;
                
                return (
                  <tr key={plan.id || index} style={index % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                    <td>{new Date(plan.date || plan.createdAt || Date.now()).toLocaleDateString()}</td>
                    <td><strong>{plan.crop || plan.cropType || 'Unknown'}</strong></td>
                    <td>{plan.soil || plan.soilType || 'Unknown'}</td>
                    <td>{plan.area || 0}</td>
                    <td>{waterPerSqm}</td>
                    <td>{Math.round(totalWater)}</td>
                    <td>Every {plan.frequency || 0} days</td>
                    <td>{pumpTime} min</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {/* Summary Footer */}
          <div style={styles.footer}>
            <p>Showing {filteredPlans.length} of {plans.length} total records</p>
          </div>
        </div>
      ) : (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>📭</span>
          <h3>No irrigation history found</h3>
          <p>Go to Planner to create your first irrigation plan!</p>
          <button 
            style={styles.goToPlannerBtn}
            onClick={() => window.location.href = '/planner'}
          >
            ➕ Create New Plan
          </button>
        </div>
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
    marginBottom: '25px'
  },
  statsBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '15px',
    marginBottom: '25px'
  },
  stat: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  statLabel: {
    display: 'block',
    fontSize: '14px',
    color: '#666',
    marginBottom: '5px'
  },
  statValue: {
    display: 'block',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  controls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '15px'
  },
  filters: {
    display: 'flex',
    gap: '10px'
  },
  filterBtn: {
    padding: '8px 16px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    background: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.3s'
  },
  activeFilter: {
    background: '#4CAF50',
    color: 'white',
    borderColor: '#4CAF50'
  },
  actions: {
    display: 'flex',
    gap: '10px'
  },
  exportBtn: {
    padding: '8px 16px',
    background: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '14px'
  },
  clearBtn: {
    padding: '8px 16px',
    background: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '14px'
  },
  tableContainer: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px'
  },
  rowEven: {
    backgroundColor: '#ffffff'
  },
  rowOdd: {
    backgroundColor: '#f8f9fa'
  },
  footer: {
    marginTop: '20px',
    textAlign: 'right',
    color: '#666',
    fontSize: '12px',
    borderTop: '1px solid #eee',
    paddingTop: '15px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
  },
  emptyIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '15px'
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
  }
};

export default History;