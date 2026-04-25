const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  password: { type: String },
  role: { type: String, enum: ['user', 'owner', 'admin'], default: 'user' },
  googleId: { type: String },
  avatar: { type: String },
  vehicles: [{ plate: String, type: String, model: String }],
  wallet: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
