'use client';

import { useState, useEffect } from 'react';
import { 
  TravelInput, 
  US_STATES, 
  MAJOR_CITIES_BY_STATE, 
  PackingChecklist,
  Location,
  TripType
} from '@packplanner/shared-types';
import styles from './page.module.css';

// Typeahead search component
function LocationTypeahead({ 
  selectedState, 
  availableCities, 
  onLocationSelect, 
  value, 
  onChange 
}: {
  selectedState: string;
  availableCities: Array<{
    name: string;
    region?: string;
    latitude: number;
    longitude: number;
    elevation?: number;
    timezone: string;
  }>;
  onLocationSelect: (location: Location) => void;
  value: string;
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<Array<{
    name: string;
    region?: string;
    latitude: number;
    longitude: number;
    elevation?: number;
    timezone: string;
    type: 'predefined' | 'custom';
  }>>([]);

  useEffect(() => {
    if (!value.trim() || !selectedState) {
      setFilteredSuggestions([]);
      setIsOpen(false);
      return;
    }

    const searchTerm = value.toLowerCase();
    
    // Filter predefined cities
    const matchingCities = availableCities
      .filter(city => 
        city.name.toLowerCase().includes(searchTerm) ||
        (city.region && city.region.toLowerCase().includes(searchTerm))
      )
      .map(city => ({ ...city, type: 'predefined' as const }))
      .slice(0, 5); // Limit to 5 suggestions

    // Add custom location option if no exact match
    const exactMatch = availableCities.find(city => 
      city.name.toLowerCase() === searchTerm
    );

    const suggestions = [...matchingCities];
    
    if (!exactMatch && value.trim().length > 2) {
      suggestions.push({
        name: value.trim(),
        type: 'custom' as const,
        latitude: 0,
        longitude: 0,
        timezone: 'America/New_York'
      });
    }

    setFilteredSuggestions(suggestions);
    setIsOpen(suggestions.length > 0);
  }, [value, availableCities, selectedState]);

  const handleSuggestionClick = (suggestion: typeof filteredSuggestions[0]) => {
    const location: Location = {
      state: selectedState as any,
      city: suggestion.name,
      region: suggestion.region,
      latitude: suggestion.latitude || undefined,
      longitude: suggestion.longitude || undefined,
      elevation: suggestion.elevation,
      timezone: suggestion.timezone,
      isCustomLocation: suggestion.type === 'custom',
      searchQuery: suggestion.type === 'custom' ? suggestion.name : undefined,
    };
    
    onLocationSelect(location);
    onChange(suggestion.name);
    setIsOpen(false);
  };

  return (
    <div className={styles.typeaheadContainer}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => value.trim() && setIsOpen(filteredSuggestions.length > 0)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)} // Delay to allow click
        placeholder={selectedState ? 'Search cities, places, regions...' : 'Select state first'}
        disabled={!selectedState}
        required
        className={styles.typeaheadInput}
      />
      
      {isOpen && (
        <div className={styles.typeaheadDropdown}>
          {filteredSuggestions.map((suggestion, index) => (
            <div
              key={`${suggestion.name}-${index}`}
              className={styles.typeaheadOption}
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className={styles.optionMain}>
                <span className={styles.optionName}>{suggestion.name}</span>
                {suggestion.type === 'custom' && (
                  <span className={styles.customBadge}>Custom Location</span>
                )}
              </div>
              {suggestion.region && (
                <div className={styles.optionRegion}>{suggestion.region}</div>
              )}
              {suggestion.elevation && (
                <div className={styles.optionDetails}>
                  Elevation: {suggestion.elevation.toLocaleString()} ft
                </div>
              )}
            </div>
          ))}
          
          {filteredSuggestions.length === 0 && value.trim().length > 0 && (
            <div className={styles.typeaheadNoResults}>
              No matching locations found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
function BackgroundCarousel() {
  const [currentImage, setCurrentImage] = useState(0);
  const totalImages = 5;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % totalImages);
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.backgroundCarousel}>
      {Array.from({ length: totalImages }, (_, index) => (
        <div
          key={index}
          className={`${styles.carouselImage} ${
            index === currentImage ? styles.active : ''
          }`}
        />
      ))}
    </div>
  );
}

export default function PackPlannerHome() {
  const [selectedState, setSelectedState] = useState<string>('');
  const [locationSearch, setLocationSearch] = useState<string>('');
  const [availableCities, setAvailableCities] = useState<Array<{
    name: string;
    region?: string;
    latitude: number;
    longitude: number;
    elevation?: number;
    timezone: string;
  }>>([]);
  
  const [travelInput, setTravelInput] = useState<Partial<TravelInput>>({
    location: undefined,
    startDate: '',
    endDate: '',
    tripLength: 1,
    tripType: 'city'
  });
  
  const [checklist, setChecklist] = useState<PackingChecklist | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Collapsible sections state
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  // Update available cities when state changes
  useEffect(() => {
    if (selectedState && selectedState in MAJOR_CITIES_BY_STATE) {
      const cities = MAJOR_CITIES_BY_STATE[selectedState as keyof typeof MAJOR_CITIES_BY_STATE];
      setAvailableCities(cities);
      // Reset location when state changes
      setTravelInput(prev => ({ ...prev, location: undefined }));
      setLocationSearch('');
    } else {
      setAvailableCities([]);
    }
  }, [selectedState]);

  // Calculate trip length when dates change
  useEffect(() => {
    if (travelInput.startDate && travelInput.endDate) {
      const start = new Date(travelInput.startDate);
      const end = new Date(travelInput.endDate);
      const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      setTravelInput(prev => ({ ...prev, tripLength: Math.max(1, nights) }));
    }
  }, [travelInput.startDate, travelInput.endDate]);

  const handleLocationSelect = (location: Location) => {
    setTravelInput(prev => ({ ...prev, location }));
  };

  const toggleSection = (sectionKey: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!travelInput.location || !travelInput.startDate || !travelInput.endDate) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/generate-checklist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...travelInput,
          startDate: new Date(travelInput.startDate).toISOString(),
          endDate: new Date(travelInput.endDate).toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate checklist');
      }

      const result = await response.json();
      setChecklist(result.data);
    } catch (error) {
      console.error('Error generating checklist:', error);
      alert('Failed to generate checklist. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDaysUntilTrip = () => {
    if (!travelInput.startDate) return null;
    const start = new Date(travelInput.startDate);
    const now = new Date();
    const days = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const daysUntilTrip = getDaysUntilTrip();

  return (
    <div className={styles.container}>
      <BackgroundCarousel />
      <main className={styles.main}>
        <h1 className={styles.title}>PackPlanner</h1>
        <p className={styles.description}>
          Smart travel packing lists based on your destination, dates, and local conditions
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* State Selection */}
          <div className={styles.formGroup}>
            <label htmlFor="state">State *</label>
            <select
              id="state"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              required
            >
              <option value="">Select a state...</option>
              {US_STATES.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>

          {/* City/Location Search with Typeahead */}
          <div className={styles.formGroup}>
            <label htmlFor="location">City/Place/Region *</label>
            <LocationTypeahead
              selectedState={selectedState}
              availableCities={availableCities}
              onLocationSelect={handleLocationSelect}
              value={locationSearch}
              onChange={setLocationSearch}
            />
          </div>

          {/* Trip Type Selection */}
          <div className={styles.formGroup}>
            <label htmlFor="tripType">Trip Type</label>
            <select
              id="tripType"
              value={travelInput.tripType || 'city'}
              onChange={(e) => setTravelInput(prev => ({ ...prev, tripType: e.target.value as TripType }))}
            >
              <option value="city">City/Urban</option>
              <option value="beach">Beach</option>
              <option value="hiking">Hiking/Nature</option>
              <option value="camping">Camping</option>
              <option value="business">Business</option>
            </select>
          </div>

          {/* Date Selection */}
          <div className={styles.formGroup}>
            <label htmlFor="startDate">Start Date *</label>
            <input
              type="date"
              id="startDate"
              value={travelInput.startDate}
              onChange={(e) => setTravelInput(prev => ({ ...prev, startDate: e.target.value }))}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="endDate">End Date *</label>
            <input
              type="date"
              id="endDate"
              value={travelInput.endDate}
              onChange={(e) => setTravelInput(prev => ({ ...prev, endDate: e.target.value }))}
              required
            />
          </div>

          {/* Location Info Display */}
          {travelInput.location && (
            <div className={styles.locationInfo}>
              <h4>📍 {travelInput.location.city}, {travelInput.location.state}</h4>
              <div className={styles.locationDetails}>
                {travelInput.location.region && <span>Region: {travelInput.location.region}</span>}
                {travelInput.location.elevation && (
                  <span>Elevation: {travelInput.location.elevation.toLocaleString()} ft</span>
                )}
                {travelInput.location.latitude && travelInput.location.longitude && (
                  <span>Coordinates: {travelInput.location.latitude.toFixed(4)}, {travelInput.location.longitude.toFixed(4)}</span>
                )}
                {travelInput.location.isCustomLocation && (
                  <span className={styles.customLocation}>🔍 Custom Location</span>
                )}
                {daysUntilTrip !== null && (
                  <span className={styles.weatherSource}>
                    🌤️ {daysUntilTrip <= 16 ? 'Live forecast' : 'Climate data'}
                  </span>
                )}
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className={styles.submitButton}>
            {loading ? 'Analyzing conditions...' : 'Generate Smart Packing List'}
          </button>
        </form>

        {checklist && (
          <div className={styles.checklist}>
            <h2>Your Personalized Packing Checklist</h2>
            
            <div className={styles.summary}>
              <h3>Trip Summary</h3>
              <div className={styles.summaryGrid}>
                <div>
                  <strong>📍 Destination:</strong> {checklist.travelInput.location.city}, {checklist.travelInput.location.state}
                  {checklist.travelInput.location.region && ` (${checklist.travelInput.location.region})`}
                </div>
                <div>
                  <strong>📅 Duration:</strong> {checklist.travelInput.tripLength} night{checklist.travelInput.tripLength !== 1 ? 's' : ''}
                </div>
                <div>
                  <strong>🎯 Trip Type:</strong> {checklist.travelInput.tripType || 'City'}
                </div>
                <div>
                  <strong>🌤️ Weather Source:</strong> {checklist.summary.weatherSource === 'forecast' ? 'Live Forecast' : 'Climate Data'}
                </div>
                <div>
                  <strong>📦 Total Items:</strong> {checklist.summary.totalItems}
                </div>
                <div>
                  <strong>⚡ Essential:</strong> {checklist.summary.essentialItems} | 
                  <strong> 👍 Recommended:</strong> {checklist.summary.recommendedItems} | 
                  <strong> 💡 Optional:</strong> {checklist.summary.optionalItems}
                </div>
              </div>
            </div>

            {checklist.edgeCases.length > 0 && (
              <div className={styles.edgeCases}>
                <h3>⚠️ Special Considerations</h3>
                {checklist.edgeCases.map((edgeCase, index) => (
                  <div key={index} className={styles.edgeCase}>
                    <div className={styles.edgeCaseHeader}>
                      <strong>{edgeCase.type.replace(/_/g, ' ').toUpperCase()}</strong>
                      <span className={styles.severity}>{edgeCase.severity}</span>
                    </div>
                    <p>{edgeCase.description}</p>
                    <div className={styles.edgeCaseFooter}>
                      <small>Likelihood: {edgeCase.likelihood}%</small>
                      {edgeCase.timeframe && <small>Timeframe: {edgeCase.timeframe}</small>}
                    </div>
                    {edgeCase.recommendations && edgeCase.recommendations.length > 0 && (
                      <ul className={styles.recommendations}>
                        {edgeCase.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className={styles.items}>
              <h3>📋 Packing Items by Category</h3>
              
              {/* Group items by category */}
              {Object.entries(
                checklist.items.reduce((acc, item) => {
                  if (!acc[item.category]) {
                    acc[item.category] = [];
                  }
                  acc[item.category].push(item);
                  return acc;
                }, {} as Record<string, typeof checklist.items>)
              )
              .sort(([a], [b]) => {
                // Sort categories by importance
                const categoryOrder = ['clothing', 'documents', 'toiletries', 'electronics', 'medical', 'safety', 'outdoor', 'accessories', 'comfort', 'other'];
                return categoryOrder.indexOf(a) - categoryOrder.indexOf(b);
              })
              .map(([category, categoryItems]) => {
                const categoryEmojis: Record<string, string> = {
                  clothing: '👕',
                  documents: '📄',
                  toiletries: '🧴',
                  electronics: '🔌',
                  medical: '💊',
                  safety: '🦺',
                  outdoor: '🏕️',
                  accessories: '🎒',
                  comfort: '🛋️',
                  other: '📦'
                };

                // Sort items within category by priority
                const sortedItems = categoryItems.sort((a, b) => {
                  const priorityOrder = { essential: 0, recommended: 1, optional: 2 };
                  return priorityOrder[a.priority] - priorityOrder[b.priority];
                });

                const isCollapsed = collapsedSections[category];

                return (
                  <div key={category} className={styles.categorySection}>
                    <h4 
                      className={styles.collapsibleHeader}
                      onClick={() => toggleSection(category)}
                    >
                      <div className={styles.categoryTitle}>
                        <span className={styles.collapseIcon}>
                          {isCollapsed ? '▶️' : '🔽'}
                        </span>
                        {categoryEmojis[category] || '📦'} {category.charAt(0).toUpperCase() + category.slice(1)}
                      </div>
                      <span className={styles.categoryCount}>({categoryItems.length} items)</span>
                    </h4>
                    
                    <div className={`${styles.itemGrid} ${isCollapsed ? styles.collapsed : ''}`}>
                      {sortedItems.map(item => {
                        const priorityEmoji = item.priority === 'essential' ? '⚡' : item.priority === 'recommended' ? '👍' : '💡';
                        
                        return (
                          <div key={item.id} className={`${styles.item} ${styles[item.priority]}`}>
                            <div className={styles.itemHeader}>
                              <span className={styles.itemName}>{item.name}</span>
                              <div className={styles.itemBadges}>
                                <span className={`${styles.priorityBadge} ${styles[item.priority]}`}>
                                  {priorityEmoji} {item.priority}
                                </span>
                                <span className={styles.itemQuantity}>×{item.quantity}</span>
                              </div>
                            </div>
                            <div className={styles.itemReason}>{item.reason}</div>
                            {item.quantityReasoning && (
                              <div className={styles.quantityReason}>
                                <strong>Quantity:</strong> {item.quantityReasoning}
                              </div>
                            )}
                            {item.tags && item.tags.length > 0 && (
                              <div className={styles.itemTags}>
                                {item.tags.map(tag => (
                                  <span key={tag} className={styles.tag}>{tag}</span>
                                ))}
                              </div>
                            )}
                            {item.edgeCase && (
                              <div className={styles.itemEdgeCase}>
                                🚨 {item.edgeCase.replace(/_/g, ' ')}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
