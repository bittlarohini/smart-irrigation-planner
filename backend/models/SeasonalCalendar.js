const mongoose = require('mongoose');

const seasonalCalendarSchema = new mongoose.Schema({
  season: { type: String, enum: ['summer', 'winter', 'monsoon', 'spring'] },
  startMonth: Number,
  endMonth: Number,
  typicalWeather: {
    avgTemperature: Number,
    avgRainfall: Number,
    humidity: Number
  },
  cropRecommendations: [{
    crop: String,
    suitability: Number,
    plantingTime: String,
    tips: String
  }],
  generalTips: [String]
}, { timestamps: true });

module.exports = mongoose.model('SeasonalCalendar', seasonalCalendarSchema);
