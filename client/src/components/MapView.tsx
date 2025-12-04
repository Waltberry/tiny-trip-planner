// MapView.tsx
import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { City, Place, ItineraryItem } from '../types';

type MapViewProps = {
  city: City | null;
  places: Place[];
  itinerary: ItineraryItem[];
};

const Recenter: React.FC<{ city: City | null }> = ({ city }) => {
  const map = useMap();

  React.useEffect(() => {
    if (
      city &&
      typeof city.lat === 'number' &&
      typeof city.lon === 'number'
    ) {
      map.setView([city.lat, city.lon], 13);
    }
  }, [city, map]);

  return null;
};

const MapView: React.FC<MapViewProps> = ({ city, places, itinerary }) => {
  // Fallback center if no city/places yet
  const center: [number, number] =
    city && typeof city.lat === 'number' && typeof city.lon === 'number'
      ? [city.lat, city.lon]
      : places.length > 0 &&
        typeof places[0].lat === 'number' &&
        typeof places[0].lon === 'number'
      ? [places[0].lat, places[0].lon]
      : [51.0447, -114.0719]; // Calgary default, why not 🙂

  return (
    <div className="map-container" style={{ height: '280px' }}>
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter city={city} />

        {places.map((p) => (
          <Marker key={p.xid} position={[p.lat, p.lon]}>
            <Popup>
              <strong>{p.name}</strong>
              {p.kinds && <div>{p.kinds}</div>}
            </Popup>
          </Marker>
        ))}

        {itinerary.map((item) => (
          <Marker
            key={`itinerary-${item.place.xid}`}
            position={[item.place.lat, item.place.lon]}
          >
            <Popup>
              <strong>{item.place.name}</strong>
              <div>Day {item.day}</div>
              <div>Order: {item.order}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
