const mongoose = require('mongoose');
const Crop = require('./models/Crop');
const Soil = require('./models/Soil');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/irrigation_planner');
    
    // Clear existing data
    await Crop.deleteMany({});
    await Soil.deleteMany({});
    
    // Seed crops
    await Crop.insertMany([
      { name: 'Rice', category: 'cereal', icon: '🌾', waterRequirement: { low: 4, medium: 6, high: 8 }, tips: ['Keep field flooded during vegetative stage'] },
      { name: 'Wheat', category: 'cereal', icon: '🌾', waterRequirement: { low: 3, medium: 4.5, high: 6 }, tips: ['Critical at crown root initiation'] },
      { name: 'Corn', category: 'cereal', icon: '🌽', waterRequirement: { low: 3.5, medium: 5, high: 7 }, tips: ['Critical during tasseling'] },
      { name: 'Tomato', category: 'vegetable', icon: '🍅', waterRequirement: { low: 2.5, medium: 4, high: 5.5 }, tips: ['Consistent moisture prevents blossom end rot'] },
      { name: 'Potato', category: 'vegetable', icon: '🥔', waterRequirement: { low: 3, medium: 4.5, high: 6 }, tips: ['Reduce watering before harvest'] },
      { name: 'Cotton', category: 'cash_crop', icon: '🌿', waterRequirement: { low: 3.5, medium: 5, high: 7 }, tips: ['Stop irrigation when bolls open'] },
      { name: 'Sugarcane', category: 'cash_crop', icon: '🎋', waterRequirement: { low: 5, medium: 7, high: 10 }, tips: ['Critical during grand growth'] },
      { name: 'Vegetables', category: 'vegetable', icon: '🥬', waterRequirement: { low: 2, medium: 3.5, high: 5 }, tips: ['Use drip irrigation for efficiency'] }
    ]);
    
    // Seed soils
    await Soil.insertMany([
      { type: 'Sandy', waterRetention: 30, irrigationMultiplier: 1.3, tips: ['Water more frequently', 'Add organic matter'] },
      { type: 'Clay', waterRetention: 80, irrigationMultiplier: 0.7, tips: ['Avoid overwatering', 'Good for rice'] },
      { type: 'Loamy', waterRetention: 60, irrigationMultiplier: 1.0, tips: ['Ideal for most crops', 'Maintain regular schedule'] },
      { type: 'Silty', waterRetention: 70, irrigationMultiplier: 0.9, tips: ['Good moisture retention', 'Avoid compaction'] },
      { type: 'Peaty', waterRetention: 75, irrigationMultiplier: 0.8, tips: ['Rich in organic matter', 'May need pH adjustment'] },
      { type: 'Chalky', waterRetention: 45, irrigationMultiplier: 1.2, tips: ['Add organic matter', 'Monitor for deficiencies'] }
    ]);
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
