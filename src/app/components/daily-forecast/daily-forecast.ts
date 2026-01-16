import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DailyForecast as DailyForecastModel } from '../../models/weather.model';

@Component({
  selector: 'app-daily-forecast',
  imports: [CommonModule],
  templateUrl: './daily-forecast.html',
  styleUrl: './daily-forecast.css',
})
export class DailyForecast {
  @Input() forecasts: DailyForecastModel[] = [];
  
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
