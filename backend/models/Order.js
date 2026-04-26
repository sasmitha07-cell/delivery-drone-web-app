const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name:      { type: String, required: true },
  brand:     { type: String },
  price:     { type: Number, required: true },
  mrp:       { type: Number },
  image:     { type: String },
  qty:       { type: Number, required: true, min: 1 },
});

const trackingEventSchema = new mongoose.Schema({
  status:    { type: String, required: true },
  message:   { type: String },
  timestamp: { type: Date, default: Date.now },
  location:  { type: String },
});

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Guest order details
    guestName:  { type: String },
    guestEmail: { type: String },
    guestPhone: { type: String },

    items: [orderItemSchema],

    deliveryAddress: {
      name:    String,
      phone:   String,
      line1:   String,
      city:    String,
      pincode: String,
    },

    subtotal:      { type: Number, required: true },
    deliveryFee:   { type: Number, default: 0 },
    total:         { type: Number, required: true },

    status: {
      type: String,
      enum: ['placed', 'confirmed', 'dispatched', 'in_flight', 'delivered', 'cancelled'],
      default: 'placed',
    },

    trackingEvents: [trackingEventSchema],

    estimatedDelivery: { type: Date },
    deliveredAt:       { type: Date },

    paymentMethod: { type: String, default: 'cod' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },

    droneId:    { type: String },
    droneModel: { type: String, default: 'SkyKart Falcon-3' },
  },
  { timestamps: true }
);

// Auto-populate tracking on status change
orderSchema.methods.addTrackingEvent = function (status, message, location = null) {
  const messages = {
    placed:     'Order placed successfully! Preparing for drone dispatch.',
    confirmed:  'Order confirmed by warehouse. Loading items.',
    dispatched: 'Drone dispatched from hub. En route to you.',
    in_flight:  'Drone is in flight — ETA 10-15 minutes.',
    delivered:  'Package delivered successfully. Enjoy!',
    cancelled:  'Order cancelled.',
  };
  this.trackingEvents.push({
    status,
    message: message || messages[status] || status,
    location,
  });
  this.status = status;
  return this;
};

module.exports = mongoose.model('Order', orderSchema);
