// server/index.js
require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;
const API_KEY = process.env.OPENTRIPMAP_API_KEY;

app.use(cors());
app.use(express.json());

const OTM_BASE = 'https://api.opentripmap.com/0.1/en';

// 1) Search city by name → lat/lon
app.get('/api/search-city', async (req, res) => {
  const { name } = req.query;
  if (!name) return res.status(400).json({ error: 'name query is required' });

  try {
    const resp = await axios.get(`${OTM_BASE}/places/geoname`, {
      params: { name, apikey: API_KEY }
    });
    res.json(resp.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to search city' });
  }
});

// 2) Get places around a coordinate (radius + limit)
app.get('/api/places', async (req, res) => {
  const { lat, lon, radius = 5000, limit = 20 } = req.query;
  if (!lat || !lon) return res.status(400).json({ error: 'lat and lon are required' });

  try {
    // First list of place ids
    const listResp = await axios.get(`${OTM_BASE}/places/radius`, {
      params: {
        apikey: API_KEY,
        radius,
        lon,
        lat,
        kinds: 'interesting_places,tourist_facilities',
        limit
      }
    });

    const places = listResp.data.features || [];
    const detailedPromises = places.map(p =>
      axios.get(`${OTM_BASE}/places/xid/${p.properties.xid}`, {
        params: { apikey: API_KEY }
      }).then(r => r.data)
    );

    const detailed = await Promise.all(detailedPromises);
    res.json(detailed);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch places' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
