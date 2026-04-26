const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const Parcel  = require('../models/Parcel');
const User    = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/admin/stats — admin dashboard overview
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalOrders, totalUsers, totalParcels, recentOrders] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments(),
      Parcel.countDocuments(),
      Order.find().sort('-createdAt').limit(10).select('orderId status total createdAt guestName user'),
    ]);

    const revenue = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);

    res.json({
      totalOrders,
      totalUsers,
      totalParcels,
      totalRevenue: revenue[0]?.total || 0,
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/orders — all orders with pagination
router.get('/orders', protect, adminOnly, async (req, res) => {
  const page  = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  try {
    const [orders, total] = await Promise.all([
      Order.find()
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('user', 'firstName lastName email'),
      Order.countDocuments(),
    ]);

    res.json({ orders, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
