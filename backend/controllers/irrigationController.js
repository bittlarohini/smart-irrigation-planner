const IrrigationRule = require('../models/IrrigationRule');
const IrrigationHistory = require('../models/IrrigationHistory');
const Crop = require('../models/Crop');
const Soil = require('../models/Soil');

exports.getIrrigationSchedule = async (req, res) => {
  try {
    const { cropType, soilType, area, season, weatherCondition } = req.query;
    
    // Find matching rule
    const rule = await IrrigationRule.findOne({ 
      cropType: cropType,
      soilType: soilType 
    });
    
    if (!rule) {
      return res.status(404).json({ message: 'No irrigation rule found for this combination' });
    }
    
    // Get base values
    let frequency = rule.baseFrequency;
    let waterAmount = rule.baseWaterAmount;
    let tips = [];
    
    // Apply season adjustment
    if (season && rule.seasonAdjustments[season]) {
      const adj = rule.seasonAdjustments[season];
      frequency.days = Math.round(frequency.days * adj.multiplier);
      waterAmount.perSquareMeter = Math.round(waterAmount.perSquareMeter * adj.multiplier);
      tips.push(adj.tip);
    }
    
    // Apply weather adjustment
    if (weatherCondition && rule.weatherAdjustments[weatherCondition]) {
      const adj = rule.weatherAdjustments[weatherCondition];
      waterAmount.perSquareMeter = Math.round(waterAmount.perSquareMeter * adj.multiplier);
      tips.push(adj.tip);
    }
    
    // Calculate total water needed
    const totalWater = waterAmount.perSquareMeter * (area || 100);
    
    // Get crop and soil info
    const crop = await Crop.findOne({ name: cropType });
    const soil = await Soil.findOne({ type: soilType });
    
    // Add crop and soil specific tips
    if (crop && crop.tips) {
      tips = [...tips, ...crop.tips];
    }
    if (soil && soil.tips) {
      tips = [...tips, ...soil.tips];
    }
    
    res.json({
      success: true,
      schedule: {
        frequency: {
          days: frequency.days,
          timesPerWeek: frequency.timesPerWeek
        },
        waterAmount: {
          perSquareMeter: waterAmount.perSquareMeter,
          perPlant: waterAmount.perPlant,
          total: totalWater
        },
        optimalTiming: rule.optimalTiming,
        nextIrrigation: new Date(Date.now() + frequency.days * 24 * 60 * 60 * 1000),
        tips: [...new Set(tips)] // Remove duplicates
      }
    });
  } catch (error) {
    console.error('Error getting irrigation schedule:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.saveIrrigationRecord = async (req, res) => {
  try {
    const historyData = {
      ...req.body,
      userId: req.userId,
      date: new Date()
    };
    
    const history = new IrrigationHistory(historyData);
    await history.save();
    
    res.status(201).json({
      success: true,
      message: 'Irrigation record saved successfully',
      data: history
    });
  } catch (error) {
    console.error('Error saving irrigation record:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getIrrigationHistory = async (req, res) => {
  try {
    const { startDate, endDate, cropType } = req.query;
    const query = { userId: req.userId };
    
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    if (cropType) {
      query.cropType = cropType;
    }
    
    const history = await IrrigationHistory.find(query)
      .sort({ date: -1 })
      .limit(100);
    
    // Calculate statistics
    const totalWater = history.reduce((sum, record) => sum + record.waterAmount, 0);
    const avgWater = history.length > 0 ? totalWater / history.length : 0;
    
    res.json({
      success: true,
      data: history,
      stats: {
        totalRecords: history.length,
        totalWater: Math.round(totalWater),
        averageWater: Math.round(avgWater),
        lastIrrigation: history[0] || null
      }
    });
  } catch (error) {
    console.error('Error getting irrigation history:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getWaterUsageChart = async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    const userId = req.userId;
    
    let groupBy;
    let dateFormat;
    
    switch(period) {
      case 'week':
        groupBy = { $dayOfWeek: '$date' };
        dateFormat = '%A';
        break;
      case 'month':
        groupBy = { $dayOfMonth: '$date' };
        dateFormat = '%d';
        break;
      case 'year':
        groupBy = { $month: '$date' };
        dateFormat = '%B';
        break;
    }
    
    const usage = await IrrigationHistory.aggregate([
      { $match: { userId: mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: groupBy,
          totalWater: { $sum: '$waterAmount' },
          count: { $sum: 1 },
          avgWater: { $avg: '$waterAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      success: true,
      data: usage,
      period
    });
  } catch (error) {
    console.error('Error getting water usage chart:', error);
    res.status(500).json({ message: 'Server error' });
  }
};