const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema(
  {
    parcelId: { type: String, required: true, unique: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    sender: {
      name:    { type: String, required: true },
      phone:   { type: String, required: true },
      address: { type: String, required: true },
      pincode: { type: String, required: true },
    },

    recipient: {
      name:    { type: String, required: true },
      phone:   { type: String, required: true },
      address: { type: String, required: true },
      pincode: { type: String, required: true },
    },

    parcelDetails: {
      description: String,
      weightKg:    Number,
      sizeCategory: { type: String, enum: ['small', 'medium', 'large'], default: 'small' },
      isFragile:   { type: Boolean, default: false },
    },

    status: {
      type: String,
      enum: ['booked', 'picked_up', 'in_transit', 'delivered', 'cancelled'],
      default: 'booked',
    },

    price:    { type: Number, required: true },
    currency: { type: String, default: 'INR' },

    estimatedPickup:   { type: Date },
    estimatedDelivery: { type: Date },
    deliveredAt:       { type: Date },

    droneId:    { type: String },
    trackingEvents: [
      {
        status:    String,
        message:   String,
        timestamp: { type: Date, default: Date.now },
        location:  String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Parcel', parcelSchema);
