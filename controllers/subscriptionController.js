const mongoose = require('mongoose');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const { normalizeToUtcMidnight } = require('../utils/dateUtils');

/** Start a customer subscription to an active plan. */
async function subscribeToPlan(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.body.planId)) {
      return res.status(400).json({ message: 'Valid planId is required' });
    }
    const plan = await Plan.findOne({ _id: req.body.planId, isActive: true });
    if (!plan) return res.status(404).json({ message: 'Active plan not found' });

    const startDate = normalizeToUtcMidnight(req.body.startDate || new Date());
    const endDate = req.body.endDate
      ? normalizeToUtcMidnight(req.body.endDate)
      : new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + 1, startDate.getUTCDate()));
    if (endDate < startDate) {
      return res.status(400).json({ message: 'endDate must be on or after startDate' });
    }

    const subscription = await Subscription.create({
      customerId: req.user._id,
      planId: plan._id,
      startDate,
      endDate,
    });
    await subscription.populate('planId');
    return res.status(201).json({ subscription });
  } catch (error) {
    return next(error);
  }
}

/** Toggle a normalized UTC date in the customer's paused-date list. */
async function togglePausedDate(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Valid subscription ID is required' });
    }
    if (!req.body?.date) {
      return res.status(400).json({ message: 'date is required' });
    }
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      customerId: req.user._id,
      status: 'active',
    });
    if (!subscription) return res.status(404).json({ message: 'Active subscription not found' });

    const date = normalizeToUtcMidnight(req.body.date);
    if (date < subscription.startDate || date > subscription.endDate) {
      return res.status(400).json({ message: 'Paused date must fall within the subscription dates' });
    }
    const dateTime = date.getTime();
    const existingIndex = subscription.pausedDates.findIndex(
      (pausedDate) => normalizeToUtcMidnight(pausedDate).getTime() === dateTime,
    );
    if (existingIndex >= 0) {
      subscription.pausedDates.splice(existingIndex, 1);
    } else {
      subscription.pausedDates.push(date);
    }
    await subscription.save();
    await subscription.populate('planId');
    return res.json({ subscription });
  } catch (error) {
    return next(error);
  }
}

/** List the authenticated customer's subscriptions and associated plans. */
async function listCustomerSubscriptions(req, res, next) {
  try {
    const subscriptions = await Subscription.find({ customerId: req.user._id })
      .populate('planId')
      .sort({ createdAt: -1 });
    return res.json({ subscriptions });
  } catch (error) {
    return next(error);
  }
}

module.exports = { subscribeToPlan, togglePausedDate, listCustomerSubscriptions };
