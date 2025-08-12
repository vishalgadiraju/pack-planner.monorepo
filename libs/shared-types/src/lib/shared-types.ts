import { z } from 'zod';

// U.S. States enum
export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
] as const;

export type USState = typeof US_STATES[number];

// Location with flexible search support
export const LocationSchema = z.object({
  state: z.enum(US_STATES),
  city: z.string(),
  region: z.string().optional(), // e.g., "South Florida", "Northern California"
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  elevation: z.number().optional(), // feet above sea level
  timezone: z.string().optional(), // e.g., "America/New_York"
  searchQuery: z.string().optional(), // Original search query
  isCustomLocation: z.boolean().optional(), // Whether this was a custom search vs predefined
});

export type Location = z.infer<typeof LocationSchema>;

// Trip types
export const TripTypeSchema = z.enum(['city', 'beach', 'hiking', 'camping', 'business']);
export type TripType = z.infer<typeof TripTypeSchema>;

// Enhanced travel input schema
export const TravelInputSchema = z.object({
  location: LocationSchema,
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  tripLength: z.number().min(1), // number of nights
  tripType: TripTypeSchema.optional(),
  activities: z.array(z.string()).optional(),
});

export type TravelInput = z.infer<typeof TravelInputSchema>;

// Weather data source type
export const WeatherSourceSchema = z.enum(['forecast', 'climatology']);
export type WeatherSource = z.infer<typeof WeatherSourceSchema>;

// Enhanced weather conditions with more detailed data
export const WeatherConditionSchema = z.object({
  date: z.string().datetime(),
  source: WeatherSourceSchema,
  temperature: z.object({
    high: z.number(),
    low: z.number(),
    unit: z.enum(['F', 'C']),
  }),
  precipitation: z.object({
    chance: z.number().min(0).max(100),
    type: z.enum(['rain', 'snow', 'sleet', 'none']),
    amount: z.number().optional(), // inches
  }),
  humidity: z.number().min(0).max(100),
  windSpeed: z.number().min(0), // mph
  uvIndex: z.number().min(0).max(11),
  conditions: z.string().optional(), // "sunny", "cloudy", "stormy"
});

export type WeatherCondition = z.infer<typeof WeatherConditionSchema>;

// Weather analysis bands for rules engine
export const WeatherAnalysisSchema = z.object({
  tempBand: z.enum(['cold', 'cool', 'mild', 'warm', 'hot', 'extreme_hot']),
  precipProb: z.enum(['low', 'moderate', 'high', 'very_high']),
  humidityBand: z.enum(['low', 'moderate', 'high', 'very_high']),
  windBand: z.enum(['calm', 'light', 'moderate', 'strong']),
  uvBand: z.enum(['low', 'moderate', 'high', 'very_high', 'extreme']),
  altitudeBand: z.enum(['sea_level', 'low', 'moderate', 'high', 'very_high']),
});

export type WeatherAnalysis = z.infer<typeof WeatherAnalysisSchema>;

// Regional risk flags
export const RegionalRiskSchema = z.object({
  hurricaneWindow: z.boolean(),
  monsoonWindow: z.boolean(),
  smokeSeasonRisk: z.boolean(),
  tickSeasonRisk: z.boolean(),
  wildfireRisk: z.boolean(),
  extremeHeatRisk: z.boolean(),
  extremeColdRisk: z.boolean(),
  altitudeRisk: z.boolean(),
});

export type RegionalRisk = z.infer<typeof RegionalRiskSchema>;

// Enhanced edge case with more specific risk types
export const EdgeCaseSchema = z.object({
  type: z.enum([
    'tropical_system', 'monsoon_storm', 'wildfire_smoke', 'tick_season',
    'altitude_sickness', 'extreme_heat', 'extreme_cold', 'flash_flood',
    'severe_thunderstorm', 'winter_storm'
  ]),
  severity: z.enum(['low', 'moderate', 'high', 'extreme']),
  description: z.string(),
  likelihood: z.number().min(0).max(100),
  timeframe: z.string().optional(), // "during your stay", "possible on day 3"
  recommendations: z.array(z.string()).optional(),
});

export type EdgeCase = z.infer<typeof EdgeCaseSchema>;

// Enhanced packing item with more metadata
export const PackingItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum([
    'clothing', 'accessories', 'electronics', 'toiletries', 'documents', 
    'outdoor', 'medical', 'safety', 'comfort', 'other'
  ]),
  quantity: z.number().min(1),
  priority: z.enum(['essential', 'recommended', 'optional']),
  reason: z.string(),
  conditions: z.array(z.string()).optional(),
  edgeCase: z.string().optional(),
  tags: z.array(z.string()).optional(), // e.g., ["hot_weather", "high_uv", "humidity"]
  quantityReasoning: z.string().optional(), // why this specific quantity
});

export type PackingItem = z.infer<typeof PackingItemSchema>;

// Enhanced packing checklist
export const PackingChecklistSchema = z.object({
  id: z.string(),
  travelInput: TravelInputSchema,
  weatherConditions: z.array(WeatherConditionSchema),
  weatherAnalysis: WeatherAnalysisSchema,
  regionalRisks: RegionalRiskSchema,
  edgeCases: z.array(EdgeCaseSchema),
  items: z.array(PackingItemSchema),
  generatedAt: z.string().datetime(),
  summary: z.object({
    totalItems: z.number(),
    essentialItems: z.number(),
    recommendedItems: z.number(),
    optionalItems: z.number(),
    weatherSource: WeatherSourceSchema,
    daysUntilTrip: z.number(),
  }),
});

export type PackingChecklist = z.infer<typeof PackingChecklistSchema>;

// API Response types
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  timestamp: z.string().datetime(),
});

export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
};

// Major cities by state for location selection
export const MAJOR_CITIES_BY_STATE: Record<USState, Array<{
  name: string;
  region?: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  timezone: string;
}>> = {
  'CA': [
    { name: 'Los Angeles', region: 'Southern California', latitude: 34.0522, longitude: -118.2437, elevation: 285, timezone: 'America/Los_Angeles' },
    { name: 'San Francisco', region: 'Northern California', latitude: 37.7749, longitude: -122.4194, elevation: 52, timezone: 'America/Los_Angeles' },
    { name: 'San Diego', region: 'Southern California', latitude: 32.7157, longitude: -117.1611, elevation: 62, timezone: 'America/Los_Angeles' },
    { name: 'Sacramento', region: 'Central Valley', latitude: 38.5816, longitude: -121.4944, elevation: 30, timezone: 'America/Los_Angeles' },
    { name: 'Fresno', region: 'Central Valley', latitude: 36.7378, longitude: -119.7871, elevation: 328, timezone: 'America/Los_Angeles' },
  ],
  'FL': [
    { name: 'Miami', region: 'South Florida', latitude: 25.7617, longitude: -80.1918, elevation: 6, timezone: 'America/New_York' },
    { name: 'Orlando', region: 'Central Florida', latitude: 28.5383, longitude: -81.3792, elevation: 82, timezone: 'America/New_York' },
    { name: 'Tampa', region: 'West Coast', latitude: 27.9506, longitude: -82.4572, elevation: 48, timezone: 'America/New_York' },
    { name: 'Jacksonville', region: 'Northeast Florida', latitude: 30.3322, longitude: -81.6557, elevation: 16, timezone: 'America/New_York' },
    { name: 'Tallahassee', region: 'North Florida', latitude: 30.4518, longitude: -84.27277, elevation: 203, timezone: 'America/New_York' },
  ],
  'TX': [
    { name: 'Houston', region: 'Southeast Texas', latitude: 29.7604, longitude: -95.3698, elevation: 80, timezone: 'America/Chicago' },
    { name: 'Dallas', region: 'North Texas', latitude: 32.7767, longitude: -96.7970, elevation: 430, timezone: 'America/Chicago' },
    { name: 'Austin', region: 'Central Texas', latitude: 30.2672, longitude: -97.7431, elevation: 489, timezone: 'America/Chicago' },
    { name: 'San Antonio', region: 'South Texas', latitude: 29.4241, longitude: -98.4936, elevation: 650, timezone: 'America/Chicago' },
    { name: 'El Paso', region: 'West Texas', latitude: 31.7619, longitude: -106.4850, elevation: 3740, timezone: 'America/Denver' },
  ],
  'NY': [
    { name: 'New York City', region: 'Downstate', latitude: 40.7128, longitude: -74.0060, elevation: 33, timezone: 'America/New_York' },
    { name: 'Buffalo', region: 'Western New York', latitude: 42.8864, longitude: -78.8784, elevation: 600, timezone: 'America/New_York' },
    { name: 'Rochester', region: 'Western New York', latitude: 43.1566, longitude: -77.6088, elevation: 505, timezone: 'America/New_York' },
    { name: 'Syracuse', region: 'Central New York', latitude: 43.0481, longitude: -76.1474, elevation: 380, timezone: 'America/New_York' },
    { name: 'Albany', region: 'Capital Region', latitude: 42.6526, longitude: -73.7562, elevation: 150, timezone: 'America/New_York' },
  ],
  // Add more states as needed - for now, I'll add a few key ones
  'CO': [
    { name: 'Denver', region: 'Front Range', latitude: 39.7392, longitude: -104.9903, elevation: 5280, timezone: 'America/Denver' },
    { name: 'Colorado Springs', region: 'Front Range', latitude: 38.8339, longitude: -104.8214, elevation: 6035, timezone: 'America/Denver' },
    { name: 'Boulder', region: 'Front Range', latitude: 40.0150, longitude: -105.2705, elevation: 5328, timezone: 'America/Denver' },
    { name: 'Aspen', region: 'Rocky Mountains', latitude: 39.1911, longitude: -106.8175, elevation: 7908, timezone: 'America/Denver' },
  ],
  // Placeholder for other states - in production, you'd want comprehensive city data
  'AL': [{ name: 'Birmingham', latitude: 33.5186, longitude: -86.8104, elevation: 600, timezone: 'America/Chicago' }],
  'AK': [{ name: 'Anchorage', latitude: 61.2181, longitude: -149.9003, elevation: 102, timezone: 'America/Anchorage' }],
  'AZ': [{ name: 'Phoenix', latitude: 33.4484, longitude: -112.0740, elevation: 1086, timezone: 'America/Phoenix' }],
  'AR': [{ name: 'Little Rock', latitude: 34.7465, longitude: -92.2896, elevation: 335, timezone: 'America/Chicago' }],
  'CT': [{ name: 'Hartford', latitude: 41.7658, longitude: -72.6734, elevation: 59, timezone: 'America/New_York' }],
  'DE': [{ name: 'Wilmington', latitude: 39.7391, longitude: -75.5398, elevation: 80, timezone: 'America/New_York' }],
  'GA': [{ name: 'Atlanta', latitude: 33.7490, longitude: -84.3880, elevation: 1050, timezone: 'America/New_York' }],
  'HI': [{ name: 'Honolulu', latitude: 21.3099, longitude: -157.8581, elevation: 18, timezone: 'Pacific/Honolulu' }],
  'ID': [{ name: 'Boise', latitude: 43.6150, longitude: -116.2023, elevation: 2730, timezone: 'America/Boise' }],
  'IL': [{ name: 'Chicago', latitude: 41.8781, longitude: -87.6298, elevation: 594, timezone: 'America/Chicago' }],
  'IN': [{ name: 'Indianapolis', latitude: 39.7684, longitude: -86.1581, elevation: 715, timezone: 'America/Indiana/Indianapolis' }],
  'IA': [{ name: 'Des Moines', latitude: 41.5868, longitude: -93.6250, elevation: 955, timezone: 'America/Chicago' }],
  'KS': [{ name: 'Wichita', latitude: 37.6872, longitude: -97.3301, elevation: 1305, timezone: 'America/Chicago' }],
  'KY': [{ name: 'Louisville', latitude: 38.2527, longitude: -85.7585, elevation: 466, timezone: 'America/New_York' }],
  'LA': [{ name: 'New Orleans', latitude: 29.9511, longitude: -90.0715, elevation: -6, timezone: 'America/Chicago' }],
  'ME': [{ name: 'Portland', latitude: 43.6591, longitude: -70.2568, elevation: 61, timezone: 'America/New_York' }],
  'MD': [{ name: 'Baltimore', latitude: 39.2904, longitude: -76.6122, elevation: 33, timezone: 'America/New_York' }],
  'MA': [{ name: 'Boston', latitude: 42.3601, longitude: -71.0589, elevation: 141, timezone: 'America/New_York' }],
  'MI': [{ name: 'Detroit', latitude: 42.3314, longitude: -83.0458, elevation: 600, timezone: 'America/New_York' }],
  'MN': [{ name: 'Minneapolis', latitude: 44.9778, longitude: -93.2650, elevation: 830, timezone: 'America/Chicago' }],
  'MS': [{ name: 'Jackson', latitude: 32.2988, longitude: -90.1848, elevation: 279, timezone: 'America/Chicago' }],
  'MO': [{ name: 'Kansas City', latitude: 39.0997, longitude: -94.5786, elevation: 910, timezone: 'America/Chicago' }],
  'MT': [{ name: 'Billings', latitude: 45.7833, longitude: -108.5007, elevation: 3123, timezone: 'America/Denver' }],
  'NE': [{ name: 'Omaha', latitude: 41.2565, longitude: -95.9345, elevation: 1090, timezone: 'America/Chicago' }],
  'NV': [{ name: 'Las Vegas', latitude: 36.1699, longitude: -115.1398, elevation: 2001, timezone: 'America/Los_Angeles' }],
  'NH': [{ name: 'Manchester', latitude: 42.9956, longitude: -71.4548, elevation: 175, timezone: 'America/New_York' }],
  'NJ': [{ name: 'Newark', latitude: 40.7357, longitude: -74.1724, elevation: 33, timezone: 'America/New_York' }],
  'NM': [{ name: 'Albuquerque', latitude: 35.0844, longitude: -106.6504, elevation: 5312, timezone: 'America/Denver' }],
  'NC': [{ name: 'Charlotte', latitude: 35.2271, longitude: -80.8431, elevation: 751, timezone: 'America/New_York' }],
  'ND': [{ name: 'Fargo', latitude: 46.8772, longitude: -96.7898, elevation: 902, timezone: 'America/Chicago' }],
  'OH': [{ name: 'Columbus', latitude: 39.9612, longitude: -82.9988, elevation: 760, timezone: 'America/New_York' }],
  'OK': [{ name: 'Oklahoma City', latitude: 35.4676, longitude: -97.5164, elevation: 1201, timezone: 'America/Chicago' }],
  'OR': [{ name: 'Portland', latitude: 45.5152, longitude: -122.6784, elevation: 173, timezone: 'America/Los_Angeles' }],
  'PA': [{ name: 'Philadelphia', latitude: 39.9526, longitude: -75.1652, elevation: 39, timezone: 'America/New_York' }],
  'RI': [{ name: 'Providence', latitude: 41.8240, longitude: -71.4128, elevation: 56, timezone: 'America/New_York' }],
  'SC': [{ name: 'Charleston', latitude: 32.7765, longitude: -79.9311, elevation: 20, timezone: 'America/New_York' }],
  'SD': [{ name: 'Sioux Falls', latitude: 43.5446, longitude: -96.7311, elevation: 1420, timezone: 'America/Chicago' }],
  'TN': [{ name: 'Nashville', latitude: 36.1627, longitude: -86.7816, elevation: 597, timezone: 'America/Chicago' }],
  'UT': [{ name: 'Salt Lake City', latitude: 40.7608, longitude: -111.8910, elevation: 4226, timezone: 'America/Denver' }],
  'VT': [{ name: 'Burlington', latitude: 44.4759, longitude: -73.2121, elevation: 200, timezone: 'America/New_York' }],
  'VA': [{ name: 'Virginia Beach', latitude: 36.8529, longitude: -75.9780, elevation: 12, timezone: 'America/New_York' }],
  'WA': [{ name: 'Seattle', latitude: 47.6062, longitude: -122.3321, elevation: 175, timezone: 'America/Los_Angeles' }],
  'WV': [{ name: 'Charleston', latitude: 38.3498, longitude: -81.6326, elevation: 597, timezone: 'America/New_York' }],
  'WI': [{ name: 'Milwaukee', latitude: 43.0389, longitude: -87.9065, elevation: 634, timezone: 'America/Chicago' }],
  'WY': [{ name: 'Cheyenne', latitude: 41.1400, longitude: -104.8197, elevation: 6062, timezone: 'America/Denver' }],
};
