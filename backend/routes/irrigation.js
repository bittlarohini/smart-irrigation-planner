const express = require('express');
const router = express.Router();
const IrrigationHistory = require('../models/IrrigationHistory');
const Crop = require('../models/Crop');
const Soil = require('../models/Soil');

// Calculate irrigation schedule
router.get('/schedule', async (req, res) => {
  try {
    const { cropType, soilType, season = 'spring', area = 100 } = req.query;
    
    const crop = await Crop.findOne({ name: cropType });
    const soil = await Soil.findOne({ type: soilType });
    
    if (!crop || !soil) {
      return res.status(404).json({ success: false, message: 'Crop or soil not found' });
    }
    
    const seasonFactors = { summer: 1.3, winter: 0.7, monsoon: 0.4, spring: 1.0 };
    const soilFactors = { Sandy: 1.3, Clay: 0.7, Loamy: 1.0, Silty: 0.9, Peaty: 0.8, Chalky: 1.2 };
    
    const baseWater = crop.waterRequirement?.medium || 5;
    const waterAmount = baseWater * (soilFactors[soilType] || 1.0) * (seasonFactors[season] || 1.0);
    const frequency = Math.round(7 / (2 * (soilFactors[soilType] || 1.0) * (seasonFactors[season] || 1.0)));
    
    const tips = [
      "Water in early morning or late evening",
      soil.tips?.[0] || getDefaultSoilTip(soilType),
      getSeasonTip(season),
      crop.tips?.[0] || "Maintain regular schedule"
    ].filter(Boolean);
    
    res.json({
      success: true,
      schedule: {
        waterAmount: Math.round(waterAmount * 10) / 10,
        frequency,
        totalWater: Math.round(waterAmount * area),
        nextIrrigation: new Date(Date.now() + frequency * 24 * 60 * 60 * 1000),
        tips
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Save irrigation record
router.post('/record', async (req, res) => {
  try {
    const record = new IrrigationHistory(req.body);
    await record.save();
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get irrigation history
router.get('/history', async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;
    const query = {};
    if (userId) query.userId = userId;
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    
    const history = await IrrigationHistory.find(query).sort({ date: -1 });
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get water usage chart data
router.get('/chart', async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    const history = await IrrigationHistory.find().sort({ date: -1 }).limit(30);
    
    const chartData = {
      labels: history.map(h => new Date(h.date).toLocaleDateString()),
      datasets: [{
        label: 'Water Usage (Liters)',
        data: history.map(h => h.waterAmount || 0),
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)'
      }]
    };
    
    res.json({ success: true, data: chartData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

function getDefaultSoilTip(soilType) {
  const tips = {
    Sandy: 'Sandy soil drains quickly - water more frequently',
    Clay: 'Clay soil retains water - avoid overwatering',
    Loamy: 'Loamy soil is ideal for most crops',
    Silty: 'Silty soil holds moisture well',
    Peaty: 'Peaty soil is rich in organic matter',
    Chalky: 'Chalky soil may need additional nutrients'
  };
  return tips[soilType] || 'Monitor soil moisture regularly';
}

function getSeasonTip(season) {
  const tips = {
    summer: 'Increase watering during heat waves',
    winter: 'Reduce watering, soil retains moisture',
    monsoon: 'Skip irrigation on rainy days',
    spring: 'Regular watering schedule'
  };
  return tips[season] || '';
}

module.exports = router;
