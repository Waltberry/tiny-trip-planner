// client/src/components/ItineraryPanel.tsx
import React from 'react';
import type { ItineraryItem } from '../types';

interface Props {
  selectedDay: number;
  daysInUse: number[];
  setSelectedDay: (d: number) => void;
  items: ItineraryItem[];
  onRemove: (xid: string, day: number) => void;
  onReorder: (day: number, xid: string, direction: 'up' | 'down') => void;
}

const ItineraryPanel: React.FC<Props> = ({
  selectedDay,
  daysInUse,
  setSelectedDay,
  items,
  onRemove,
  onReorder
}) => {
  const maxDay = Math.max(3, ...daysInUse, selectedDay); // allow min 3 days
  const allDays = Array.from({ length: maxDay }, (_, i) => i + 1);

  return (
    <div className="itinerary-panel">
      <div className="day-selector">
        <span>Day: </span>
        {allDays.map(day => (
          <button
            key={day}
            className={day === selectedDay ? 'active' : ''}
            onClick={() => setSelectedDay(day)}
          >
            {day}
          </button>
        ))}
      </div>

      <h2>Itinerary for Day {selectedDay}</h2>
      {items.length === 0 && <p>No stops yet. Add attractions from the left.</p>}

      <ol className="itinerary-list">
        {items.map((item, idx) => (
          <li key={item.place.xid} className="itinerary-item">
            <div>
              <strong>{idx + 1}. {item.place.name}</strong>
              {item.place.address?.city && (
                <span> — {item.place.address.city}</span>
              )}
            </div>
            <div className="itinerary-actions">
              <button onClick={() => onReorder(item.day, item.place.xid, 'up')}>↑</button>
              <button onClick={() => onReorder(item.day, item.place.xid, 'down')}>↓</button>
              <button onClick={() => onRemove(item.place.xid, item.day)}>Remove</button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default ItineraryPanel;
