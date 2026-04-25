const mongoose = require('mongoose');

const parkingSpotSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['commercial', 'residential', 'public'], default: 'commercial' },
  address: { type: String, required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number] // [lng, lat]
  },
  totalSlots: { type: Number, default: 10 },
  availableSlots: { type: Number, default: 10 },
  pricePerHour: { type: Number, required: true },
  weekdayPrice: { type: Number },
  weekendPrice: { type: Number },
  features: [String],
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  reviews: [{
    user: String,
    rating: Number,
    comment: String,
    date: { type: Date, default: Date.now }
  }],
  images: [String],
  hasValet: { type: Boolean, default: false },
  has3DView: { type: Boolean, default: false },
  floorPlan: {
    floors: { type: Number, default: 1 },
    spotsPerRow: { type: Number, default: 10 },
    rows: { type: Number, default: 5 }
  },
  weekdayHours: { open: String, close: String },
  weekendHours: { open: String, close: String },
  isActive: { type: Boolean, default: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ownerName: String,
  qrCode: String,
  createdAt: { type: Date, default: Date.now }
});

parkingSpotSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('ParkingSpot', parkingSpotSchema);
