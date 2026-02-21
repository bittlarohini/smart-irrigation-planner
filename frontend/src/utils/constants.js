export const CROPS = [
  { 
    name: "Rice", 
    telugu: "?????????", 
    waterNeed: 8, 
    icon: "????", 
    growthStages: ["Nursery", "Vegetative", "Reproductive", "Ripening"],
    stageMultipliers: [1.2, 1.5, 1.3, 0.8],
    diseaseRisks: ["Blast", "Sheath Rot"],
    optimalTemp: "20-35??C"
  },
  { 
    name: "Wheat", 
    telugu: "???????????????", 
    waterNeed: 5, 
    icon: "????", 
    growthStages: ["Germination", "Tillering", "Stem elongation", "Heading", "Ripening"],
    stageMultipliers: [1.0, 1.2, 1.4, 1.3, 0.7],
    diseaseRisks: ["Rust", "Mildew"],
    optimalTemp: "15-25??C"
  },
  { 
    name: "Corn", 
    telugu: "??????????????????????????????", 
    waterNeed: 6, 
    icon: "????", 
    growthStages: ["Germination", "Vegetative", "Tasseling", "Silking", "Grain fill"],
    stageMultipliers: [0.8, 1.2, 1.5, 1.5, 1.2],
    diseaseRisks: ["Leaf Blight", "Smut"],
    optimalTemp: "20-30??C"
  },
  { 
    name: "Tomato", 
    telugu: "???????????????", 
    waterNeed: 4, 
    icon: "????", 
    growthStages: ["Seedling", "Vegetative", "Flowering", "Fruit set", "Maturation"],
    stageMultipliers: [0.8, 1.0, 1.2, 1.3, 0.9],
    diseaseRisks: ["Blight", "Leaf Spot"],
    optimalTemp: "18-27??C"
  },
  { 
    name: "Cotton", 
    telugu: "???????????????", 
    waterNeed: 5.5, 
    icon: "????", 
    growthStages: ["Germination", "Seedling", "Squaring", "Flowering", "Boll development"],
    stageMultipliers: [0.8, 0.9, 1.1, 1.3, 1.2],
    diseaseRisks: ["Wilt", "Leaf Curl"],
    optimalTemp: "21-32??C"
  }
];

export const SOILS = [
  { name: "Sandy", telugu: "???????????? ?????????", factor: 1.3, retention: 30, color: "#f4e542" },
  { name: "Clay", telugu: "???????????????????????? ?????????", factor: 0.7, retention: 80, color: "#8B4513" },
  { name: "Loamy", telugu: "???????????? ?????????", factor: 1.0, retention: 60, color: "#654321" },
  { name: "Silty", telugu: "?????????????????? ?????????", factor: 0.9, retention: 70, color: "#C19A6B" }
];

export const SEASONS = {
  summer: { name: "Summer", telugu: "???????????????", factor: 1.3, tip: "Increase watering" },
  winter: { name: "Winter", telugu: "?????????????????????", factor: 0.7, tip: "Reduce watering" },
  monsoon: { name: "Monsoon", telugu: "???????????????????????????", factor: 0.4, tip: "Skip on rainy days" },
  spring: { name: "Spring", telugu: "????????????", factor: 1.0, tip: "Regular schedule" }
};

export const FLOW_RATE = 1000; // Liters per hour

export const TELANGANA_SCHEMES = [
  {
    name: "Rythu Bandhu",
    description: "Investment support for farmers",
    amount: "???10,000 per acre per year",
    eligibility: "All farmers with land ownership",
    link: "https://rythubandhu.telangana.gov.in"
  },
  {
    name: "Rythu Bima",
    description: "Life insurance for farmers",
    amount: "???5 lakh coverage",
    eligibility: "Farmers aged 18-59 years",
    link: "https://rythubima.telangana.gov.in"
  },
  {
    name: "24x7 Free Power",
    description: "Free electricity for agriculture",
    eligibility: "All agricultural connections",
    link: "https://power.telangana.gov.in"
  }
];

export const EMERGENCY_CONTACTS = [
  { name: "Farmer Helpline", number: "1800-123-4567" },
  { name: "Meteorological Department", number: "040-23245678" },
  { name: "Agriculture Officer", number: "1800-425-1199" }
];
