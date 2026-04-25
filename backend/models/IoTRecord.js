const mongoose = require('mongoose');

const iotRecordSchema = new mongoose.Schema({
  spotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSpot' },
  spotName: String,
  slotId: { type: String, required: true },       // e.g. "A1","B3"
  floor: { type: Number, default: 1 },
  occupied: { type: Boolean, default: false },
  // Sensor data
  sensorType: { type: String, enum: ['ultrasonic','camera','fused'], default: 'fused' },
  ultrasonicDistCm: Number,                        // HC-SR04 distance reading
  // AI detection data
  vehiclePlate: String,
  vehicleType: { type: String, enum: ['Car','SUV','Bike','Sedan','Truck','Van','Auto','Unknown'], default: 'Unknown' },
  aiConfidence: { type: Number, default: 0 },      // 0-100
  spaceUsedPct: { type: Number, default: 0 },      // bounding box vs slot area
  // Bounding box (normalised 0-1)
  bbox: { x: Number, y: Number, w: Number, h: Number },
  // Meta
  cameraId: { type: String, default: 'CAM-01' },
  mqttTopic: String,
  latencyMs: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now },
});

iotRecordSchema.index({ spotId: 1, slotId: 1 });
iotRecordSchema.index({ timestamp: -1 });

module.exports = mongoose.model('IoTRecord', iotRecordSchema);
