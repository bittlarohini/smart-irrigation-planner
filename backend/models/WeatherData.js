const mongoose = require('mongoose');

const weatherDataSchema = new mongoose.Schema({
  location: String,
  date: Date,
  temperature: Number,
  humidity: Number,
  rainfall: Number,
  windSpeed: Number,
  condition: String,
  forecast: [{
    date: Date,
    temperature: Number,
    condition: String,
    rainfall: Number
  }]
}, { timestamps: true });

module.exports = mongoose.model('WeatherData', weatherDataSchema);
