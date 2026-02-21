import React, { useState, useEffect } from 'react';

const History = () => {
  const [plans, setPlans] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const saved = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    setPlans(saved);
  };

  const clearHistory = () => {
    if (window.confirm('Clear all history?')) {
      localStorage.removeItem('irrigationPlans');
      setPlans([]);
    }
  };

  const exportAsCSV = () => {
    const headers = ['Date', 'Crop', 'Soil', 'Area (m??)', 'Water (L/m??)', 'Total Water (L)', 'Frequency (days)'];
    const csvData = plans.map(p => [
      new Date(p.date).toLocaleDateString(),
      p.crop,
      p.soil,
      p.area,
      p.waterAmount,
      p.waterAmount * p.area,
      p.frequency
    ]);
    
    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `irrigation-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const filteredPlans = plans.filter(p => {
    if (filter === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(p.date) >= weekAgo;
    }
    if (filter === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return new Date(p.date) >= monthAgo;
    }
    return true;
  });

  const totalWater = filteredPlans.reduce((sum, p) => sum + (p.waterAmount * p.area || 0), 0);
  const avgWater = filteredPlans.length > 0 ? totalWater / filteredPlans.length : 0;

  return (
    <div style={styles.container}>
      <h1>Irrigation History</h1>

      <div style={styles.statsBar}>
        <div style={styles.stat}>
          <span>Total Records: <strong>{filteredPlans.length}</strong></span>
        </div>
        <div style={styles.stat}>
          <span>Total Water: <strong>{Math.round(totalWater)} L</strong></span>
        </div>
        <div style={styles.stat}>
          <span>Average: <strong>{Math.round(avgWater)} L</strong></span>
        </div>
      </div>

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
            ???? Export CSV
          </button>
          <button style={styles.clearBtn} onClick={clearHistory}>
            ??????? Clear History
          </button>
        </div>
      </div>

      {filteredPlans.length > 0 ? (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Crop</th>
                <th>Soil</th>
                <th>Area (m??)</th>
                <th>Water (L/m??)</th>
                <th>Total (L)</th>
                <th>Frequency</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlans.map((plan, index) => (
                <tr key={index}>
                  <td>{new Date(plan.date).toLocaleDateString()}</td>
                  <td>{plan.crop}</td>
                  <td>{plan.soil}</td>
                  <td>{plan.area}</td>
                  <td>{plan.waterAmount}</td>
                  <td>{Math.round(plan.waterAmount * plan.area)}</td>
                  <td>Every {plan.frequency} days</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={styles.emptyState}>
          <p>No irrigation history found</p>
          <p>Go to Planner to create your first irrigation plan!</p>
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
  statsBar: {
    display: 'flex',
    gap: '20px',
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  stat: {
    flex: 1,
    textAlign: 'center',
    fontSize: '1.1rem'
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
    cursor: 'pointer'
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
    cursor: 'pointer'
  },
  clearBtn: {
    padding: '8px 16px',
    background: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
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
    borderCollapse: 'collapse'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    color: '#999'
  }
};

export default History;
