// client/src/components/MapView.tsx
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { City, Place, ItineraryItem } from '../types';

interface Props {
  city: City | null;
  places: Place[];
  itinerary: ItineraryItem[];
}

// Helper to pan when city changes
const Recenter: React.FC<{ city: City | null }> = ({ city }) => {
  const map = useMap();
  useEffect(() => {
    if (city) {
      map.setView([city.lat, city.lon], 13);
    }
  }, [city, map]);
  return null;
};

const MapView: React.FC<Props> = ({ city, places, itinerary }) => {
  const defaultCenter: [number, number] = city ? [city.lat, city.lon] : [51.0447, -114.0719]; // Calgary fallback

  // Fix Marker icon (Leaflet default path issue in bundlers)
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });

  const itineraryIds = new Set(itinerary.map(i => i.place.xid));

  return (
    <div className="map-container">
      <MapContainer center={defaultCenter} zoom={12} style={{ height: '300px', width: '100%' }}>
        <Recenter city={city} />
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {places.map(p => (
          <Marker key={p.xid} position={[p.point?.lat || p.lat, p.point?.lon || p.lon]}>
            <Popup>
              <strong>{p.name || 'Unknown place'}</strong>
              {p.wikipedia_extracts?.text && (
                <p style={{ fontSize: '0.8rem' }}>
                  {p.wikipedia_extracts.text.slice(0, 120)}...
                </p>
              )}
              {itineraryIds.has(p.xid) && (
                <p><em>In today&apos;s itinerary</em></p>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
