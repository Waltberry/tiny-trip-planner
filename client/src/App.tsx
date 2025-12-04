import React, { useEffect, useState } from 'react';
import type { City, Place, ItineraryItem } from './types';
import SearchBar from './components/SearchBar';
import CitySummary from './components/CitySummary';
import MapView from './components/MapView';
import PlaceList from './components/PlaceList';
import ItineraryPanel from './components/ItineraryPanel';

const API_BASE = 'http://localhost:4000/api';

const App: React.FC = () => {
  const [cityQuery, setCityQuery] = useState('');
  const [city, setCity] = useState<City | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  const [selectedDay, setSelectedDay] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load itinerary from localStorage
  useEffect(() => {
    const raw = localStorage.getItem('tiny-trip-itinerary');
    if (raw) {
      try {
        setItinerary(JSON.parse(raw));
      } catch {
        console.warn('Failed to parse itinerary, resetting');
      }
    }
  }, []);

  // Persist on change
  useEffect(() => {
    localStorage.setItem('tiny-trip-itinerary', JSON.stringify(itinerary));
  }, [itinerary]);

  const handleSearchCity = async (q: string) => {
    setCityQuery(q);
    if (!q.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const resp = await fetch(`${API_BASE}/search-city?name=${encodeURIComponent(q)}`);
      if (!resp.ok) {
        const errorBody = await resp.json().catch(() => ({}));
        throw new Error(errorBody.error || 'Failed to search city');
      }

      const data = await resp.json();
      console.log('search-city response', data); // helpful while debugging

      if (data.lat == null || data.lon == null) {
        throw new Error('City lookup did not return coordinates');
      }

      const nextCity: City = {
        name: data.name,
        country: data.country,
        lat: data.lat,
        lon: data.lon,
      };
      setCity(nextCity);

      // Fetch nearby places only after we have valid coords
      const placesResp = await fetch(
        `${API_BASE}/places?lat=${nextCity.lat}&lon=${nextCity.lon}&radius=5000&limit=30`
      );

      if (!placesResp.ok) {
        const errorBody = await placesResp.json().catch(() => ({}));
        throw new Error(errorBody.error || 'Failed to fetch places');
      }

      const placesData: Place[] = await placesResp.json();
      setPlaces(placesData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong');
      setPlaces([]);
      setCity(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToDay = (place: Place, day: number) => {
    setItinerary(prev => {
      const existingForDay = prev.filter(i => i.day === day);
      if (existingForDay.some(i => i.place.xid === place.xid)) {
        return prev; // already added
      }
      const maxOrder = existingForDay.reduce((m, i) => Math.max(m, i.order), 0);
      return [...prev, { day, place, order: maxOrder + 1 }];
    });
  };

  const handleRemoveFromDay = (xid: string, day: number) => {
    setItinerary(prev => prev.filter(i => !(i.day === day && i.place.xid === xid)));
  };

  const handleReorder = (day: number, xid: string, direction: 'up' | 'down') => {
    setItinerary(prev => {
      const itemsForDay = prev.filter(i => i.day === day).sort((a, b) => a.order - b.order);
      const idx = itemsForDay.findIndex(i => i.place.xid === xid);
      if (idx === -1) return prev;

      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= itemsForDay.length) return prev;

      const temp = itemsForDay[idx].order;
      itemsForDay[idx].order = itemsForDay[swapIdx].order;
      itemsForDay[swapIdx].order = temp;

      const others = prev.filter(i => i.day !== day);
      return [...others, ...itemsForDay];
    });
  };

  const daysInUse = Array.from(new Set(itinerary.map(i => i.day))).sort((a, b) => a - b);
  const itineraryForSelectedDay = itinerary
    .filter(i => i.day === selectedDay)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Tiny Trip Planner</h1>
        <p>Search a city, pick attractions, build a simple day-by-day plan.</p>
      </header>

      <SearchBar onSearch={handleSearchCity} loading={loading} />

      {error && <div className="error">{error}</div>}

      {city && (
        <CitySummary
          city={city}
          placesCount={places.length}
        />
      )}

      <main className="app-main">
        <section className="left-pane">
          <PlaceList
            places={places}
            onAdd={(p) => handleAddToDay(p, selectedDay)}
            selectedDay={selectedDay}
          />
        </section>

        <section className="right-pane">
          <MapView
            city={city}
            places={places}
            itinerary={itineraryForSelectedDay}
          />
          <ItineraryPanel
            selectedDay={selectedDay}
            daysInUse={daysInUse}
            setSelectedDay={setSelectedDay}
            items={itineraryForSelectedDay}
            onRemove={handleRemoveFromDay}
            onReorder={handleReorder}
          />
        </section>
      </main>
    </div>
  );
};

export default App;
