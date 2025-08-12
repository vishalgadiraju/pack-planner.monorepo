import { 
  PackingItem, 
  PackingChecklist, 
  TravelInput, 
  WeatherCondition, 
  EdgeCase,
  WeatherAnalysis,
  RegionalRisk
} from '@packplanner/shared-types';
import { v4 as uuidv4 } from 'uuid';

export interface PackingRule {
  condition: (weather: WeatherCondition[], edges: EdgeCase[], input: TravelInput) => boolean;
  items: Omit<PackingItem, 'id'>[];
}

export class PackingLogicService {
  private rules: PackingRule[] = [];

  constructor() {
    this.initializeRules();
  }

  /**
   * Generate a complete packing checklist based on travel input and conditions
   */
  generateChecklist(
    travelInput: TravelInput,
    weatherConditions: WeatherCondition[],
    edgeCases: EdgeCase[],
    weatherAnalysis?: WeatherAnalysis,
    regionalRisks?: RegionalRisk
  ): PackingChecklist {
    const items: PackingItem[] = [];
    
    // Apply base items (always needed)
    items.push(...this.getBaseItems());
    
    // Apply weather-based rules
    for (const rule of this.rules) {
      if (rule.condition(weatherConditions, edgeCases, travelInput)) {
        const ruleItems = rule.items.map(item => ({
          ...item,
          id: uuidv4()
        }));
        items.push(...ruleItems);
      }
    }
    
    // Apply edge case specific items
    for (const edgeCase of edgeCases) {
      items.push(...this.getEdgeCaseItems(edgeCase));
    }
    
    // Remove duplicates and optimize quantities
    const optimizedItems = this.optimizeItems(items, travelInput);
    
    // Calculate days until trip
    const now = new Date();
    const startDate = new Date(travelInput.startDate);
    const daysUntilTrip = Math.ceil((startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    // Calculate summary
    const summary = {
      totalItems: optimizedItems.length,
      essentialItems: optimizedItems.filter(item => item.priority === 'essential').length,
      recommendedItems: optimizedItems.filter(item => item.priority === 'recommended').length,
      optionalItems: optimizedItems.filter(item => item.priority === 'optional').length,
      weatherSource: (daysUntilTrip <= 16 ? 'forecast' : 'climatology') as 'forecast' | 'climatology',
      daysUntilTrip: daysUntilTrip,
    };

    return {
      id: uuidv4(),
      travelInput,
      weatherConditions,
      weatherAnalysis: weatherAnalysis || {
        tempBand: 'mild',
        precipProb: 'low',
        humidityBand: 'moderate',
        windBand: 'light',
        uvBand: 'moderate',
        altitudeBand: 'sea_level'
      },
      regionalRisks: regionalRisks || {
        hurricaneWindow: false,
        monsoonWindow: false,
        smokeSeasonRisk: false,
        tickSeasonRisk: false,
        wildfireRisk: false,
        extremeHeatRisk: false,
        extremeColdRisk: false,
        altitudeRisk: false
      },
      edgeCases,
      items: optimizedItems,
      generatedAt: new Date().toISOString(),
      summary
    };
  }

  /**
   * Initialize packing rules based on various conditions
   */
  private initializeRules(): void {
    // Cold weather rules
    this.rules.push({
      condition: (weather) => weather.some(w => w.temperature.low < 40),
      items: [
        {
          name: 'Winter Coat',
          category: 'clothing',
          quantity: 1,
          priority: 'essential',
          reason: 'Temperatures below 40°F require warm outerwear',
          conditions: ['cold weather']
        },
        {
          name: 'Warm Hat',
          category: 'clothing',
          quantity: 1,
          priority: 'recommended',
          reason: 'Prevent heat loss through head in cold weather',
          conditions: ['cold weather']
        },
        {
          name: 'Gloves',
          category: 'clothing',
          quantity: 1,
          priority: 'recommended',
          reason: 'Protect hands from cold temperatures',
          conditions: ['cold weather']
        }
      ]
    });

    // Hot weather rules
    this.rules.push({
      condition: (weather) => weather.some(w => w.temperature.high > 85),
      items: [
        {
          name: 'Sunscreen (SPF 30+)',
          category: 'toiletries',
          quantity: 1,
          priority: 'essential',
          reason: 'High temperatures increase UV exposure risk',
          conditions: ['hot weather']
        },
        {
          name: 'Sunglasses',
          category: 'accessories',
          quantity: 1,
          priority: 'essential',
          reason: 'Protect eyes from intense sunlight',
          conditions: ['hot weather']
        },
        {
          name: 'Wide-brimmed Hat',
          category: 'clothing',
          quantity: 1,
          priority: 'recommended',
          reason: 'Provide shade and sun protection',
          conditions: ['hot weather']
        },
        {
          name: 'Lightweight, Breathable Shirts',
          category: 'clothing',
          quantity: 3,
          priority: 'essential',
          reason: 'Stay cool in high temperatures',
          conditions: ['hot weather']
        }
      ]
    });

    // Rain rules
    this.rules.push({
      condition: (weather) => weather.some(w => w.precipitation.chance > 50),
      items: [
        {
          name: 'Rain Jacket',
          category: 'clothing',
          quantity: 1,
          priority: 'essential',
          reason: 'High chance of precipitation expected',
          conditions: ['rain expected']
        },
        {
          name: 'Umbrella',
          category: 'accessories',
          quantity: 1,
          priority: 'recommended',
          reason: 'Additional rain protection',
          conditions: ['rain expected']
        },
        {
          name: 'Waterproof Shoes',
          category: 'clothing',
          quantity: 1,
          priority: 'recommended',
          reason: 'Keep feet dry in wet conditions',
          conditions: ['rain expected']
        }
      ]
    });

    // Snow rules
    this.rules.push({
      condition: (weather) => weather.some(w => w.precipitation.type === 'snow'),
      items: [
        {
          name: 'Snow Boots',
          category: 'clothing',
          quantity: 1,
          priority: 'essential',
          reason: 'Snow conditions require appropriate footwear',
          conditions: ['snow expected']
        },
        {
          name: 'Thermal Underwear',
          category: 'clothing',
          quantity: 2,
          priority: 'essential',
          reason: 'Extra insulation needed for snow conditions',
          conditions: ['snow expected']
        },
        {
          name: 'Wool Socks',
          category: 'clothing',
          quantity: 4,
          priority: 'essential',
          reason: 'Keep feet warm and dry in snow',
          conditions: ['snow expected']
        }
      ]
    });

    // High UV rules
    this.rules.push({
      condition: (weather) => weather.some(w => w.uvIndex > 7),
      items: [
        {
          name: 'High SPF Sunscreen (50+)',
          category: 'toiletries',
          quantity: 1,
          priority: 'essential',
          reason: 'Very high UV index requires maximum protection',
          conditions: ['high UV']
        },
        {
          name: 'UV Protection Clothing',
          category: 'clothing',
          quantity: 2,
          priority: 'recommended',
          reason: 'Additional UV protection for extended sun exposure',
          conditions: ['high UV']
        }
      ]
    });

    // Business travel rules
    this.rules.push({
      condition: (weather, edges, input) => input.tripType === 'business',
      items: [
        {
          name: 'Business Suits',
          category: 'clothing',
          quantity: 2,
          priority: 'essential',
          reason: 'Professional attire required for business travel',
          conditions: ['business travel']
        },
        {
          name: 'Dress Shoes',
          category: 'clothing',
          quantity: 1,
          priority: 'essential',
          reason: 'Professional footwear for business meetings',
          conditions: ['business travel']
        },
        {
          name: 'Laptop',
          category: 'electronics',
          quantity: 1,
          priority: 'essential',
          reason: 'Essential for business work',
          conditions: ['business travel']
        }
      ]
    });

    // Outdoor activity rules
    this.rules.push({
      condition: (weather, edges, input) => input.tripType === 'hiking' || input.tripType === 'camping',
      items: [
        {
          name: 'Hiking Boots',
          category: 'clothing',
          quantity: 1,
          priority: 'essential',
          reason: 'Proper footwear for outdoor activities',
          conditions: ['outdoor activities']
        },
        {
          name: 'Backpack',
          category: 'accessories',
          quantity: 1,
          priority: 'essential',
          reason: 'Carry gear for outdoor activities',
          conditions: ['outdoor activities']
        },
        {
          name: 'First Aid Kit',
          category: 'medical',
          quantity: 1,
          priority: 'recommended',
          reason: 'Safety precaution for outdoor activities',
          conditions: ['outdoor activities']
        }
      ]
    });
  }

  /**
   * Get base items that are always needed regardless of conditions
   */
  private getBaseItems(): PackingItem[] {
    return [
      {
        id: uuidv4(),
        name: 'Underwear',
        category: 'clothing',
        quantity: 5,
        priority: 'essential',
        reason: 'Basic clothing necessity',
      },
      {
        id: uuidv4(),
        name: 'Socks',
        category: 'clothing',
        quantity: 5,
        priority: 'essential',
        reason: 'Basic clothing necessity',
      },
      {
        id: uuidv4(),
        name: 'Toothbrush',
        category: 'toiletries',
        quantity: 1,
        priority: 'essential',
        reason: 'Personal hygiene essential',
      },
      {
        id: uuidv4(),
        name: 'Toothpaste',
        category: 'toiletries',
        quantity: 1,
        priority: 'essential',
        reason: 'Personal hygiene essential',
      },
      {
        id: uuidv4(),
        name: 'Phone Charger',
        category: 'electronics',
        quantity: 1,
        priority: 'essential',
        reason: 'Keep communication device powered',
      },
      {
        id: uuidv4(),
        name: 'ID/Passport',
        category: 'documents',
        quantity: 1,
        priority: 'essential',
        reason: 'Required for travel identification',
      }
    ];
  }

  /**
   * Get items specific to edge cases
   */
  private getEdgeCaseItems(edgeCase: EdgeCase): PackingItem[] {
    const items: PackingItem[] = [];

    switch (edgeCase.type) {
      case 'wildfire_smoke':
        items.push({
          id: uuidv4(),
          name: 'N95 Masks',
          category: 'medical',
          quantity: 5,
          priority: 'essential',
          reason: 'Protect lungs from wildfire smoke',
          edgeCase: edgeCase.type
        });
        break;

      case 'tick_season':
        items.push(
          {
            id: uuidv4(),
            name: 'Insect Repellent',
            category: 'toiletries',
            quantity: 1,
            priority: 'essential',
            reason: 'High insect activity expected',
            edgeCase: edgeCase.type
          },
          {
            id: uuidv4(),
            name: 'Long-sleeve Shirts',
            category: 'clothing',
            quantity: 2,
            priority: 'recommended',
            reason: 'Protect skin from insect bites',
            edgeCase: edgeCase.type
          }
        );
        break;

      case 'altitude_sickness':
        items.push({
          id: uuidv4(),
          name: 'Altitude Sickness Medication',
          category: 'medical',
          quantity: 1,
          priority: 'recommended',
          reason: 'Prevent altitude-related discomfort',
          edgeCase: edgeCase.type
        });
        break;

      case 'severe_thunderstorm':
      case 'tropical_system':
        items.push(
          {
            id: uuidv4(),
            name: 'Emergency Flashlight',
            category: 'safety',
            quantity: 1,
            priority: 'recommended',
            reason: 'Power outages possible during storms',
            edgeCase: edgeCase.type
          },
          {
            id: uuidv4(),
            name: 'Portable Battery Pack',
            category: 'electronics',
            quantity: 1,
            priority: 'recommended',
            reason: 'Keep devices charged during power outages',
            edgeCase: edgeCase.type
          }
        );
        break;
    }

    return items;
  }

  /**
   * Optimize items by removing duplicates and adjusting quantities
   */
  private optimizeItems(items: PackingItem[], travelInput: TravelInput): PackingItem[] {
    const itemMap = new Map<string, PackingItem>();
    const tripDuration = Math.ceil(
      (new Date(travelInput.endDate).getTime() - new Date(travelInput.startDate).getTime()) / 
      (1000 * 60 * 60 * 24)
    );

    for (const item of items) {
      const key = `${item.name}-${item.category}`;
      
      if (itemMap.has(key)) {
        const existing = itemMap.get(key)!;
        // Keep the higher priority and sum quantities
        existing.quantity = Math.max(existing.quantity, item.quantity);
        existing.priority = existing.priority === 'essential' ? 'essential' : item.priority;
        
        // Combine reasons
        if (!existing.reason.includes(item.reason)) {
          existing.reason += ` | ${item.reason}`;
        }
      } else {
        // Adjust quantities based on trip duration for certain items
        if (['clothing'].includes(item.category) && tripDuration > 7) {
          item.quantity = Math.min(item.quantity * 2, item.quantity + 3);
        }
        
        itemMap.set(key, { ...item });
      }
    }

    return Array.from(itemMap.values());
  }
}
