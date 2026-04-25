const express = require('express');
const router = express.Router();
const IoTRecord = require('../models/IoTRecord');
const DetectionLog = require('../models/DetectionLog');
const ParkingSpot = require('../models/ParkingSpot');

// GET /api/iot/slots — live slot status (latest reading per slot)
router.get('/slots', async (req, res) => {
  try {
    const slots = await IoTRecord.aggregate([
      { $sort: { timestamp: -1 } },
      { $group: {
        _id: '$slotId',
        slotId: { $first: '$slotId' },
        floor: { $first: '$floor' },
        occupied: { $first: '$occupied' },
        vehiclePlate: { $first: '$vehiclePlate' },
        vehicleType: { $first: '$vehicleType' },
        aiConfidence: { $first: '$aiConfidence' },
        spaceUsedPct: { $first: '$spaceUsedPct' },
        ultrasonicDistCm: { $first: '$ultrasonicDistCm' },
        sensorType: { $first: '$sensorType' },
        cameraId: { $first: '$cameraId' },
        latencyMs: { $first: '$latencyMs' },
        timestamp: { $first: '$timestamp' },
        spotName: { $first: '$spotName' },
      }},
      { $sort: { slotId: 1 } },
    ]);
    res.json(slots);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/iot/events — detection event log (paginated)
router.get('/events', async (req, res) => {
  try {
    const { limit = 50, type, since } = req.query;
    const filter = {};
    if (type) filter.eventType = type;
    if (since) filter.timestamp = { $gte: new Date(since) };
    const events = await DetectionLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
    res.json(events);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/iot/stats — aggregated stats from real data
router.get('/stats', async (req, res) => {
  try {
    const totalSlotReadings = await IoTRecord.countDocuments();
    const totalEvents = await DetectionLog.countDocuments();
    const avgConfidence = await IoTRecord.aggregate([
      { $match: { occupied: true, aiConfidence: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$aiConfidence' } } }
    ]);
    const avgLatency = await IoTRecord.aggregate([
      { $match: { latencyMs: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$latencyMs' } } }
    ]);
    const eventsByType = await DetectionLog.aggregate([
      { $group: { _id: '$eventType', count: { $sum: 1 } } }
    ]);
    const vehicleTypes = await IoTRecord.aggregate([
      { $match: { occupied: true } },
      { $group: { _id: '$vehicleType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    // Hourly occupancy (last 24h)
    const hourlyOccupancy = await IoTRecord.aggregate([
      { $match: { timestamp: { $gte: new Date(Date.now() - 86400000) } } },
      { $group: {
        _id: { $hour: '$timestamp' },
        occupied: { $sum: { $cond: ['$occupied', 1, 0] } },
        total: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalSlotReadings,
      totalEvents,
      avgConfidence: avgConfidence[0]?.avg?.toFixed(1) || 0,
      avgLatencyMs: avgLatency[0]?.avg?.toFixed(1) || 0,
      eventsByType: Object.fromEntries(eventsByType.map(e => [e._id, e.count])),
      vehicleTypes: Object.fromEntries(vehicleTypes.map(e => [e._id, e.count])),
      hourlyOccupancy,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/iot/slots — ingest a single sensor reading
router.post('/slots', async (req, res) => {
  try {
    const record = await new IoTRecord(req.body).save();
    res.status(201).json(record);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/iot/events — log a single detection event
router.post('/events', async (req, res) => {
  try {
    const log = await new DetectionLog(req.body).save();
    res.status(201).json(log);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/iot/upload — bulk upload sensor data (JSON array)
// Accepts: { slots: [...IoTRecord], events: [...DetectionLog] }
router.post('/upload', async (req, res) => {
  try {
    const { slots, events } = req.body;
    let slotCount = 0, eventCount = 0;
    if (slots && Array.isArray(slots) && slots.length > 0) {
      const result = await IoTRecord.insertMany(slots, { ordered: false });
      slotCount = result.length;
    }
    if (events && Array.isArray(events) && events.length > 0) {
      const result = await DetectionLog.insertMany(events, { ordered: false });
      eventCount = result.length;
    }
    res.status(201).json({
      success: true,
      imported: { slots: slotCount, events: eventCount },
      message: `Imported ${slotCount} slot readings and ${eventCount} detection events`,
    });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// DELETE /api/iot/clear — clear all IoT data (for re-import)
router.delete('/clear', async (req, res) => {
  try {
    const s = await IoTRecord.deleteMany({});
    const e = await DetectionLog.deleteMany({});
    res.json({ cleared: { slots: s.deletedCount, events: e.deletedCount } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
