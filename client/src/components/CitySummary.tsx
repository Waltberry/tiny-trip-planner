// client/src/components/CitySummary.tsx
import React from 'react';
import { City } from '../types';

interface Props {
  city: City;
  placesCount: number;
}

const CitySummary: React.FC<Props> = ({ city, placesCount }) => (
  <div className="city-summary">
    <h2>{city.name}, {city.country}</h2>
    <p>Found {placesCount} nearby attractions.</p>
  </div>
);

export default CitySummary;
