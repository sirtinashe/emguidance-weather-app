export interface WeatherData {
  locationName: string;
  temperature: number;
  temperatureUnit: string;
  weatherDescription: string;
  weatherCode: number;
  windSpeed: number;
  windSpeedUnit: string;
  lastUpdated: string;
  humidity?: number;
  feelsLike: number;
  uvIndex?: number;
  chanceOfRain?: number;
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  weatherCode: number;
  weatherDescription: string;
}

export interface DailyForecast {
  date: string;
  day: string;
  weatherCode: number;
  weatherDescription: string;
  maxTemp: number;
  minTemp: number;
}
