# Tiny Trip Planner 🌍

A small full-stack demo app for building simple day-by-day itineraries.

- **Frontend:** React + TypeScript + Vite + Leaflet map  
- **Backend:** Node.js + Express  
- **Mode:** Static demo data (no external API calls in this version)

You can:

- Search a supported city
- See a list of nearby attractions
- View them on a map
- Build a day-by-day itinerary by adding, reordering, and removing places

> This project is intentionally small but structured like a real app, so it’s great as a portfolio piece or a starting point for something bigger.

---

## 📸 Screenshot

Main web UI (demo data for Calgary):

![Tiny Trip Planner UI](./doc/tiny_trip_planner.png)

---

## 🎯 Demo cities

In the current static demo backend, these cities are supported:

- **Calgary, Canada**
- **Vancouver, Canada**
- **New York, United States**

If you search for any of these by name, the backend returns:

- Basic city info: `name`, `country`, `lat`, `lon`
- A list of attractions (places) around that city with:
  - `xid` (id)
  - `name`
  - `lat`, `lon`
  - optional `kinds` and `description`

---

## 🧱 Tech stack

### Frontend

- React + TypeScript
- Vite dev server
- Leaflet (via `react-leaflet`) for maps
- LocalStorage for saving the itinerary on the client side

### Backend

- Node.js + Express
- CORS + JSON middleware
- Static "demo mode" data source for cities and places

The backend exposes a small REST API under `/api` that the frontend calls.

---

## 🗂 Project structure (simplified)

```text
tiny-trip-planner/
├─ client/          # React + Vite frontend
│  ├─ src/
│  │  ├─ App.tsx
│  │  ├─ types.ts
│  │  ├─ components/
│  │  │  ├─ SearchBar.tsx
│  │  │  ├─ CitySummary.tsx
│  │  │  ├─ MapView.tsx
│  │  │  ├─ PlaceList.tsx
│  │  │  └─ ItineraryPanel.tsx
│  │  └─ ...
│  └─ ...
├─ server/          # Express backend
│  ├─ index.js
│  ├─ package.json
│  └─ .env          # NOT committed (see .gitignore)
└─ doc/
   └─ tiny_trip_planner.png   # screenshot used in this README
```

---

## 🔌 API overview (demo mode)

### `GET /api/search-city?name=Calgary`

Looks up a city by name from the static dataset.

**Response:**

```json
{
  "name": "Calgary",
  "country": "Canada",
  "lat": 51.0447,
  "lon": -114.0719
}
```

Returns `404` if the city is not in the demo dataset.

---

### `GET /api/places?lat=51.05&lon=-114.08&radius=5000&limit=10`

Returns a list of places near the provided coordinates.
In demo mode, the backend finds the **nearest demo city** to `(lat, lon)` and returns its static list of attractions.

**Response (example):**

```json
[
  {
    "xid": "calgary_tower",
    "name": "Calgary Tower",
    "lat": 51.0443,
    "lon": -114.0631,
    "kinds": "tower,viewpoint",
    "description": "Observation tower with 360° views of downtown Calgary."
  },
  {
    "xid": "calgary_zoo",
    "name": "Calgary Zoo",
    "lat": 51.045,
    "lon": -114.0316,
    "kinds": "zoo",
    "description": "Large zoo with animals from around the world."
  }
]
```

---

## ▶️ Running locally

### 1. Backend

```bash
cd server
npm install
npm run dev
```

The server will start on **[http://localhost:4000](http://localhost:4000)** and expose:

* `/` – simple health page
* `/api/health`
* `/api/search-city`
* `/api/places`

> In demo mode the backend doesn’t need any external API keys, but you can still use a `.env` file for future extensions.

---

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Vite starts the frontend on **[http://localhost:5173](http://localhost:5173)**.

* Type **Calgary**, **Vancouver**, or **New York** in the search bar.
* You’ll see a list of demo attractions and a map centered on the city.
* Add places to a day itinerary, reorder them, and remove them.
* The itinerary is saved in **LocalStorage**, so refreshing the page keeps your trip.

---

## 🚀 Future improvements

Some ideas to turn this into a “real” traveler app:

1. **Real places API**

   * Swap the static data for a real provider (e.g., OpenTripMap, Google Places, or another tourism/open data API).
   * Keep the same `/api/search-city` and `/api/places` shape so the frontend doesn’t need to change much.

2. **Database + user-generated content**

   * Add a database (PostgreSQL, Supabase, etc.) behind the backend.
   * Allow users to:

     * Create and save itineraries
     * Add custom attractions (name, coordinates, notes)
     * Share trips via public links

3. **Authentication**

   * Simple sign-in/sign-up so each user can manage their own trips.
   * Social login (Google, GitHub) if desired.

4. **Mobile apps (iOS & Android)**

   * Build a **React Native** version reusing as much logic as possible:

     * Same API endpoints
     * Same core types (`City`, `Place`, `ItineraryItem`)
   * Use native mapping (e.g., `react-native-maps`) and offline caching for travelers.

5. **Better UX for travelers**

   * Travel time estimates between attractions.
   * Day summaries (walking distance, total duration).
   * Tagging and filtering places by category (food, museums, outdoors, etc.).

````

---

## React Native architecture sketch (future mobile app)

### Overall picture

- Keep **this repo as a monorepo**:
  ```text
  tiny-trip-planner/
  ├─ apps/
  │  ├─ web/        # current React + Vite app (moved from client/)
  │  └─ mobile/     # new React Native app (Expo)
  ├─ server/        # Node + Express API
  └─ packages/
     └─ shared/     # shared TypeScript types & utilities
````


### Shared layer

**`packages/shared`**

* `types/` – export the same domain models:

  * `City`, `Place`, `ItineraryItem`
* `utils/` – date/time helpers, distance calculations, sorting, etc.
* This package is imported by both:

  * `apps/web` (your current React app)
  * `apps/mobile` (future React Native app)
  * `server` (optional, if you want type-safe API responses with TS)

---

### Mobile app structure (`apps/mobile`)

```text
apps/mobile/
├─ src/
│  ├─ api/
│  │  ├─ httpClient.ts      # axios/fetch wrapper
│  │  └─ tripService.ts     # calls /api/search-city, /api/places, /api/trips
│  ├─ screens/
│  │  ├─ CitySearchScreen.tsx
│  │  ├─ PlaceListScreen.tsx
│  │  ├─ MapScreen.tsx
│  │  ├─ ItineraryScreen.tsx
│  │  └─ SettingsScreen.tsx
│  ├─ components/
│  │  ├─ SearchBar.tsx
│  │  ├─ PlaceCard.tsx
│  │  ├─ DaySelector.tsx
│  │  └─ ItineraryList.tsx
│  ├─ navigation/
│  │  ├─ RootNavigator.tsx  # Stack + BottomTabs (React Navigation)
│  │  └─ types.ts
│  ├─ state/
│  │  ├─ useItineraryStore.ts  # Zustand or Context for itinerary
│  │  └─ useCityStore.ts
│  ├─ hooks/
│  │  ├─ useSearchCity.ts
│  │  └─ usePlaces.ts
│  ├─ config/
│  │  └─ env.ts          # base URL, feature flags
│  └─ App.tsx
└─ app.json / app.config.ts  # Expo config
```

Key libraries:

* **React Navigation** for navigation

  * Stack navigator for flows, bottom tabs for “Explore / Map / Itinerary / Settings”.
* **react-native-maps** for the map

  * Show markers for places and current day itinerary.
* **AsyncStorage** (or SQLite/Realm later) for:

  * Offline storage of itineraries.
  * Caching recent cities and places.
* **Axios or fetch** for HTTP calls to your **existing Express API**.

---

### Backend / API layer (reused)

Your current Express API becomes the “backend for both”:

* `/api/search-city` – used by both web and mobile
* `/api/places` – used by both
* Future:

  * `/api/trips` – CRUD endpoints for saving itineraries to a real DB
  * `/api/auth` – OAuth / JWT endpoints

Later, you can put the server behind:

* A simple Node + PostgreSQL stack (e.g., using Prisma or Knex), or
* A hosted BaaS like Supabase if you want speed.

---

### Data & state flow in the mobile app

1. **User opens app**

   * App loads last used city + itinerary from AsyncStorage into the `ItineraryStore`/`CityStore`.

2. **Search city (CitySearchScreen)**

   * Calls `tripService.searchCity(name) → /api/search-city`.
   * On success:

     * Update `CityStore` with `City`.
     * Navigate to `MapScreen` or `PlaceListScreen`.

3. **Fetch places**

   * `tripService.getPlaces(city.lat, city.lon) → /api/places`.
   * Store in memory (`CityStore` / `PlacesStore`).
   * Optionally cache in AsyncStorage.

4. **Build itinerary (ItineraryScreen)**

   * Add/remove/reorder `ItineraryItem`s using `useItineraryStore`.
   * Persist to AsyncStorage on every change.
   * Later: sync to server `/api/trips` when authenticated.

5. **Map view (MapScreen)**

   * Show markers for:

     * All places around the city
     * Highlighted markers for places in the selected day itinerary.
   * Tapping a marker opens a bottom sheet with “Add to Day X”.

---

### Extra “nice to have” pieces

* **Design system / theming**

  * Create shared UI components (buttons, cards, typography) used in web + mobile (via React Native Web, if you want to go that far).
* **Feature flags**

  * Simple feature toggles (`demoMode`, `useRemoteAPI`) to switch between static data and live API.
* **Offline-first**

  * Queue itinerary changes while offline;
  * Sync with backend once connection comes back.

---