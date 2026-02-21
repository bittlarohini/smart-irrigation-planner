const mongoose = require('mongoose');

const soilSchema = new mongoose.Schema({
  type: { type: String, required: true, unique: true },
  waterRetention: { type: Number, min: 0, max: 100 },
  drainage: String,
  irrigationMultiplier: Number,
  suitableCrops: [String],
  tips: [String]
}, { timestamps: true });

module.exports = mongoose.model('Soil', soilSchema);
