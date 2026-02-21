const mongoose = require('mongoose');

const irrigationRuleSchema = new mongoose.Schema({
  cropType: String,
  soilType: String,
  baseFrequency: { days: Number, timesPerWeek: Number },
  baseWaterAmount: { perSquareMeter: Number, perPlant: Number },
  seasonAdjustments: {
    summer: { multiplier: Number, tip: String },
    winter: { multiplier: Number, tip: String },
    monsoon: { multiplier: Number, tip: String },
    spring: { multiplier: Number, tip: String }
  },
  weatherAdjustments: {
    rainy: { multiplier: Number, tip: String },
    cloudy: { multiplier: Number, tip: String },
    sunny: { multiplier: Number, tip: String }
  }
}, { timestamps: true });

module.exports = mongoose.model('IrrigationRule', irrigationRuleSchema);
