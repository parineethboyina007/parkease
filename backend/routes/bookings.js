const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const ParkingSpot = require('../models/ParkingSpot');
const auth = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const PLATFORM_FEE = 10;

router.post('/', auth, async (req, res) => {
  try {
    const { parkingSpotId, startTime, endTime, vehiclePlate, vehicleType, valetRequested, notes } = req.body;
    const spot = await ParkingSpot.findById(parkingSpotId);
    if (!spot) return res.status(404).json({ error:'Parking spot not found' });
    if (spot.availableSlots <= 0) return res.status(400).json({ error:'No slots available' });
    if (req.user.wallet < 200) return res.status(400).json({ error:'Minimum wallet balance of ₹200 required' });

    const start = new Date(startTime), end = new Date(endTime);
    const durationHours = (end - start) / 3600000;
    if (durationHours <= 0) return res.status(400).json({ error:'End time must be after start time' });

    // Apply 1-hour buffer
    const dayOfWeek = start.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const hours = isWeekend ? spot.weekendHours : spot.weekdayHours;
    if (hours?.open && hours?.close) {
      const [openH] = hours.open.split(':').map(Number);
      const [closeH] = hours.close.split(':').map(Number);
      const bufferOpen = openH + 1, bufferClose = closeH - 1;
      const startH = start.getHours(), endH = end.getHours();
      if (startH < bufferOpen || endH > bufferClose)
        return res.status(400).json({ error:`Booking window is ${String(bufferOpen).padStart(2,'0')}:00–${String(bufferClose).padStart(2,'0')}:00 (1-hour buffer applied)` });
    }

    const price = isWeekend ? (spot.weekendPrice||spot.pricePerHour) : (spot.weekdayPrice||spot.pricePerHour);
    const parkingFee = Math.ceil(durationHours * price);
    const valetFee = valetRequested ? 100 : 0;
    const amount = parkingFee + valetFee + PLATFORM_FEE;

    const bookingId = 'BK' + uuidv4().slice(0,8).toUpperCase();
    const booking = await new Booking({
      bookingId, user:req.user._id, parkingSpot:parkingSpotId,
      vehiclePlate:vehiclePlate.toUpperCase(), vehicleType:vehicleType||'car',
      startTime:start, endTime:end, duration:durationHours,
      amount, parkingFee, valetFee, platformFee:PLATFORM_FEE,
      status:'confirmed', paymentStatus:'pending',
      slotNumber:Math.floor(Math.random()*spot.totalSlots)+1,
      floorNumber:Math.floor(Math.random()*(spot.floorPlan?.floors||1))+1,
      entryQR:`PARKEASE-ENTRY-${bookingId}`,
      exitQR:`PARKEASE-EXIT-${bookingId}`,
      valetRequested:!!valetRequested, notes:notes||''
    }).save();
    spot.availableSlots = Math.max(0, spot.availableSlots - 1);
    await spot.save();
    await booking.populate('parkingSpot');
    res.status(201).json(booking);
  } catch(e) { res.status(500).json({ error:e.message }); }
});

router.get('/my', auth, async (req, res) => {
  try {
    const b = await Booking.find({ user:req.user._id }).populate('parkingSpot').sort({ createdAt:-1 });
    res.json(b);
  } catch(e) { res.status(500).json({ error:e.message }); }
});

router.get('/owner', auth, async (req, res) => {
  try {
    const spots = await ParkingSpot.find({ owner:req.user._id });
    const b = await Booking.find({ parkingSpot:{ $in:spots.map(s=>s._id) } })
      .populate('user','name phone email').populate('parkingSpot','name address').sort({ createdAt:-1 });
    res.json(b);
  } catch(e) { res.status(500).json({ error:e.message }); }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const b = await Booking.findById(req.params.id).populate('parkingSpot').populate('user','name email phone');
    if (!b) return res.status(404).json({ error:'Not found' });
    res.json(b);
  } catch(e) { res.status(500).json({ error:e.message }); }
});

// Request extension (user)
router.post('/:id/extend', auth, async (req, res) => {
  try {
    const { newEndTime, reason } = req.body;
    const booking = await Booking.findById(req.params.id).populate('parkingSpot');
    if (!booking) return res.status(404).json({ error:'Booking not found' });
    if (String(booking.user) !== String(req.user._id)) return res.status(403).json({ error:'Unauthorized' });
    const newEnd = new Date(newEndTime);
    const extraHours = (newEnd - booking.endTime) / 3600000;
    if (extraHours <= 0) return res.status(400).json({ error:'New time must be later than current exit' });
    const addAmount = Math.ceil(extraHours * (booking.parkingSpot.pricePerHour||30)) + PLATFORM_FEE;
    booking.extensionRequests = booking.extensionRequests || [];
    booking.extensionRequests.push({ requestedEndTime:newEnd, reason:reason||'', status:'pending', additionalAmount:addAmount, requestedAt:new Date() });
    booking.status = 'extension_requested';
    await booking.save();
    res.json(booking);
  } catch(e) { res.status(500).json({ error:e.message }); }
});

// Approve/reject extension (owner)
router.put('/:id/extend/:extIdx', auth, async (req, res) => {
  try {
    const { action } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error:'Booking not found' });
    const ext = booking.extensionRequests[req.params.extIdx];
    if (!ext) return res.status(404).json({ error:'Extension not found' });
    ext.status = action === 'approve' ? 'approved' : 'rejected';
    if (action === 'approve') { booking.endTime = ext.requestedEndTime; booking.amount += ext.additionalAmount; }
    booking.status = 'confirmed';
    await booking.save();
    res.json(booking);
  } catch(e) { res.status(500).json({ error:e.message }); }
});

router.post('/scan-qr', auth, async (req, res) => {
  try {
    const { qrCode } = req.body;
    const isEntry = qrCode.includes('ENTRY');
    const bookingId = qrCode.replace('PARKEASE-ENTRY-','').replace('PARKEASE-EXIT-','');
    const booking = await Booking.findOne({ bookingId }).populate('parkingSpot');
    if (!booking) return res.status(404).json({ error:'Booking not found' });
    if (isEntry) { booking.actualEntryTime = new Date(); booking.status = 'active'; }
    else {
      booking.actualExitTime = new Date(); booking.status = 'completed';
      const spot = await ParkingSpot.findById(booking.parkingSpot._id);
      spot.availableSlots = Math.min(spot.totalSlots, spot.availableSlots+1);
      await spot.save();
    }
    await booking.save();
    res.json({ success:true, booking, type:isEntry?'entry':'exit', showReview:!isEntry });
  } catch(e) { res.status(500).json({ error:e.message }); }
});

router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error:'Not found' });
    booking.status = 'cancelled';
    await booking.save();
    const spot = await ParkingSpot.findById(booking.parkingSpot);
    if (spot) { spot.availableSlots = Math.min(spot.totalSlots, spot.availableSlots+1); await spot.save(); }
    res.json(booking);
  } catch(e) { res.status(500).json({ error:e.message }); }
});

module.exports = router;
