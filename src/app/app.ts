import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil, finalize, timeout } from 'rxjs/operators';
import { WeatherSearch } from './components/weather-search/weather-search';
import { WeatherDisplay } from './components/weather-display/weather-display';
import { HourlyForecast } from './components/hourly-forecast/hourly-forecast';
import { DailyForecast } from './components/daily-forecast/daily-forecast';
import { AirConditions } from './components/air-conditions/air-conditions';
import { GeocodingService } from './services/geocoding.service';
import { WeatherService } from './services/weather.service';
import { WeatherData, HourlyForecast as HourlyForecastModel, DailyForecast as DailyForecastModel } from './models/weather.model';
import { GeoLocation } from './models/location.model';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    WeatherSearch,
    WeatherDisplay,
    HourlyForecast,
    DailyForecast,
    AirConditions
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  @ViewChild(WeatherSearch) weatherSearchComponent!: WeatherSearch;
  
  currentWeather: WeatherData | null = null;
  hourlyForecast: HourlyForecastModel[] = [];
  dailyForecast: DailyForecastModel[] = [];
  isLoading: boolean = true;
  errorMessage: string = '';
  activeCity: string = 'Current';
  currentLocationName: string = 'Current';
  private requestId: number = 0;
  
  private cancelSearch$ = new Subject<void>();

  constructor(
    private geocodingService: GeocodingService,
    private weatherService: WeatherService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Try to get user's current location
    this.getCurrentLocation();
  }

  onCityClick(city: string): void {
    if (city === 'Current') {
      this.getCurrentLocation();
    } else if (this.weatherSearchComponent) {
      this.weatherSearchComponent.setQueryAndSearch(city);
    }
  }

  getCurrentLocation(): void {
    const currentRequestId = ++this.requestId;
    console.log('[LOCATION] getCurrentLocation called, RequestID:', currentRequestId);
    
    if (navigator.geolocation) {
      this.isLoading = true;
      this.errorMessage = '';
      this.activeCity = 'Current';
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('[SUCCESS] Got geolocation for RequestID:', currentRequestId);
          const location: GeoLocation = {
            name: 'Current Location',
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            country: ''
          };
          
          // Reverse geocode to get the actual location name
          this.geocodingService.reverseGeocode(position.coords.latitude, position.coords.longitude)
            .pipe(takeUntil(this.cancelSearch$))
            .subscribe({
              next: (locations: GeoLocation[]) => {
                console.log('[REVERSE_GEO] Reverse geocoding complete for RequestID:', currentRequestId);
                if (locations.length > 0) {
                  this.currentLocationName = locations[0].name;
                  location.name = locations[0].name;
                  location.country = locations[0].country;
                }
                this.fetchWeatherData(location, currentRequestId);
              },
              error: () => {
                console.log('[WARNING] Reverse geocoding failed for RequestID:', currentRequestId, ', using coordinates');
                // If reverse geocoding fails, still fetch weather with coordinates
                this.fetchWeatherData(location, currentRequestId);
              }
            });
        },
        (error) => {
          console.log('[ERROR] Geolocation error for RequestID:', currentRequestId, ':', error.message);
          this.isLoading = false;
          this.errorMessage = 'Unable to get your location. Please search manually.';
          // Fallback to Harare if location access is denied
          this.activeCity = 'Harare';
          this.onSearch('Harare');
        }
      );
    } else {
      console.log('[ERROR] Geolocation not supported, falling back to Harare');
      // Geolocation not supported, fallback to Harare
      this.activeCity = 'Harare';
      this.onSearch('Harare');
    }
  }

  onStopSearch(): void {
    console.log('[STOP] onStopSearch called');
    this.cancelSearch$.next();
    console.log('[CANCEL] Cancelled ongoing requests');
    this.isLoading = false;
    console.log('[LOADING] Manually set isLoading to false');
    this.cdr.detectChanges();
    console.log('[CHANGE_DETECTION] Forced change detection in onStopSearch');
  }

  private parseLatLong(query: string): { lat: number; lon: number } | null {
    // Remove spaces and try to match lat,long format
    const cleaned = query.trim().replace(/\s+/g, '');
    const latLongPattern = /^(-?\d+\.?\d*),(-?\d+\.?\d*)$/;
    const match = cleaned.match(latLongPattern);
    
    if (match) {
      const lat = parseFloat(match[1]);
      const lon = parseFloat(match[2]);
      
      // Validate ranges: latitude [-90, 90], longitude [-180, 180]
      if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        return { lat, lon };
      }
    }
    
    return null;
  }

  onSearch(query: string): void {
    const currentRequestId = ++this.requestId;
    console.log('[SEARCH] onSearch called with query:', query, 'RequestID:', currentRequestId);
    
    // Cancel any ongoing search
    this.cancelSearch$.next();
    console.log('[CANCEL] Cancelled previous search, starting RequestID:', currentRequestId);
    
    this.isLoading = true;
    console.log('[LOADING] Set isLoading to true for RequestID:', currentRequestId);
    this.errorMessage = '';
    this.activeCity = query; // Update immediately for button highlighting

    // Check if the query is lat/long coordinates
    const coordinates = this.parseLatLong(query);
    if (coordinates) {
      console.log('[COORDINATES] Detected lat/long input:', coordinates.lat, coordinates.lon);
      
      // Directly fetch weather data using coordinates, skip geocoding
      const location: GeoLocation = {
        name: `${coordinates.lat.toFixed(4)}, ${coordinates.lon.toFixed(4)}`,
        latitude: coordinates.lat,
        longitude: coordinates.lon,
        country: ''
      };
      
      // Try to get location name via reverse geocoding
      this.geocodingService.reverseGeocode(coordinates.lat, coordinates.lon)
        .pipe(
          timeout(5000),
          takeUntil(this.cancelSearch$)
        )
        .subscribe({
          next: (locations: GeoLocation[]) => {
            if (currentRequestId === this.requestId && locations.length > 0) {
              console.log('[REVERSE_GEO] Got location name:', locations[0].name);
              const updatedLocation = { ...location, name: locations[0].name, country: locations[0].country };
              this.fetchWeatherData(updatedLocation, currentRequestId);
            } else if (currentRequestId === this.requestId) {
              // Use coordinates as name if reverse geocoding fails
              this.fetchWeatherData(location, currentRequestId);
            }
          },
          error: () => {
            // Use coordinates as name if reverse geocoding fails
            if (currentRequestId === this.requestId) {
              console.log('[WARNING] Reverse geocoding failed, using coordinates as name');
              this.fetchWeatherData(location, currentRequestId);
            }
          }
        });
      
      return;
    }

    // Standard city name search
    this.geocodingService.searchLocation(query)
      .pipe(
        timeout(10000), // 10 second timeout
        takeUntil(this.cancelSearch$),
        finalize(() => {
          console.log('[FINALIZE] Geocoding finalize called for RequestID:', currentRequestId);
        })
      )
      .subscribe({
      next: (locations: GeoLocation[]) => {
        console.log('[GEOCODING] Geocoding results received for RequestID:', currentRequestId, ':', locations.length, 'locations');
        // Only process if this is still the current request
        if (currentRequestId === this.requestId) {
          if (locations.length > 0) {
            const location = locations[0];
            console.log('[FETCH] Fetching weather for RequestID:', currentRequestId, ':', location.name);
            this.fetchWeatherData(location, currentRequestId);
          } else {
            console.log('[ERROR] No locations found for RequestID:', currentRequestId);
            this.isLoading = false;
            this.errorMessage = 'No locations found. Please try a different search.';
            this.cdr.detectChanges();
          }
        } else {
          console.log('[WARNING] Skipping geocoding result - newer request exists. Current:', this.requestId, 'This:', currentRequestId);
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.log('[ERROR] Geocoding error for RequestID:', currentRequestId, ':', error.message);
        // Only show error if this is still the current request
        if (currentRequestId === this.requestId) {
          this.isLoading = false;
          this.errorMessage = error.message || 'An error occurred while searching for the location.';
          this.cdr.detectChanges();
        }
      }
    });
  }

  private fetchWeatherData(location: GeoLocation, requestId: number): void {
    console.log('[WEATHER] fetchWeatherData called for RequestID:', requestId, ':', location.name);
    const locationName = `${location.name}, ${location.country}`;
    
    this.weatherService.getAllWeatherData(location.latitude, location.longitude, locationName)
      .pipe(
        timeout(15000), // 15 second timeout
        takeUntil(this.cancelSearch$),
        finalize(() => {
          console.log('[FINALIZE] Weather data finalize called for RequestID:', requestId);
          // Only update loading state if this is still the current request
          if (requestId === this.requestId) {
            console.log('[LOADING] Setting isLoading to false for RequestID:', requestId);
            this.isLoading = false;
            console.log('[STATE] Current isLoading state:', this.isLoading);
            this.cdr.detectChanges();
            console.log('[CHANGE_DETECTION] Forced change detection');
          } else {
            console.log('[WARNING] Skipping isLoading update - newer request exists. Current:', this.requestId, 'This:', requestId);
          }
        })
      )
      .subscribe({
      next: (data) => {
        console.log('[SUCCESS] Weather data received successfully for RequestID:', requestId);
        // Only update data if this is still the current request
        if (requestId === this.requestId) {
          this.currentWeather = data.current;
          this.hourlyForecast = data.hourly;
          this.dailyForecast = data.daily;
          console.log('[DATA] Weather data assigned to components for RequestID:', requestId);
          this.cdr.detectChanges();
        } else {
          console.log('[WARNING] Skipping data update - newer request exists');
        }
      },
      error: (error) => {
        console.log('[ERROR] Weather data error for RequestID:', requestId, ':', error.message);
        // Only show error if this is still the current request
        if (requestId === this.requestId) {
          this.errorMessage = error.message || 'An error occurred while fetching weather data.';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      }
    });
  }
}
