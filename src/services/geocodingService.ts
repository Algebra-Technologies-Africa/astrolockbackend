// services/geocodingService.ts
import { Client } from '@googlemaps/google-maps-services-js';

const client = new Client({});

export const geocodingService = {
  // Reverse geocode: coordinates to city name
  async getCityFromCoordinates(lat: number, lng: number): Promise<string> {
    try {
      const response = await client.reverseGeocode({
        params: {
          latlng: { lat, lng },
          key: process.env.GOOGLE_MAPS_API_KEY || '',
        },
      });

      if (response.data.results && response.data.results.length > 0) {
        const addressComponents = response.data.results[0].address_components;
        
        // Try to find city/locality
        const city = addressComponents.find(
          (component) =>
            component.types.includes('locality') ||
            component.types.includes('administrative_area_level_2')
        );
        
        if (city) {
          return city.long_name;
        }

        // Fallback to first result formatted address
        return response.data.results[0].formatted_address;
      }

      return 'Unknown Location';
    } catch (error) {
      console.error('Geocoding error:', error);
      return 'Unknown Location';
    }
  },

  // Get multiple cities at once (batch processing)
  async getCitiesForDevices(devices: Array<{ lat: number; lng: number }>): Promise<Map<string, string>> {
    const cityCache = new Map<string, string>();

    for (const device of devices) {
      const key = `${device.lat.toFixed(4)},${device.lng.toFixed(4)}`;
      
      if (!cityCache.has(key)) {
        const city = await this.getCityFromCoordinates(device.lat, device.lng);
        cityCache.set(key, city);
        
        // Add small delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    return cityCache;
  }
};