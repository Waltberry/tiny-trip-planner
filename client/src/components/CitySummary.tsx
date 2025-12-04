import React from 'react';
import type { City } from '../types';

type CitySummaryProps = {
  city: City;
  placesCount: number;
};

const CitySummary: React.FC<CitySummaryProps> = ({ city, placesCount }) => {
  return (
    <div className="city-summary">
      <strong>{city.name}</strong>
      {city.country && <> · {city.country}</>}
      {Number.isFinite(city.lat) && Number.isFinite(city.lon) && (
        <span>
          {' '}
          · ({city.lat.toFixed(3)}, {city.lon.toFixed(3)})
        </span>
      )}
      <span> — {placesCount} places found</span>
    </div>
  );
};

export default CitySummary;
