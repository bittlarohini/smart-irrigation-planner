import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Planner = () => {
  const { language } = useAuth();
  const [crops, setCrops] = useState([
    { name: 'Rice', icon: '🌾', waterNeed: 8 },
    { name: 'Wheat', icon: '🌾', waterNeed: 5 },
    { name: 'Corn', icon: '🌽', waterNeed: 6 },
    { name: 'Tomato', icon: '🍅', waterNeed: 4 },
    { name: 'Potato', icon: '🥔', waterNeed: 4.5 },
    { name: 'Cotton', icon: '🌿', waterNeed: 5.5 },
    { name: 'Sugarcane', icon: '🎋', waterNeed: 9 },
    { name: 'Vegetables', icon: '🥬', waterNeed: 3.5 }
  ]);

  const [soils, setSoils] = useState([
    { name: 'Sandy', factor: 1.3 },
    { name: 'Clay', factor: 0.7 },
    { name: 'Loamy', factor: 1.0 },
    { name: 'Silty', factor: 0.9 },
    { name: 'Peaty', factor: 0.8 },
    { name: 'Chalky', factor: 1.2 }
  ]);

  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedSoil, setSelectedSoil] = useState('');
  const [area, setArea] = useState(100);
  const [season, setSeason] = useState('spring');
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculateSchedule = () => {
    if (!selectedCrop || !selectedSoil) {
      toast.error(language === 'telugu' ? 'పంట మరియు నేల ఎంచుకోండి' : 'Please select crop and soil');
      return;
    }

    setLoading(true);

    const crop = crops.find(c => c.name === selectedCrop);
    const soil = soils.find(s => s.name === selectedSoil);
    
    const seasonFactors = {
      summer: 1.3,
      winter: 0.7,
      monsoon: 0.4,
      spring: 1.0
    };

    const waterPerSqm = crop.waterNeed * soil.factor * seasonFactors[season];
    const totalWater = waterPerSqm * area;
    const frequency = Math.round(7 / (2 * soil.factor * seasonFactors[season]));
    const minutes = Math.round(totalWater / 16.67);
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + frequency);

    setSchedule({
      crop: selectedCrop,
      cropIcon: crop.icon,
      soil: selectedSoil,
      area,
      season,
      waterPerSqm: Math.round(waterPerSqm * 10) / 10,
      totalWater: Math.round(totalWater),
      frequency,
      minutes,
      nextIrrigation: nextDate,
      electricityCost: Math.round(minutes / 60 * 3.73 * 5)
    });

    setLoading(false);
  };

  const savePlan = () => {
    if (!schedule) return;

    // Get existing plans
    const plans = JSON.parse(localStorage.getItem('irrigationPlans') || '[]');
    
    // Create new plan with all details
    const newPlan = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...schedule,
      completed: false
    };
    
    // Add to plans array
    plans.push(newPlan);
    
    // Save to localStorage (database)
    localStorage.setItem('irrigationPlans', JSON.stringify(plans));
    
    // Show success message
    toast.success(language === 'telugu' ? 'ప్లాన్ సేవ్ చేయబడింది!' : 'Plan saved successfully!');
    
    // Optional: Clear form or keep results
    console.log('Saved plan:', newPlan);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>
        {language === 'telugu' ? 'నీటి తడి ప్లానర్' : 'Irrigation Planner'}
      </h1>
      
      <div style={styles.grid}>
        {/* LEFT COLUMN - Input Form */}
        <div style={styles.formCard}>
          <h2 style={styles.sectionTitle}>
            {language === 'telugu' ? 'వివరాలు' : 'Farm Details'}
          </h2>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>
              {language === 'telugu' ? 'పంట' : 'Crop'}
            </label>
            <select 
              value={selectedCrop} 
              onChange={(e) => setSelectedCrop(e.target.value)}
              style={styles.select}
            >
              <option value="">
                -- {language === 'telugu' ? 'ఎంచుకోండి' : 'Select'} --
              </option>
              {crops.map(crop => (
                <option key={crop.name} value={crop.name}>
                  {crop.icon} {crop.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              {language === 'telugu' ? 'నేల' : 'Soil Type'}
            </label>
            <select 
              value={selectedSoil} 
              onChange={(e) => setSelectedSoil(e.target.value)}
              style={styles.select}
            >
              <option value="">
                -- {language === 'telugu' ? 'ఎంచుకోండి' : 'Select'} --
              </option>
              {soils.map(soil => (
                <option key={soil.name} value={soil.name}>
                  {soil.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              {language === 'telugu' ? 'విస్తీర్ణం (చ.మీ)' : 'Area (m²)'}
            </label>
            <input
              type="number"
              value={area}
              onChange={(e) => setArea(Number(e.target.value))}
              style={styles.input}
              min="1"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              {language === 'telugu' ? 'సీజన్' : 'Season'}
            </label>
            <select 
              value={season} 
              onChange={(e) => setSeason(e.target.value)}
              style={styles.select}
            >
              <option value="spring">
                {language === 'telugu' ? 'వసంత' : 'Spring'}
              </option>
              <option value="summer">
                {language === 'telugu' ? 'వేసవి' : 'Summer'}
              </option>
              <option value="monsoon">
                {language === 'telugu' ? 'వర్షాకాలం' : 'Monsoon'}
              </option>
              <option value="winter">
                {language === 'telugu' ? 'చలికాలం' : 'Winter'}
              </option>
            </select>
          </div>

          <button 
            onClick={calculateSchedule} 
            disabled={loading}
            style={styles.calculateButton}
          >
            {loading 
              ? (language === 'telugu' ? 'లెక్కిస్తోంది...' : 'Calculating...')
              : (language === 'telugu' ? 'లెక్కించు' : 'Calculate')
            }
          </button>
        </div>

        {/* RIGHT COLUMN - Results with Save Button */}
        <div style={styles.resultCard}>
          {schedule ? (
            <>
              <h2 style={styles.sectionTitle}>
                {language === 'telugu' ? 'మీ ప్లాన్' : 'Your Plan'}
                <span style={styles.cropIcon}>{schedule.cropIcon}</span>
              </h2>
              
              {/* Water Results */}
              <div style={styles.resultGrid}>
                <div style={styles.resultItem}>
                  <span style={styles.resultLabel}>
                    {language === 'telugu' ? 'నీరు' : 'Water'}
                  </span>
                  <span style={styles.resultValue}>{schedule.waterPerSqm} L/m²</span>
                </div>
                
                <div style={styles.resultItem}>
                  <span style={styles.resultLabel}>
                    {language === 'telugu' ? 'మొత్తం' : 'Total'}
                  </span>
                  <span style={styles.resultValue}>{schedule.totalWater} L</span>
                </div>
                
                <div style={styles.resultItem}>
                  <span style={styles.resultLabel}>
                    {language === 'telugu' ? 'పంపు సమయం' : 'Pump Time'}
                  </span>
                  <span style={styles.resultValue}>{schedule.minutes} min</span>
                </div>
                
                <div style={styles.resultItem}>
                  <span style={styles.resultLabel}>
                    {language === 'telugu' ? 'తరచుదనం' : 'Frequency'}
                  </span>
                  <span style={styles.resultValue}>
                    {language === 'telugu' 
                      ? `ప్రతి ${schedule.frequency} రోజులు` 
                      : `Every ${schedule.frequency} days`
                    }
                  </span>
                </div>
                
                <div style={styles.resultItem}>
                  <span style={styles.resultLabel}>
                    {language === 'telugu' ? 'తదుపరి తడి' : 'Next Date'}
                  </span>
                  <span style={styles.resultValue}>
                    {schedule.nextIrrigation.toLocaleDateString()}
                  </span>
                </div>
                
                <div style={styles.resultItem}>
                  <span style={styles.resultLabel}>
                    {language === 'telugu' ? 'విద్యుత్ ఖర్చు' : 'Electricity'}
                  </span>
                  <span style={styles.resultValue}>₹{schedule.electricityCost}</span>
                </div>
              </div>

              {/* Save Button - THIS WAS MISSING */}
              <button 
                onClick={savePlan}
                style={styles.saveButton}
              >
                💾 {language === 'telugu' ? 'ప్లాన్ సేవ్ చేయి' : 'Save Plan to Database'}
              </button>

              {/* Success Message - Shows when saved */}
              <p style={styles.note}>
                {language === 'telugu' 
                  ? 'ప్లాన్ సేవ్ చేయడానికి పై బటన్ నొక్కండి' 
                  : 'Click the Save button to store this plan'}
              </p>
            </>
          ) : (
            <div style={styles.placeholder}>
              <span style={styles.placeholderIcon}>🌱</span>
              <p style={styles.placeholderText}>
                {language === 'telugu' 
                  ? 'పంట మరియు నేల ఎంచుకుని లెక్కించండి' 
                  : 'Select crop and soil to calculate'}
              </p>
            </div>
          )}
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
  title: {
    color: '#2E7D32',
    fontSize: '28px',
    marginBottom: '30px',
    textAlign: 'center'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '30px'
  },
  formCard: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
  },
  resultCard: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
  },
  sectionTitle: {
    color: '#333',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  cropIcon: {
    fontSize: '24px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: '#555',
    fontWeight: '500'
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
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    outline: 'none'
  },
  calculateButton: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '10px',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#45a049'
    }
  },
  resultGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '15px',
    marginBottom: '25px'
  },
  resultItem: {
    backgroundColor: '#f8f9fa',
    padding: '15px',
    borderRadius: '8px',
    textAlign: 'center'
  },
  resultLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px'
  },
  resultValue: {
    display: 'block',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  saveButton: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '10px',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#1976D2'
    }
  },
  note: {
    textAlign: 'center',
    color: '#999',
    fontSize: '12px',
    marginTop: '10px'
  },
  placeholder: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#999'
  },
  placeholderIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '10px'
  },
  placeholderText: {
    fontSize: '16px'
  }
};

export default Planner;