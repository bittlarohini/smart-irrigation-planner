// Core irrigation logic based on crop and soil types
export const calculateIrrigation = (cropType, soilType, season, weather) => {
  // Base irrigation requirements (liters per sq meter per day)
  const baseRequirements = {
    Rice: { water: 8, frequency: 2 }, // twice a week
    Wheat: { water: 5, frequency: 1 }, // once a week
    Corn: { water: 6, frequency: 1.5 }, // 1-2 times a week
    Tomato: { water: 4, frequency: 3 }, // 3 times a week
    Potato: { water: 4.5, frequency: 2 },
    Cotton: { water: 5.5, frequency: 1.5 },
    Sugarcane: { water: 9, frequency: 3 },
    Vegetables: { water: 3.5, frequency: 4 }
  };

  // Soil adjustment factors
  const soilFactors = {
    Sandy: 1.3, // Needs more frequent irrigation
    Clay: 0.7, // Retains water longer
    Loamy: 1.0, // Ideal
    Silty: 0.9,
    Peaty: 0.8,
    Chalky: 1.2
  };

  // Season adjustment factors
  const seasonFactors = {
    summer: 1.3,
    winter: 0.7,
    monsoon: 0.4,
    spring: 1.0
  };

  // Weather tips
  const weatherTips = {
    rainy: "🌧️ Heavy rain expected - Skip irrigation",
    cloudy: "☁️ Cloudy day - Slight reduction in water",
    sunny: "☀️ Sunny day - Regular watering",
    windy: "💨 Windy - Increase water by 10%",
    humid: "💧 High humidity - Reduce watering"
  };

  const base = baseRequirements[cropType];
  if (!base) return null;

  const soilFactor = soilFactors[soilType] || 1.0;
  const seasonFactor = seasonFactors[season] || 1.0;
  
  // Calculate adjusted water amount
  const adjustedWater = base.water * soilFactor * seasonFactor;
  
  // Calculate frequency (days between irrigation)
  const frequencyDays = Math.round(7 / (base.frequency * soilFactor * seasonFactor));
  
  // Generate tips
  const tips = [
    `Water in the ${getOptimalTiming()}`,
    getSoilTip(soilType),
    getSeasonTip(season),
    weather ? weatherTips[weather] : null,
    getCropSpecificTip(cropType, season)
  ].filter(tip => tip);

  return {
    waterAmount: Math.round(adjustedWater * 10) / 10, // liters per sq meter
    frequency: frequencyDays, // days between irrigation
    timesPerWeek: Math.round(base.frequency * soilFactor * seasonFactor * 10) / 10,
    nextIrrigation: new Date(Date.now() + frequencyDays * 24 * 60 * 60 * 1000),
    tips
  };
};

const getOptimalTiming = () => {
  const hour = new Date().getHours();
  if (hour < 10) return "early morning (before 10 AM)";
  if (hour > 16) return "late evening (after 4 PM)";
  return "early morning or late evening to reduce evaporation";
};

const getSoilTip = (soilType) => {
  const tips = {
    Sandy: "Sandy soil drains quickly - Water more frequently but less amount each time",
    Clay: "Clay soil retains water - Avoid overwatering to prevent waterlogging",
    Loamy: "Loamy soil is ideal - Follow regular schedule",
    Silty: "Silty soil holds moisture well - Monitor before watering",
    Peaty: "Peaty soil is rich in organic matter - Good water retention",
    Chalky: "Chalky soil drains rapidly - Add organic matter to improve retention"
  };
  return tips[soilType];
};

const getSeasonTip = (season) => {
  const tips = {
    summer: "☀️ Summer: Increase watering frequency, use mulch to retain moisture",
    winter: "❄️ Winter: Reduce watering, soil stays moist longer",
    monsoon: "🌧️ Monsoon: Skip irrigation on rainy days, ensure proper drainage",
    spring: "🌸 Spring: Regular watering, good time for most crops"
  };
  return tips[season];
};

const getCropSpecificTip = (cropType, season) => {
  const tips = {
    Rice: "🌾 Keep field flooded during vegetative stage",
    Wheat: "🌾 Critical irrigation at crown root initiation and flowering",
    Corn: "🌽 Most critical period is during tasseling and silking",
    Tomato: "🍅 Consistent moisture prevents blossom end rot",
    Potato: "🥔 Reduce watering 2 weeks before harvest",
    Cotton: "🌿 Stop irrigation when bolls start opening",
    Sugarcane: "🎋 Critical period is during tillering and grand growth",
    Vegetables: "🥬 Use drip irrigation for efficiency"
  };
  return tips[cropType];
};

// Water requirement for specific area
export const calculateTotalWater = (perSqMeter, areaInSqMeters) => {
  return perSqMeter * areaInSqMeters;
};

// Estimate irrigation duration based on flow rate
export const calculateDuration = (totalWater, flowRateLitersPerHour) => {
  return (totalWater / flowRateLitersPerHour) * 60; // returns minutes
};