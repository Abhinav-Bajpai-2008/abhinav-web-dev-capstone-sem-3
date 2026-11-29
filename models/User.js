const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'cook', 'admin'], default: 'customer' },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  refreshToken: { type: String, select: false, default: null },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
