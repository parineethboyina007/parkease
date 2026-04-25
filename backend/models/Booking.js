const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type:String, required:true },
  user: { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  parkingSpot: { type:mongoose.Schema.Types.ObjectId, ref:'ParkingSpot', required:true },
  vehiclePlate: { type:String, required:true },
  vehicleType: { type:String, default:'car' },
  startTime: { type:Date, required:true },
  endTime: { type:Date, required:true },
  actualEntryTime: Date,
  actualExitTime: Date,
  duration: Number,
  amount: { type:Number, required:true },
  parkingFee: Number,
  valetFee: { type:Number, default:0 },
  platformFee: { type:Number, default:10 },
  status: { type:String, enum:['pending','confirmed','active','completed','cancelled','extension_requested'], default:'pending' },
  paymentStatus: { type:String, enum:['pending','paid','refunded'], default:'pending' },
  paymentId: String,
  razorpayOrderId: String,
  entryQR: String,
  exitQR: String,
  slotNumber: Number,
  floorNumber: { type:Number, default:1 },
  extensionRequests: [{
    requestedEndTime: Date,
    reason: String,
    status: { type:String, enum:['pending','approved','rejected'], default:'pending' },
    additionalAmount: Number,
    requestedAt: { type:Date, default:Date.now }
  }],
  valetRequested: { type:Boolean, default:false },
  notes: String,
  createdAt: { type:Date, default:Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);
