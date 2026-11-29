const mongoose = require('mongoose');

const weeklyMenuSchema = new mongoose.Schema({
  Monday: { type: [String], default: [] },
  Tuesday: { type: [String], default: [] },
  Wednesday: { type: [String], default: [] },
  Thursday: { type: [String], default: [] },
  Friday: { type: [String], default: [] },
  Saturday: { type: [String], default: [] },
  Sunday: { type: [String], default: [] },
}, { _id: false });

const planSchema = new mongoose.Schema({
  cookId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  dietType: { type: String, enum: ['veg', 'non-veg'], required: true },
  mealSlot: { type: String, enum: ['lunch', 'dinner', 'both'], required: true },
  pricePerMeal: { type: Number, required: true, min: 0 },
  monthlyBasePrice: { type: Number, required: true, min: 0 },
  weeklyMenu: { type: weeklyMenuSchema, default: () => ({}) },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
