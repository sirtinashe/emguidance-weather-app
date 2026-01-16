import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HourlyForecast as HourlyForecastModel } from '../../models/weather.model';

@Component({
  selector: 'app-hourly-forecast',
  imports: [CommonModule],
  templateUrl: './hourly-forecast.html',
  styleUrl: './hourly-forecast.css',
})
export class HourlyForecast {
  @Input() forecasts: HourlyForecastModel[] = [];
  
  getWeatherIcon(code: number): string {
    if (code === 0) return '☀️';
    if (code >= 1 && code <= 3) return '⛅';
    if (code === 45 || code === 48) return '🌫️';
    if (code >= 51 && code <= 67) return '🌧️';
    if (code >= 71 && code <= 77) return '❄️';
    if (code >= 80 && code <= 86) return '🌦️';
    if (code >= 95) return '⛈️';
    return '☁️';
  }
}
