const mongoose = require('mongoose');

const detectionLogSchema = new mongoose.Schema({
  spotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSpot' },
  spotName: String,
  slotId: String,
  eventType: { type: String, enum: ['entry','exit','alert','occupancy_change','plate_read','oversized'], required: true },
  vehiclePlate: String,
  vehicleType: String,
  aiConfidence: { type: Number, default: 0 },
  spaceUsedPct: Number,
  // Detection detail
  modelUsed: { type: String, default: 'yolov8n' },
  inferenceMs: { type: Number, default: 0 },      // inference latency
  sensorFused: { type: Boolean, default: false },  // ultrasonic confirmed?
  // Billing (for exit events)
  durationMin: Number,
  amountCharged: Number,
  // Status
  resolved: { type: Boolean, default: true },
  message: String,
  timestamp: { type: Date, default: Date.now },
});

detectionLogSchema.index({ timestamp: -1 });
detectionLogSchema.index({ eventType: 1 });
detectionLogSchema.index({ spotId: 1 });

module.exports = mongoose.model('DetectionLog', detectionLogSchema);
