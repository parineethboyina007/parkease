const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const auth = require('../middleware/auth');

let Razorpay;
try { Razorpay = require('razorpay'); } catch(e) {}

const getRazorpay = () => {
  const key = process.env.RAZORPAY_KEY_ID;
  if (!Razorpay || !key || key === 'rzp_test_placeholder') return null;
  return new Razorpay({ key_id: key, key_secret: process.env.RAZORPAY_KEY_SECRET });
};

router.post('/create-order', auth, async (req, res) => {
  try {
    const { bookingId, amount } = req.body;
    const rzp = getRazorpay();
    if (!rzp) {
      const mockOrderId = 'order_demo_' + Date.now();
      await Booking.findByIdAndUpdate(bookingId, { razorpayOrderId: mockOrderId });
      return res.json({ orderId: mockOrderId, amount: amount * 100, currency: 'INR', key: process.env.RAZORPAY_KEY_ID || 'demo', demo: true });
    }
    const order = await rzp.orders.create({ amount: amount * 100, currency: 'INR', receipt: bookingId });
    await Booking.findByIdAndUpdate(bookingId, { razorpayOrderId: order.id });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/verify', auth, async (req, res) => {
  try {
    const { bookingId, paymentId, orderId } = req.body;
    await Booking.findByIdAndUpdate(bookingId, { paymentStatus: 'paid', paymentId, status: 'confirmed' });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/mock-success', auth, async (req, res) => {
  try {
    const { bookingId } = req.body;
    await Booking.findByIdAndUpdate(bookingId, { paymentStatus: 'paid', paymentId: 'pay_demo_' + Date.now(), status: 'confirmed' });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Wallet top-up
router.post('/topup', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount < 200) return res.status(400).json({ error: 'Minimum top-up is ₹200' });
    const rzp = getRazorpay();
    if (!rzp) return res.json({ orderId: 'order_topup_' + Date.now(), amount: amount * 100, currency: 'INR', key: 'demo', demo: true });
    const order = await rzp.orders.create({ amount: amount * 100, currency: 'INR', receipt: 'topup_' + req.user._id });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Confirm wallet top-up
router.post('/topup-confirm', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    await User.findByIdAndUpdate(req.user._id, { $inc: { wallet: Number(amount) } });
    const user = await User.findById(req.user._id);
    res.json({ success: true, wallet: user.wallet });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
