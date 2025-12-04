// client/src/types.ts

export type City = {
  name: string;
  country: string;
  lat: number;
  lon: number;
};

export type Place = {
  xid: string;
  name: string;
  lat: number;
  lon: number;
  kinds?: string;
  rate?: number;
  address?: string;
  description?: string;
};

export type ItineraryItem = {
  day: number;
  order: number;
  place: Place;
};
