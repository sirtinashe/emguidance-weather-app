import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { GeoLocation } from '../models/location.model';

@Injectable({
  providedIn: 'root'
})
export class GeocodingService {
  private readonly GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';

  constructor(private http: HttpClient) {}

  searchLocation(query: string): Observable<GeoLocation[]> {
    const params = {
      name: query,
      count: '5',
      language: 'en',
      format: 'json'
    };

    return this.http.get<any>(this.GEOCODING_API_URL, { params }).pipe(
      map(response => {
        if (!response.results || response.results.length === 0) {
          throw new Error(`No results found for "${query}"`);
        }
        return response.results.map((result: any) => ({
          name: result.name,
          latitude: result.latitude,
          longitude: result.longitude,
          country: result.country,
          admin1: result.admin1
        }));
      }),
      catchError(this.handleError)
    );
  }

  reverseGeocode(latitude: number, longitude: number): Observable<GeoLocation[]> {
    // Open-Meteo doesn't have reverse geocoding, so we'll use a nearby search
    // by rounding coordinates to find the nearest city
    const roundedLat = latitude.toFixed(2);
    const roundedLon = longitude.toFixed(2);
    
    // Use OpenStreetMap Nominatim for reverse geocoding
    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse`;
    const params = {
      lat: latitude.toString(),
      lon: longitude.toString(),
      format: 'json'
    };

    return this.http.get<any>(nominatimUrl, { 
      params,
      headers: {
        'Accept-Language': 'en'
      }
    }).pipe(
      map(response => {
        const city = response.address?.city || 
                    response.address?.town || 
                    response.address?.village || 
                    response.address?.suburb ||
                    'Current Location';
        const country = response.address?.country || '';
        
        return [{
          name: city,
          latitude: latitude,
          longitude: longitude,
          country: country
        }];
      }),
      catchError(() => {
        // If reverse geocoding fails, return a default location
        return of([{
          name: 'Current Location',
          latitude: latitude,
          longitude: longitude,
          country: ''
        }]);
      })
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred while searching for the location.';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else if (error.status === 0) {
      // Network error
      errorMessage = 'Unable to connect. Please check your internet connection.';
    } else {
      // Server-side error
      errorMessage = error.message || errorMessage;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
