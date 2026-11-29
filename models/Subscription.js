const mongoose = require('mongoose');
const { normalizeToUtcMidnight } = require('../utils/dateUtils');

const subscriptionSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  startDate: { type: Date, required: true, set: normalizeToUtcMidnight },
  endDate: { type: Date, required: true, set: normalizeToUtcMidnight },
  status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active', index: true },
  pausedDates: {
    type: [{ type: Date, set: normalizeToUtcMidnight }],
    default: [],
  },
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
