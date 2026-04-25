const express = require('express');
const router = express.Router();
const https = require('https');

const OLA_KEY = process.env.OLA_MAPS_KEY || 'Q3UReGkvUKfTAy5cTyce4KPyjHL3e04f5X34TPEu';

// Generic Ola Maps proxy — called from frontend, forwarded server-side (bypasses CORS/allowlist)
function olaRequest(path) {
  return new Promise((resolve, reject) => {
    const url = `https://api.olamaps.io${path}${path.includes('?') ? '&' : '?'}api_key=${OLA_KEY}`;
    const req = https.get(url, {
      headers: {
        'User-Agent': 'ParkEase/1.0',
        'Accept': 'application/json',
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    req.setTimeout(8000, () => { req.destroy(); reject(new Error('Timeout')); });
  });
}

// Autocomplete — Ola Maps Places API
router.get('/autocomplete', async (req, res) => {
  try {
    const { input, location } = req.query;
    if (!input || input.length < 2) return res.json({ predictions: [] });

    let path = `/places/v1/autocomplete?input=${encodeURIComponent(input)}&language=en`;
    if (location) path += `&location=${location}`;

    const result = await olaRequest(path);

    if (result.status === 200 && result.body?.predictions) {
      return res.json({ predictions: result.body.predictions, source: 'ola' });
    }

    // Fallback: use Nominatim (OpenStreetMap) — no key needed, works from server
    const nomResult = await nominatimSearch(input);
    res.json({ predictions: nomResult, source: 'nominatim' });
  } catch (e) {
    const nomResult = await nominatimSearch(req.query.input || '').catch(() => []);
    res.json({ predictions: nomResult, source: 'nominatim_fallback' });
  }
});

// Geocode — get lat/lng for an address
router.get('/geocode', async (req, res) => {
  try {
    const { address } = req.query;
    const path = `/places/v1/geocode?address=${encodeURIComponent(address)}`;
    const result = await olaRequest(path);

    if (result.status === 200 && result.body?.geocodingResults?.length > 0) {
      const r = result.body.geocodingResults[0];
      return res.json({
        lat: r.geometry.location.lat,
        lng: r.geometry.location.lng,
        formatted: r.formatted_address,
        source: 'ola'
      });
    }

    // Nominatim fallback
    const nom = await nominatimGeocode(address);
    res.json(nom);
  } catch (e) {
    const nom = await nominatimGeocode(req.query.address || '').catch(() => ({ lat: 17.385, lng: 78.4867 }));
    res.json(nom);
  }
});

// Directions with real ETA — Ola Maps Routing API
router.get('/directions', async (req, res) => {
  try {
    const { origin, destination, mode = 'driving' } = req.query;
    // origin and destination as "lat,lng"
    const path = `/routing/v1/directions?origin=${origin}&destination=${destination}&mode=${mode}&alternatives=false&steps=false&overview=simplified&language=en&traffic_metadata=true`;
    const result = await olaRequest(path);

    if (result.status === 200 && result.body?.routes?.length > 0) {
      const route = result.body.routes[0];
      const leg = route.legs?.[0];
      return res.json({
        distanceM: leg?.distance?.value || 0,
        distanceText: leg?.distance?.text || '—',
        durationS: leg?.duration?.value || 0,
        durationText: leg?.duration?.text || '—',
        durationInTrafficS: leg?.duration_in_traffic?.value || leg?.duration?.value || 0,
        durationInTrafficText: leg?.duration_in_traffic?.text || leg?.duration?.text || '—',
        summary: route.summary || '',
        source: 'ola'
      });
    }

    // Fallback: haversine estimate
    const [oLat, oLng] = origin.split(',').map(Number);
    const [dLat, dLng] = destination.split(',').map(Number);
    const distM = haversine(oLat, oLng, dLat, dLng) * 1000;
    const speeds = { driving: 28, walking: 5, cycling: 15 };
    const kmh = speeds[mode] || 28;
    const durationS = Math.round((distM / 1000) / kmh * 3600) + 180;
    res.json({
      distanceM: Math.round(distM),
      distanceText: `${(distM / 1000).toFixed(1)} km`,
      durationS,
      durationText: formatDuration(durationS),
      durationInTrafficS: durationS + 300,
      durationInTrafficText: formatDuration(durationS + 300),
      source: 'estimate'
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Distance matrix — multiple origins to one destination
router.post('/distancematrix', async (req, res) => {
  try {
    const { origins, destination } = req.body; // origins: [{lat,lng}], destination: {lat,lng}
    const originsStr = origins.map(o => `${o.lat},${o.lng}`).join('|');
    const destStr = `${destination.lat},${destination.lng}`;
    const path = `/routing/v1/distanceMatrix?origins=${originsStr}&destinations=${destStr}&mode=driving`;
    const result = await olaRequest(path);

    if (result.status === 200 && result.body?.rows) {
      const rows = result.body.rows.map((row, i) => {
        const el = row.elements?.[0];
        return {
          origin: origins[i],
          distanceM: el?.distance?.value || 0,
          distanceText: el?.distance?.text || '—',
          durationS: el?.duration?.value || 0,
          durationText: el?.duration?.text || '—',
          durationInTrafficS: el?.duration_in_traffic?.value || el?.duration?.value || 0,
          durationInTrafficText: el?.duration_in_traffic?.text || el?.duration?.text || '—',
        };
      });
      return res.json({ rows, source: 'ola' });
    }

    // Fallback
    const rows = origins.map(o => {
      const distM = haversine(o.lat, o.lng, destination.lat, destination.lng) * 1000;
      const dS = Math.round((distM / 1000) / 28 * 3600) + 120;
      return {
        origin: o,
        distanceM: Math.round(distM),
        distanceText: `${(distM/1000).toFixed(1)} km`,
        durationS: dS,
        durationText: formatDuration(dS),
        durationInTrafficS: dS + 240,
        durationInTrafficText: formatDuration(dS + 240),
      };
    });
    res.json({ rows, source: 'estimate' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---- Helpers ----
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function formatDuration(seconds) {
  const m = Math.round(seconds / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m/60)}h ${m%60}m`;
}

async function nominatimSearch(query) {
  return new Promise((resolve) => {
    const url = `/search?q=${encodeURIComponent(query + ' India')}&format=json&limit=6&addressdetails=1&countrycodes=in`;
    const req = https.get(`https://nominatim.openstreetmap.org${url}`, {
      headers: { 'User-Agent': 'ParkEase/1.0 (parkease@vnrvjiet.in)' }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const results = JSON.parse(data);
          resolve(results.map(r => ({
            description: r.display_name,
            place_id: r.place_id,
            geometry: { location: { lat: parseFloat(r.lat), lng: parseFloat(r.lon) } },
            types: [r.type],
            structured_formatting: {
              main_text: r.display_name.split(',')[0],
              secondary_text: r.display_name.split(',').slice(1, 3).join(',').trim()
            }
          })));
        } catch { resolve([]); }
      });
    });
    req.on('error', () => resolve([]));
    req.setTimeout(5000, () => { req.destroy(); resolve([]); });
  });
}

async function nominatimGeocode(address) {
  return new Promise((resolve) => {
    const url = `/search?q=${encodeURIComponent(address + ' India')}&format=json&limit=1&countrycodes=in`;
    const req = https.get(`https://nominatim.openstreetmap.org${url}`, {
      headers: { 'User-Agent': 'ParkEase/1.0 (parkease@vnrvjiet.in)' }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const r = JSON.parse(data)[0];
          if (r) resolve({ lat: parseFloat(r.lat), lng: parseFloat(r.lon), formatted: r.display_name, source: 'nominatim' });
          else resolve({ lat: 17.385, lng: 78.4867, formatted: address, source: 'default' });
        } catch { resolve({ lat: 17.385, lng: 78.4867, formatted: address, source: 'error' }); }
      });
    });
    req.on('error', () => resolve({ lat: 17.385, lng: 78.4867, formatted: address, source: 'error' }));
    req.setTimeout(5000, () => { req.destroy(); resolve({ lat: 17.385, lng: 78.4867, formatted: address, source: 'timeout' }); });
  });
}

module.exports = router;

// Reverse geocode — lat/lng → readable address
router.get('/reversegeocode', async (req, res) => {
  try {
    const { lat, lng } = req.query;

    // Try Ola Maps reverse geocode
    const path = `/places/v1/reverse-geocode?latlng=${lat},${lng}`;
    const result = await olaRequest(path);

    if (result.status === 200 && result.body?.results?.length > 0) {
      const r = result.body.results[0];
      const comps = r.address_components || [];
      const get = (type) => comps.find(c => c.types?.includes(type))?.long_name || '';
      const address = [get('sublocality_level_1') || get('sublocality'), get('locality') || get('administrative_area_level_2')].filter(Boolean).join(', ');
      return res.json({ address: address || r.formatted_address, formatted: r.formatted_address, source: 'ola' });
    }

    // Nominatim fallback
    const nomResult = await new Promise((resolve) => {
      const url = `/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16`;
      const req2 = https.get(`https://nominatim.openstreetmap.org${url}`, {
        headers: { 'User-Agent': 'ParkEase/1.0 (parkease@vnrvjiet.in)' }
      }, (r) => {
        let data = '';
        r.on('data', c => data += c);
        r.on('end', () => {
          try {
            const d = JSON.parse(data);
            const a = d.address || {};
            const parts = [
              a.road || a.pedestrian || a.footway,
              a.suburb || a.neighbourhood || a.quarter,
              a.city_district || a.city
            ].filter(Boolean);
            resolve({ address: parts.slice(0, 2).join(', '), formatted: d.display_name, source: 'nominatim' });
          } catch { resolve({ address: `${lat}, ${lng}`, source: 'fallback' }); }
        });
      });
      req2.on('error', () => resolve({ address: `${lat}, ${lng}`, source: 'error' }));
      req2.setTimeout(5000, () => { req2.destroy(); resolve({ address: `${lat}, ${lng}`, source: 'timeout' }); });
    });
    res.json(nomResult);
  } catch (e) {
    res.json({ address: `${req.query.lat}, ${req.query.lng}`, source: 'error' });
  }
});
