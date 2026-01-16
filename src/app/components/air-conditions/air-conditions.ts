import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherData } from '../../models/weather.model';

@Component({
  selector: 'app-air-conditions',
  imports: [CommonModule],
  templateUrl: './air-conditions.html',
  styleUrl: './air-conditions.css',
})
export class AirConditions {
  @Input() weather!: WeatherData;
}
