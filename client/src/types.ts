export interface City {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export interface Place {
  xid: string;
  name: string;
  lat: number;
  lon: number;
  kinds?: string;
  address?: {
    road?: string;
    house_number?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  wikipedia_extracts?: {
    text?: string;
  };
  url?: string;
}

export interface ItineraryItem {
  day: number;
  place: Place;
  order: number;
}
