const express  = require('express');
const router   = express.Router();
const { customAlphabet } = require('nanoid');
const Parcel   = require('../models/Parcel');
const { protect, optionalAuth } = require('../middleware/auth');

const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);
const generateParcelId = () => `PKG${nanoid()}`;

const PRICE_TABLE = { small: 49, medium: 99, large: 199 };

// POST /api/parcels — book a parcel
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { sender, recipient, parcelDetails } = req.body;

    if (!sender?.name || !recipient?.name) {
      return res.status(400).json({ message: 'Sender and recipient details required' });
    }

    const size  = parcelDetails?.sizeCategory || 'small';
    const price = PRICE_TABLE[size] || 49;
    const parcelId = generateParcelId();
    const droneId  = `SK-PKG-${Math.floor(Math.random() * 900 + 100)}`;

    const now = Date.now();
    const parcel = await Parcel.create({
      parcelId,
      user: req.user?._id || null,
      sender,
      recipient,
      parcelDetails: { ...parcelDetails, sizeCategory: size },
      price,
      droneId,
      estimatedPickup:   new Date(now + 15 * 60 * 1000),
      estimatedDelivery: new Date(now + 60 * 60 * 1000),
      trackingEvents: [
        { status: 'booked', message: 'Parcel booking confirmed. Drone assigned for pickup.' },
      ],
    });

    res.status(201).json({
      parcelId:         parcel.parcelId,
      price:            parcel.price,
      estimatedPickup:  parcel.estimatedPickup,
      estimatedDelivery: parcel.estimatedDelivery,
      droneId:          parcel.droneId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to book parcel' });
  }
});

// GET /api/parcels/:parcelId — track parcel (public)
router.get('/:parcelId', optionalAuth, async (req, res) => {
  try {
    const parcel = await Parcel.findOne({ parcelId: req.params.parcelId.toUpperCase() });
    if (!parcel) return res.status(404).json({ message: 'Parcel not found' });
    res.json(parcel);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/parcels — user's parcels
router.get('/', protect, async (req, res) => {
  try {
    const parcels = await Parcel.find({ user: req.user._id }).sort('-createdAt');
    res.json(parcels);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
