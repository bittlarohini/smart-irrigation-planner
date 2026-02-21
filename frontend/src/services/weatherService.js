// weatherService.js - No external dependencies
export const getWeatherData = async (city = 'Hyderabad') => {
  // Return mock data
  return {
    temperature: 32,
    humidity: 65,
    condition: 'Sunny',
    description: 'clear sky',
    windSpeed: 8,
    rainfall: 0,
    icon: '01d'
  };
};

export const getForecast = async (city = 'Hyderabad') => {
  // Return mock forecast
  return [
    { date: new Date(), temperature: 32, condition: 'Sunny', rainfall: 0 },
    { date: new Date(Date.now() + 86400000), temperature: 31, condition: 'Clouds', rainfall: 0 },
    { date: new Date(Date.now() + 172800000), temperature: 30, condition: 'Rain', rainfall: 5 },
    { date: new Date(Date.now() + 259200000), temperature: 29, condition: 'Rain', rainfall: 10 },
    { date: new Date(Date.now() + 345600000), temperature: 31, condition: 'Sunny', rainfall: 0 }
  ];
};
