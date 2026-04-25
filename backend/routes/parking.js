const express = require('express');
const router = express.Router();
const ParkingSpot = require('../models/ParkingSpot');
const auth = require('../middleware/auth');

// Haversine - returns km (accurate)
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Road distance = straight-line × urban multiplier
function roadKm(straight) {
  if (straight < 0.5) return straight * 1.45;
  if (straight < 1.5) return straight * 1.38;
  if (straight < 4)   return straight * 1.32;
  if (straight < 10)  return straight * 1.25;
  if (straight < 25)  return straight * 1.20;
  return straight * 1.15;
}

// ETA by mode in minutes
function eta(distKm, mode = 'car') {
  // Urban India realistic speeds
  const speeds = {
    car:     distKm < 2 ? 18 : distKm < 6 ? 22 : 28,   // km/h
    walk:    distKm < 0.5 ? 4 : 5,                       // slow Indian pace + traffic lights
    bike:    distKm < 2 ? 22 : 28,
    auto:    distKm < 2 ? 16 : 20,
  };
  const kmh = speeds[mode] || 22;
  const rawMins = (distKm / kmh) * 60;
  // Add signal wait time: ~1.5 min per km urban
  const signalWait = mode !== 'walk' ? distKm * 1.2 : 0;
  return Math.max(1, Math.round(rawMins + signalWait));
}

router.get('/', async (req, res) => {
  try {
    const { type, minRating, maxPrice, search, lat, lng, destLat, destLng } = req.query;
    let query = { isActive: true };

    if (type && type !== 'all') query.type = type;
    if (minRating) query.rating = { $gte: parseFloat(minRating) };
    if (maxPrice) query.pricePerHour = { $lte: parseFloat(maxPrice) };
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { address: { $regex: search, $options: 'i' } }
    ];

    const spots = await ParkingSpot.find(query);

    const uLat = lat ? parseFloat(lat) : 17.44;
    const uLng = lng ? parseFloat(lng) : 78.48;
    const dLat = destLat ? parseFloat(destLat) : null;
    const dLng = destLng ? parseFloat(destLng) : null;

    const result = spots.map(s => {
      const obj = s.toObject();
      const sLat = s.location?.coordinates?.[1] || 17.41;
      const sLng = s.location?.coordinates?.[0] || 78.55;

      // User → Parking: by CAR (driving ETA)
      const straightUser = haversine(uLat, uLng, sLat, sLng);
      const roadUser = roadKm(straightUser);
      obj.distanceKm = parseFloat(roadUser.toFixed(2));
      obj.etaMinutes = eta(roadUser, 'car');     // driving to parking

      // Parking → Destination: by WALK (short) or auto (long)
      if (dLat && dLng) {
        const straightDest = haversine(sLat, sLng, dLat, dLng);
        const roadDest = roadKm(straightDest);
        obj.distToDestKm = parseFloat(roadDest.toFixed(2));
        // Walk if < 800m, auto/walk mix otherwise
        const destMode = roadDest <= 0.8 ? 'walk' : roadDest <= 2.5 ? 'walk' : 'walk';
        obj.etaToDestMinutes = eta(roadDest, destMode);
        obj.etaToDestMode = roadDest <= 0.8 ? 'Walk' : roadDest <= 2.0 ? 'Walk' : 'Walk (~' + Math.round(roadDest * 1000) + 'm)';
        // Total includes 3 min park + walk from car to building
        obj.totalRouteKm = parseFloat((roadUser + roadDest).toFixed(2));
        obj.totalEtaMinutes = obj.etaMinutes + obj.etaToDestMinutes + 3;
      }

      return obj;
    });

    // Sort by distance to destination (closest to dest = best) when dest given
    // Otherwise sort by distance from user
    if (dLat && dLng) {
      result.sort((a, b) => (a.distToDestKm ?? 999) - (b.distToDestKm ?? 999));
    } else {
      result.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/owner/my-spots', auth, async (req, res) => {
  try { res.json(await ParkingSpot.find({ owner: req.user._id })); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const s = await ParkingSpot.findById(req.params.id);
    if (!s) return res.status(404).json({ error: 'Not found' });
    res.json(s);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const spot = await new ParkingSpot({ ...req.body, owner: req.user._id, ownerName: req.user.name }).save();
    res.status(201).json(spot);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  try { res.json(await ParkingSpot.findByIdAndUpdate(req.params.id, req.body, { new: true })); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/:id/review', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1–5' });
    const spot = await ParkingSpot.findById(req.params.id);
    if (!spot) return res.status(404).json({ error: 'Spot not found' });
    spot.reviews = spot.reviews || [];
    spot.reviews.push({ user: req.user.name, rating: Number(rating), comment: comment || '', date: new Date() });
    const total = spot.reviews.reduce((sum, r) => sum + Number(r.rating), 0);
    spot.rating = parseFloat((total / spot.reviews.length).toFixed(1));
    spot.reviewCount = spot.reviews.length;
    await spot.save();
    res.json(spot);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
