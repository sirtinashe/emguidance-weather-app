import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, forkJoin } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { WeatherData, HourlyForecast, DailyForecast } from '../models/weather.model';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

  constructor(private http: HttpClient) {}

  getAllWeatherData(lat: number, lon: number, locationName: string): Observable<{
    current: WeatherData;
    hourly: HourlyForecast[];
    daily: DailyForecast[];
  }> {
    const params = {
      latitude: lat.toString(),
      longitude: lon.toString(),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
      hourly: 'temperature_2m,weather_code',
      daily: 'temperature_2m_max,temperature_2m_min,weather_code,uv_index_max',
      timezone: 'auto',
      forecast_days: '7'
    };

    return this.http.get<any>(this.WEATHER_API_URL, { params }).pipe(
      map(response => {
        const current = this.parseCurrentWeather(response, locationName);
        const hourly = this.parseHourlyForecast(response);
        const daily = this.parseDailyForecast(response);
        
        return { current, hourly, daily };
      }),
      catchError(this.handleError)
    );
  }

  private parseCurrentWeather(response: any, locationName: string): WeatherData {
    const current = response.current;
    const units = response.current_units;

    return {
      locationName,
      temperature: Math.round(current.temperature_2m),
      temperatureUnit: units.temperature_2m,
      weatherDescription: this.mapWeatherCode(current.weather_code),
      weatherCode: current.weather_code,
      windSpeed: Math.round(current.wind_speed_10m),
      windSpeedUnit: units.wind_speed_10m,
      lastUpdated: new Date(current.time).toLocaleString(),
      humidity: current.relative_humidity_2m,
      feelsLike: Math.round(current.apparent_temperature),
      uvIndex: response.daily?.uv_index_max?.[0],
      chanceOfRain: 0 // Open-Meteo doesn't provide this in current, would need hourly precipitation
    };
  }

  private parseHourlyForecast(response: any): HourlyForecast[] {
    const hourly = response.hourly;
    const forecasts: HourlyForecast[] = [];
    
    // Get next 8 hours
    const currentHour = new Date().getHours();
    for (let i = 0; i < Math.min(8, hourly.time.length); i++) {
      const time = new Date(hourly.time[i]);
      forecasts.push({
        time: time.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
        temperature: Math.round(hourly.temperature_2m[i]),
        weatherCode: hourly.weather_code[i],
        weatherDescription: this.mapWeatherCode(hourly.weather_code[i])
      });
    }
    
    return forecasts;
  }

  private parseDailyForecast(response: any): DailyForecast[] {
    const daily = response.daily;
    const forecasts: DailyForecast[] = [];
    
    for (let i = 0; i < daily.time.length; i++) {
      const date = new Date(daily.time[i]);
      const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
      
      forecasts.push({
        date: daily.time[i],
        day: dayName,
        weatherCode: daily.weather_code[i],
        weatherDescription: this.mapWeatherCode(daily.weather_code[i]),
        maxTemp: Math.round(daily.temperature_2m_max[i]),
        minTemp: Math.round(daily.temperature_2m_min[i])
      });
    }
    
    return forecasts;
  }

  mapWeatherCode(code: number): string {
    const weatherCodes: { [key: number]: string } = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      56: 'Light freezing drizzle',
      57: 'Dense freezing drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      66: 'Light freezing rain',
      67: 'Heavy freezing rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      77: 'Snow grains',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail'
    };

    return weatherCodes[code] || 'Unknown';
  }

  getWeatherIconClass(code: number): string {
    if (code === 0) return 'icon-sun';
    if (code >= 1 && code <= 3) return 'icon-cloud';
    if (code === 45 || code === 48) return 'icon-cloud';
    if (code >= 51 && code <= 67) return 'icon-rain';
    if (code >= 71 && code <= 77) return 'icon-snow';
    if (code >= 80 && code <= 86) return 'icon-rain';
    if (code >= 95) return 'icon-storm';
    return 'icon-cloud';
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred while fetching weather data.';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else if (error.status === 0) {
      errorMessage = 'Unable to connect. Please check your internet connection.';
    } else {
      errorMessage = error.message || errorMessage;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
