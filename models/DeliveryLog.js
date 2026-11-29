const mongoose = require('mongoose');
const { normalizeToUtcMidnight } = require('../utils/dateUtils');

const deliveryLogSchema = new mongoose.Schema({
  subscriptionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription',
    required: true,
  },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cookId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deliveryDate: { type: Date, required: true, set: normalizeToUtcMidnight },
  mealSlot: { type: String, enum: ['lunch', 'dinner'], required: true },
  status: { type: String, enum: ['delivered', 'missed'], required: true },
  mealCost: { type: Number, required: true, min: 0 },
}, { timestamps: true });

deliveryLogSchema.index(
  { subscriptionId: 1, deliveryDate: 1, mealSlot: 1 },
  { unique: true },
);

module.exports = mongoose.model('DeliveryLog', deliveryLogSchema);
