const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String, enum: ['cereal', 'vegetable', 'fruit', 'cash_crop'], required: true },
  waterRequirement: { low: Number, medium: Number, high: Number },
  icon: { type: String, default: '🌱' },
  description: String,
  tips: [String],
  seasonality: {
    planting: [String],
    harvesting: [String]
  }
}, { timestamps: true });

module.exports = mongoose.model('Crop', cropSchema);
