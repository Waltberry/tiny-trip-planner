// // server/index.js
// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const axios = require('axios');

// const app = express();

// // ----- Config -----
// const PORT = process.env.PORT || 4000;
// const OPENTRIPMAP_API_KEY = process.env.OPENTRIPMAP_API_KEY;
// const OTM_BASE = 'https://api.opentripmap.com/0.1/en/places';

// if (!OPENTRIPMAP_API_KEY) {
//   console.error('❌ Missing OPENTRIPMAP_API_KEY in .env');
// }

// // ----- Middleware -----
// app.use(cors());
// app.use(express.json());

// // ----- Basic routes -----
// app.get('/', (req, res) => {
//   res.send('Tiny Trip Planner API is running 🚀');
// });

// app.get('/api/health', (req, res) => {
//   res.json({ status: 'ok', message: 'Tiny Trip Planner backend alive' });
// });

// // =====================================================
// // 1) /api/search-city  →  use OpenTripMap geoname
// // =====================================================
// app.get('/api/search-city', async (req, res) => {
//   const { name } = req.query;
//   if (!name) {
//     return res.status(400).json({ error: 'name query is required' });
//   }

//   if (!OPENTRIPMAP_API_KEY) {
//     return res.status(500).json({
//       error: 'Server misconfigured: missing OPENTRIPMAP_API_KEY',
//     });
//   }

//   try {
//     const resp = await axios.get(`${OTM_BASE}/geoname`, {
//       params: {
//         apikey: OPENTRIPMAP_API_KEY,
//         name,
//       },
//     });

//     const data = resp.data;
//     console.log('🔍 geoname response for', name, ':', data);

//     if (data.status !== 'OK') {
//       return res
//         .status(404)
//         .json({ error: `City not found: ${name}`, raw: data });
//     }

//     // Normalize shape for frontend
//     const city = {
//       name: data.name,
//       country: data.country,
//       lat: data.lat,
//       lon: data.lon,
//     };

//     res.json(city);
//   } catch (err) {
//     console.error(
//       '❌ Error calling OpenTripMap geoname:',
//       err.response?.data || err.message
//     );
//     const status = err.response?.status || 500;
//     res.status(status).json({
//       error: 'Failed to search city via OpenTripMap',
//       detail: err.response?.data || null,
//     });
//   }
// });

// // =====================================================
// // 2) /api/places  →  radius search + optional POI details
// // =====================================================
// app.get('/api/places', async (req, res) => {
//   const {
//     lat,
//     lon,
//     radius = 5000,
//     limit = 20,
//     rate = 2,
//   } = req.query;

//   if (!OPENTRIPMAP_API_KEY) {
//     return res.status(500).json({
//       error: 'Server misconfigured: missing OPENTRIPMAP_API_KEY',
//     });
//   }

//   if (!lat || !lon) {
//     return res
//       .status(400)
//       .json({ error: 'lat and lon query params are required' });
//   }

//   try {
//     // 1) Get list of nearby places (simple JSON array)
//     const listResp = await axios.get(`${OTM_BASE}/radius`, {
//       params: {
//         apikey: OPENTRIPMAP_API_KEY,
//         lat,
//         lon,
//         radius,
//         limit,
//         rate,
//         format: 'json', // returns an ARRAY, not a FeatureCollection
//       },
//     });

//     const raw = listResp.data;
//     console.log(
//       '📍 OpenTripMap radius raw for',
//       { lat, lon, radius, limit },
//       '\n',
//       JSON.stringify(raw, null, 2)
//     );

//     if (!Array.isArray(raw)) {
//       console.error('Unexpected OpenTripMap radius response shape');
//       return res
//         .status(500)
//         .json({ error: 'Unexpected OpenTripMap radius response shape' });
//     }

//     // 2) For each place, fetch detailed info (description, address, etc.)
//     const detailedPromises = raw.map(async (item) => {
//       const xid = item.xid;
//       try {
//         const poiResp = await axios.get(`${OTM_BASE}/xid/${xid}`, {
//           params: {
//             apikey: OPENTRIPMAP_API_KEY,
//           },
//         });
//         const poi = poiResp.data;

//         const latFinal = item.point?.lat ?? poi.point?.lat;
//         const lonFinal = item.point?.lon ?? poi.point?.lon;

//         const addressParts = [];
//         if (poi.address?.road) addressParts.push(poi.address.road);
//         if (poi.address?.city) addressParts.push(poi.address.city);
//         if (poi.address?.country) addressParts.push(poi.address.country);

//         const description =
//           poi.wikipedia_extracts?.text ||
//           poi.wikipedia_extracts?.html ||
//           poi.info?.descr ||
//           null;

//         return {
//           xid,
//           name: item.name || poi.name,
//           lat: latFinal,
//           lon: lonFinal,
//           kinds: item.kinds || poi.kinds,
//           rate: item.rate || poi.rate,
//           address: addressParts.length ? addressParts.join(', ') : null,
//           description,
//         };
//       } catch (innerErr) {
//         console.error(
//           `Error fetching details for xid=${xid}:`,
//           innerErr.response?.data || innerErr.message
//         );
//         // Fallback to minimal data
//         return {
//           xid,
//           name: item.name,
//           lat: item.point?.lat,
//           lon: item.point?.lon,
//           kinds: item.kinds,
//           rate: item.rate,
//         };
//       }
//     });

//     const detailed = await Promise.all(detailedPromises);
//     res.json(detailed);
//   } catch (err) {
//     console.error(
//       '❌ Error calling OpenTripMap radius:',
//       err.response?.data || err.message
//     );
//     const status = err.response?.status || 500;
//     res.status(status).json({
//       error: 'Failed to fetch places from OpenTripMap',
//       detail: err.response?.data || null,
//     });
//   }
// });

// // ----- Start server -----
// app.listen(PORT, () => {
//   console.log(`Server listening on http://localhost:${PORT}`);
// });

// server/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// ---- Demo city dataset ----
const DEMO_CITIES = {
  calgary: {
    name: 'Calgary',
    country: 'Canada',
    lat: 51.0447,
    lon: -114.0719,
  },
  vancouver: {
    name: 'Vancouver',
    country: 'Canada',
    lat: 49.2827,
    lon: -123.1207,
  },
  'new york': {
    name: 'New York',
    country: 'United States',
    lat: 40.7128,
    lon: -74.0060,
  },
};

// Demo places per city (rough coordinates are fine for our map)
const DEMO_PLACES = {
  calgary: [
    {
      xid: 'calgary_tower',
      name: 'Calgary Tower',
      lat: 51.0443,
      lon: -114.0631,
      kinds: 'tower,viewpoint',
      description: 'Observation tower with 360° views of downtown Calgary.',
    },
    {
      xid: 'glenbow_museum',
      name: 'Glenbow Museum',
      lat: 51.0446,
      lon: -114.0634,
      kinds: 'museum,art',
      description: 'Art and history museum showcasing Western Canadian culture.',
    },
    {
      xid: 'princes_island_park',
      name: "Prince's Island Park",
      lat: 51.0532,
      lon: -114.0708,
      kinds: 'park,nature',
      description: 'Riverside park with walking paths and city skyline views.',
    },
    {
      xid: 'heritage_park',
      name: 'Heritage Park Historical Village',
      lat: 50.9860,
      lon: -114.1166,
      kinds: 'museum,park',
      description: 'Historical village with heritage buildings and rides.',
    },
    {
      xid: 'calgary_zoo',
      name: 'Calgary Zoo',
      lat: 51.0450,
      lon: -114.0316,
      kinds: 'zoo',
      description: 'Large zoo with animals from around the world.',
    },
  ],
  vancouver: [
    {
      xid: 'stanley_park',
      name: 'Stanley Park',
      lat: 49.3043,
      lon: -123.1443,
      kinds: 'park,nature',
      description: 'Huge urban park with seawall, forest trails and beaches.',
    },
    {
      xid: 'granville_island',
      name: 'Granville Island',
      lat: 49.2706,
      lon: -123.1340,
      kinds: 'market,food',
      description: 'Public market and arts district on a small peninsula.',
    },
    {
      xid: 'capilano_bridge',
      name: 'Capilano Suspension Bridge',
      lat: 49.3429,
      lon: -123.1149,
      kinds: 'bridge,viewpoint',
      description: 'Famous suspension bridge over a forested canyon.',
    },
  ],
  'new york': [
    {
      xid: 'central_park',
      name: 'Central Park',
      lat: 40.7829,
      lon: -73.9654,
      kinds: 'park,nature',
      description: 'Iconic urban park in the heart of Manhattan.',
    },
    {
      xid: 'times_square',
      name: 'Times Square',
      lat: 40.7580,
      lon: -73.9855,
      kinds: 'square,shopping',
      description: 'Busy commercial and entertainment hub with bright lights.',
    },
    {
      xid: 'brooklyn_bridge',
      name: 'Brooklyn Bridge',
      lat: 40.7061,
      lon: -73.9969,
      kinds: 'bridge,viewpoint',
      description: 'Historic bridge with skyline views and pedestrian path.',
    },
  ],
};

// Helper: find which demo city is closest to a lat/lon
function findNearestCity(lat, lon) {
  const latNum = Number(lat);
  const lonNum = Number(lon);
  if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
    return null;
  }

  let bestKey = null;
  let bestDist = Infinity;

  for (const [key, city] of Object.entries(DEMO_CITIES)) {
    const dLat = city.lat - latNum;
    const dLon = city.lon - lonNum;
    const dist2 = dLat * dLat + dLon * dLon;
    if (dist2 < bestDist) {
      bestDist = dist2;
      bestKey = key;
    }
  }
  return bestKey;
}

// ---- Routes ----
app.get('/', (req, res) => {
  res.send('Tiny Trip Planner API is running 🚀 (demo mode, static data)');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Tiny Trip Planner backend alive (demo)' });
});

// Search a city by name (Calgary, Vancouver, New York)
app.get('/api/search-city', (req, res) => {
  const rawName = (req.query.name || '').toString().trim();
  if (!rawName) {
    return res.status(400).json({ error: 'name query is required' });
  }

  const key = rawName.toLowerCase();
  const city = DEMO_CITIES[key];
  if (!city) {
    return res.status(404).json({
      error: `City "${rawName}" not in demo dataset`,
      supportedCities: Object.values(DEMO_CITIES).map((c) => c.name),
    });
  }

  return res.json(city);
});

// List places near a coordinate (we map coords back to nearest demo city)
app.get('/api/places', (req, res) => {
  const { lat, lon, limit = 20 } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ error: 'lat and lon are required' });
  }

  const cityKey = findNearestCity(lat, lon);
  if (!cityKey) {
    return res
      .status(500)
      .json({ error: 'Could not match coordinates to any demo city' });
  }

  const allPlaces = DEMO_PLACES[cityKey] || [];
  const n = Math.min(allPlaces.length, Number(limit) || allPlaces.length);
  return res.json(allPlaces.slice(0, n));
});

// ---- Start server ----
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

