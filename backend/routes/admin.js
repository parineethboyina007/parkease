const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const ParkingSpot = require('../models/ParkingSpot');
const User = require('../models/User');
const auth = require('../middleware/auth');

// All bookings (admin view)
router.get('/bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate('user', 'name email phone')
      .populate('parkingSpot', 'name address')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// All users
router.get('/users', auth, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Delete a parking spot (admin only)
router.delete('/parking/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const spot = await ParkingSpot.findById(req.params.id);
    if (!spot) return res.status(404).json({ error: 'Parking spot not found' });

    // Cancel active bookings for this spot
    const activeBookings = await Booking.find({
      parkingSpot: req.params.id,
      status: { $in: ['confirmed', 'active', 'pending'] }
    });
    if (activeBookings.length > 0) {
      await Booking.updateMany(
        { parkingSpot: req.params.id, status: { $in: ['confirmed', 'active', 'pending'] } },
        { $set: { status: 'cancelled' } }
      );
    }

    await ParkingSpot.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: `Parking spot "${spot.name}" deleted. ${activeBookings.length} active booking(s) cancelled.` });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Toggle parking spot active/inactive (admin)
router.put('/parking/:id/toggle', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const spot = await ParkingSpot.findById(req.params.id);
    if (!spot) return res.status(404).json({ error: 'Not found' });
    spot.isActive = !spot.isActive;
    await spot.save();
    res.json({ success: true, isActive: spot.isActive });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
