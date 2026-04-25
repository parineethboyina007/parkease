const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const sign = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET || 'parkease_secret', { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || (!email && !phone)) return res.status(400).json({ error: 'Name and email or phone required' });
    const existing = await User.findOne({ $or: [email && { email }, phone && { phone }].filter(Boolean) });
    if (existing) return res.status(400).json({ error: 'Account already exists with this email/phone' });
    const hashed = await bcrypt.hash(password || 'default123', 10);
    const user = await new User({ name, email, phone, password: hashed, role: role || 'user', wallet: 0 }).save();
    res.status(201).json({ token: sign(user._id), user: { id: user._id, name, email, phone, role: user.role, wallet: 0 } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const user = await User.findOne(email ? { email } : { phone });
    if (!user) return res.status(400).json({ error: 'No account found' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Incorrect password' });
    res.json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, wallet: user.wallet || 0 } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/google', async (req, res) => {
  try {
    const { googleId, name, email, avatar } = req.body;
    let user = await User.findOne({ $or: [{ googleId }, email ? { email } : null].filter(Boolean) });
    if (!user) user = await new User({ name: name || 'Google User', email, googleId, avatar, role: 'user', wallet: 0 }).save();
    else { user.googleId = googleId; if (avatar) user.avatar = avatar; await user.save(); }
    res.json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, wallet: user.wallet || 0, avatar: user.avatar } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  console.log(`📱 OTP for ${phone}: 123456`);
  res.json({ success: true, message: 'OTP sent (Demo OTP: 123456)' });
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp, name } = req.body;
    if (otp !== '123456') return res.status(400).json({ error: 'Invalid OTP' });
    let user = await User.findOne({ phone });
    if (!user) user = await new User({ name: name || 'User', phone, role: 'user', wallet: 0 }).save();
    res.json({ token: sign(user._id), user: { id: user._id, name: user.name, phone: user.phone, role: user.role, wallet: user.wallet || 0 } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', auth, (req, res) => res.json({ user: req.user }));

module.exports = router;
