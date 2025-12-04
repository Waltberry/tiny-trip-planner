// client/src/components/PlaceList.tsx
import React from 'react';
import type { Place } from '../types';

interface Props {
  places: Place[];
  onAdd: (p: Place) => void;
  selectedDay: number;
}

const PlaceList: React.FC<Props> = ({ places, onAdd, selectedDay }) => (
  <div className="place-list">
    <h2>Attractions</h2>
    {places.length === 0 && <p>Search for a city to see attractions.</p>}
    <ul>
      {places.map(p => (
        <li key={p.xid} className="place-item">
          <div>
            <strong>{p.name || 'Unnamed place'}</strong>
            {p.address?.city && <span> — {p.address.city}</span>}
            {p.wikipedia_extracts?.text && (
              <p className="place-desc">
                {p.wikipedia_extracts.text.slice(0, 100)}...
              </p>
            )}
          </div>
          <button onClick={() => onAdd(p)}>
            Add to Day {selectedDay}
          </button>
        </li>
      ))}
    </ul>
  </div>
);

export default PlaceList;
