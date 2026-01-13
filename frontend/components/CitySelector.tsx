'use client'

import { useState } from 'react'
import { findNearestPhysicalStore } from '@/lib/store-finder-client'

interface CitySelectorProps {
  onStoreSelected: (store: any) => void
}

/**
 * CitySelector Component
 * Allows users to manually select a city when location permission is denied
 * 
 * NOTE: This uses hardcoded city coordinates for manual selection only.
 * Store discovery should use Google Places API or location-based search.
 * Products should be fetched using the Google scraper API (no hardcoded products).
 */
export default function CitySelector({ onStoreSelected }: CitySelectorProps) {
  const [selectedCity, setSelectedCity] = useState<string>('')

  // Major cities with their coordinates (for manual selection only)
  // NOTE: Store discovery should prefer Google Places API over hardcoded stores
  const cities = [
    { name: 'New York, USA', lat: 40.7128, lon: -74.0060 },
    { name: 'Los Angeles, USA', lat: 34.0522, lon: -118.2437 },
    { name: 'London, UK', lat: 51.5074, lon: -0.1278 },
    { name: 'Paris, France', lat: 48.8566, lon: 2.3522 },
    { name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503 },
    { name: 'Sydney, Australia', lat: -33.8688, lon: 151.2093 },
    { name: 'Toronto, Canada', lat: 43.6532, lon: -79.3832 },
    { name: 'Dubai, UAE', lat: 25.2048, lon: 55.2708 },
    { name: 'Mumbai, India', lat: 19.0760, lon: 72.8777 },
    { name: 'Singapore', lat: 1.3521, lon: 103.8198 },
    { name: 'Berlin, Germany', lat: 52.5200, lon: 13.4050 },
    { name: 'São Paulo, Brazil', lat: -23.5505, lon: -46.6333 },
    { name: 'Mexico City, Mexico', lat: 19.4326, lon: -99.1332 },
    { name: 'Karachi, Pakistan', lat: 24.8607, lon: 67.0011 },
    { name: 'Lahore, Pakistan', lat: 31.5204, lon: 74.3587 },
    { name: 'Islamabad, Pakistan', lat: 33.6844, lon: 73.0479 },
  ]

  const handleCitySelect = (cityName: string) => {
    setSelectedCity(cityName)
    const city = cities.find(c => c.name === cityName)
    if (city) {
      const result = findNearestPhysicalStore(city.lat, city.lon, false)
      if (result) {
        onStoreSelected({
          ...result.store,
          distanceKm: result.distanceKm,
          distanceMiles: result.distanceMiles
        })
      }
    }
  }

  return (
    <div className="luxury-card border-mind-violet/30 p-6">
      <h3 
        className="text-xl font-bold text-white mb-4"
        style={{ fontFamily: 'Cormorant Garamond, serif' }}
      >
        Select Your City
      </h3>
      <p 
        className="text-white/60 mb-4 text-sm"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        Choose a city to find the nearest skincare store:
      </p>
      <select
        value={selectedCity}
        onChange={(e) => handleCitySelect(e.target.value)}
        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-mind-violet focus:ring-2 focus:ring-mind-violet/20"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        <option value="">-- Select a city --</option>
        {cities.map((city) => (
          <option key={city.name} value={city.name} className="bg-[#050505] text-white">
            {city.name}
          </option>
        ))}
      </select>
    </div>
  )
}

