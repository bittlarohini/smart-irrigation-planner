const mongoose = require('mongoose');

const irrigationHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now },
  cropType: String,
  soilType: String,
  area: Number,
  waterAmount: Number,
  duration: Number,
  weather: {
    temperature: Number,
    humidity: Number,
    condition: String
  },
  notes: String,
  completed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('IrrigationHistory', irrigationHistorySchema);
