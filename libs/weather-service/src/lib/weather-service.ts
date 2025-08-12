import { WeatherCondition, USState, EdgeCase } from '@packplanner/shared-types';

export interface WeatherServiceConfig {
  apiKey?: string;
  baseUrl?: string;
}

export class WeatherService {
  private config: WeatherServiceConfig;

  constructor(config: WeatherServiceConfig = {}) {
    this.config = config;
  }

  /**
   * Get weather forecast for a specific state and date range
   */
  async getWeatherForecast(
    state: USState,
    startDate: string,
    endDate: string
  ): Promise<WeatherCondition[]> {
    // For now, return mock data based on state and season
    // In production, this would call a real weather API
    return this.getMockWeatherData(state, startDate, endDate);
  }

  /**
   * Analyze potential edge cases based on location and time of year
   */
  async analyzeEdgeCases(
    state: USState,
    startDate: string,
    endDate: string
  ): Promise<EdgeCase[]> {
    const edgeCases: EdgeCase[] = [];
    const month = new Date(startDate).getMonth() + 1; // 1-12

    // Wildfire smoke (Western states, summer/fall)
    if (['CA', 'OR', 'WA', 'ID', 'MT', 'WY', 'CO', 'UT', 'NV', 'AZ'].includes(state) && 
        month >= 6 && month <= 10) {
      edgeCases.push({
        type: 'wildfire_smoke',
        severity: 'moderate',
        description: 'Potential wildfire smoke affecting air quality',
        likelihood: 40
      });
    }

    // Hurricane/Storm season (Gulf and Atlantic coastal states)
    if (['FL', 'AL', 'MS', 'LA', 'TX', 'GA', 'SC', 'NC', 'VA'].includes(state) && 
        month >= 6 && month <= 11) {
      edgeCases.push({
        type: 'tropical_system',
        severity: 'moderate',
        description: 'Hurricane season - potential severe weather',
        likelihood: 25
      });
    }

    // Altitude sickness (High elevation states)
    if (['CO', 'WY', 'MT', 'ID', 'UT', 'NM'].includes(state)) {
      edgeCases.push({
        type: 'altitude_sickness',
        severity: 'low',
        description: 'High elevation may cause altitude-related discomfort',
        likelihood: 30
      });
    }

    // Insects (Summer months, humid states)
    if (['FL', 'LA', 'MS', 'AL', 'GA', 'SC', 'NC', 'TN', 'AR'].includes(state) && 
        month >= 5 && month <= 9) {
      edgeCases.push({
        type: 'tick_season',
        severity: 'moderate',
        description: 'High mosquito and tick activity',
        likelihood: 70
      });
    }

    // Extreme heat (Desert Southwest, summer)
    if (['AZ', 'NV', 'CA', 'TX', 'NM'].includes(state) && month >= 6 && month <= 8) {
      edgeCases.push({
        type: 'extreme_heat',
        severity: 'high',
        description: 'Extreme heat conditions possible',
        likelihood: 60
      });
    }

    // Extreme cold (Northern states, winter)
    if (['AK', 'MT', 'ND', 'MN', 'WI', 'MI', 'ME', 'VT', 'NH'].includes(state) && 
        (month <= 2 || month >= 11)) {
      edgeCases.push({
        type: 'extreme_cold',
        severity: 'high',
        description: 'Extreme cold temperatures possible',
        likelihood: 50
      });
    }

    return edgeCases;
  }

  /**
   * Mock weather data generator (replace with real API in production)
   */
  private getMockWeatherData(state: USState, startDate: string, endDate: string): WeatherCondition[] {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const month = start.getMonth() + 1;
    
    const conditions: WeatherCondition[] = [];
    
    for (let i = 0; i < days; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      
      // Generate mock weather based on state and season
      const baseTemp = this.getBaseTemperature(state, month);
      const variation = Math.random() * 20 - 10; // ±10°F variation
      
      conditions.push({
        date: currentDate.toISOString(),
        source: 'climatology' as const,
        temperature: {
          high: Math.round(baseTemp.high + variation),
          low: Math.round(baseTemp.low + variation),
          unit: 'F'
        },
        precipitation: {
          chance: Math.round(Math.random() * 100),
          type: this.getPrecipitationType(state, month)
        },
        humidity: Math.round(40 + Math.random() * 40), // 40-80%
        windSpeed: Math.round(Math.random() * 20), // 0-20 mph
        uvIndex: Math.round(Math.random() * 11) // 0-11
      });
    }
    
    return conditions;
  }

  private getBaseTemperature(state: USState, month: number): { high: number; low: number } {
    // Simplified temperature mapping by region and season
    const isWinter = month <= 2 || month >= 12;
    const isSummer = month >= 6 && month <= 8;
    
    // Northern states
    if (['AK', 'MT', 'ND', 'MN', 'WI', 'MI', 'ME', 'VT', 'NH'].includes(state)) {
      if (isWinter) return { high: 25, low: 10 };
      if (isSummer) return { high: 75, low: 55 };
      return { high: 50, low: 35 };
    }
    
    // Southern states
    if (['FL', 'TX', 'LA', 'MS', 'AL', 'GA', 'SC', 'AZ'].includes(state)) {
      if (isWinter) return { high: 65, low: 45 };
      if (isSummer) return { high: 90, low: 75 };
      return { high: 78, low: 60 };
    }
    
    // Default (middle states)
    if (isWinter) return { high: 40, low: 25 };
    if (isSummer) return { high: 80, low: 60 };
    return { high: 65, low: 45 };
  }

  private getPrecipitationType(state: USState, month: number): 'rain' | 'snow' | 'sleet' | 'none' {
    const isWinter = month <= 2 || month >= 12;
    const northernStates = ['AK', 'MT', 'ND', 'MN', 'WI', 'MI', 'ME', 'VT', 'NH', 'WY', 'ID', 'CO'];
    
    if (isWinter && northernStates.includes(state)) {
      return Math.random() > 0.7 ? 'snow' : 'none';
    }
    
    return Math.random() > 0.6 ? 'rain' : 'none';
  }
}
