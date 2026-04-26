const express = require('express');
const router  = express.Router();
const { customAlphabet } = require('nanoid');
const Order   = require('../models/Order');
const { protect, optionalAuth } = require('../middleware/auth');

const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);

const generateOrderId = () => `DRN${nanoid()}`;

// Simulate drone progress (auto-update statuses over time in dev mode)
const simulateDroneProgress = async (orderId) => {
  const steps = [
    { delay: 5000,   status: 'confirmed',  message: 'Order confirmed. Warehouse picking items.' },
    { delay: 15000,  status: 'dispatched', message: 'Drone dispatched from hub. Loading complete.' },
    { delay: 30000,  status: 'in_flight',  message: 'Drone airborne! ETA ~10 minutes.', location: 'Hub Zone A' },
    { delay: 90000,  status: 'delivered',  message: 'Package delivered successfully! Enjoy your order.' },
  ];

  for (const step of steps) {
    await new Promise(r => setTimeout(r, step.delay));
    try {
      const order = await Order.findOne({ orderId });
      if (order && order.status !== 'cancelled') {
        order.addTrackingEvent(step.status, step.message, step.location);
        if (step.status === 'delivered') {
          order.deliveredAt = new Date();
          order.paymentStatus = 'paid';
        }
        await order.save();
      }
    } catch (_) {}
  }
};

// POST /api/orders — authenticated order
router.post('/', protect, async (req, res) => {
  try {
    const { items, deliveryAddress, paymentMethod } = req.body;

    if (!items?.length) {
      return res.status(400).json({ message: 'No items in order' });
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const orderId  = generateOrderId();
    const droneId  = `SK-DRONE-${Math.floor(Math.random() * 900 + 100)}`;
    const eta      = new Date(Date.now() + 30 * 60 * 1000);

    const order = await Order.create({
      orderId,
      user: req.user._id,
      items,
      deliveryAddress,
      subtotal,
      total: subtotal,
      paymentMethod: paymentMethod || 'cod',
      droneId,
      estimatedDelivery: eta,
      trackingEvents: [
        {
          status: 'placed',
          message: 'Order placed successfully! Preparing for drone dispatch.',
        },
      ],
    });

    // Simulate drone delivery progress in background
    simulateDroneProgress(orderId);

    res.status(201).json({
      orderId:  order.orderId,
      _id:      order._id,
      status:   order.status,
      droneId:  order.droneId,
      estimatedDelivery: order.estimatedDelivery,
      total:    order.total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to place order' });
  }
});

// POST /api/orders/guest — guest checkout
router.post('/guest', async (req, res) => {
  try {
    const { items, deliveryAddress, guestName, guestEmail, guestPhone, paymentMethod } = req.body;

    if (!items?.length) {
      return res.status(400).json({ message: 'No items in order' });
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const orderId  = generateOrderId();
    const droneId  = `SK-DRONE-${Math.floor(Math.random() * 900 + 100)}`;
    const eta      = new Date(Date.now() + 30 * 60 * 1000);

    const order = await Order.create({
      orderId,
      guestName,
      guestEmail,
      guestPhone,
      items,
      deliveryAddress,
      subtotal,
      total: subtotal,
      paymentMethod: paymentMethod || 'cod',
      droneId,
      estimatedDelivery: eta,
      trackingEvents: [
        {
          status: 'placed',
          message: 'Order placed! Preparing for drone dispatch.',
        },
      ],
    });

    simulateDroneProgress(orderId);

    res.status(201).json({
      orderId:  order.orderId,
      _id:      order._id,
      status:   order.status,
      droneId:  order.droneId,
      estimatedDelivery: order.estimatedDelivery,
      total:    order.total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to place order' });
  }
});

// GET /api/orders — current user's orders
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort('-createdAt')
      .select('-trackingEvents');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// GET /api/orders/:orderId — track any order (public)
router.get('/:orderId', optionalAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId.toUpperCase() });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/orders/:orderId — cancel order
router.delete('/:orderId', protect, async (req, res) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId.toUpperCase(),
      user: req.user._id,
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (['dispatched', 'in_flight', 'delivered'].includes(order.status)) {
      return res.status(400).json({ message: 'Cannot cancel — drone already dispatched' });
    }
    order.addTrackingEvent('cancelled', 'Order cancelled by user.');
    await order.save();
    res.json({ message: 'Order cancelled', orderId: order.orderId });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
