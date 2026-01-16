# EMGuidance Weather Pro

Angular weather application providing current conditions, hourly forecasts, and 7-day weather predictions.

## Technology Stack

- Angular 21 with TypeScript
- Standalone Components
- RxJS
- Open-Meteo Weather API
- Open-Meteo Geocoding API
- Docker with Nginx
- Node.js 20-alpine

## Features

- Current weather data (temperature, humidity, wind speed)
- Hourly forecast (8 hours)
- 7-day forecast
- City search by name or coordinates (lat/long)
- Responsive design (desktop, tablet, mobile)

## Prerequisites

- Docker (for containerized deployment)
- Node.js 20+ and npm (for local development)

## Docker Deployment

Build the image:
```bash
docker build -t emguidance-weather-app:latest .
```

Run the container:
```bash
docker run -d -p 8080:8080 --name weather-app emguidance-weather-app:latest
```

Access at `http://localhost:8080`

## Local Development

Install dependencies:
```bash
npm install
```

Start development server:
```bash
npm start
```

Access at `http://localhost:4200`

Build for production:
```bash
ng build
```

## Search Options

- By city name: `London`, `New York`, `Joburg`
- By coordinates: `51.5074,-0.1278` or `-26.2041,28.0473`
