import { NextRequest, NextResponse } from 'next/server';
import { TravelInputSchema, ApiResponse } from '@packplanner/shared-types';
import { WeatherService } from '@packplanner/weather-service';
import { PackingLogicService } from '@packplanner/packing-logic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = TravelInputSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json({
        success: false,
        error: 'Invalid input data',
        timestamp: new Date().toISOString()
      } as ApiResponse, { status: 400 });
    }

    const travelInput = validationResult.data;

    // Initialize services
    const weatherService = new WeatherService();
    const packingService = new PackingLogicService();

    // Get weather forecast and edge cases
    const [weatherConditions, edgeCases] = await Promise.all([
      weatherService.getWeatherForecast(
        travelInput.location.state,
        travelInput.startDate,
        travelInput.endDate
      ),
      weatherService.analyzeEdgeCases(
        travelInput.location.state,
        travelInput.startDate,
        travelInput.endDate
      )
    ]);

    // Generate packing checklist
    const checklist = packingService.generateChecklist(
      travelInput,
      weatherConditions,
      edgeCases
    );

    return NextResponse.json({
      success: true,
      data: checklist,
      timestamp: new Date().toISOString()
    } as ApiResponse);

  } catch (error) {
    console.error('Error generating checklist:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    } as ApiResponse, { status: 500 });
  }
}
