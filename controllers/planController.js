const mongoose = require('mongoose');
const Plan = require('../models/Plan');

const ALLOWED_PLAN_FIELDS = [
  'title',
  'dietType',
  'mealSlot',
  'pricePerMeal',
  'monthlyBasePrice',
  'weeklyMenu',
  'isActive',
];

function pickPlanPayload(body = {}) {
  const payload = {};
  for (const field of ALLOWED_PLAN_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
}

/** Create a plan owned by the authenticated cook. */
async function createPlan(req, res, next) {
  try {
    const plan = await Plan.create({ ...pickPlanPayload(req.body), cookId: req.user._id });
    await plan.populate('cookId', 'name');
    return res.status(201).json({ plan });
  } catch (error) {
    return next(error);
  }
}

/** Return active plans and their weekly menus. */
async function listPlans(req, res, next) {
  try {
    const filter = { isActive: true };
    if (req.query.cookId && mongoose.isValidObjectId(req.query.cookId)) {
      filter.cookId = req.query.cookId;
    }
    const plans = await Plan.find(filter)
      .populate('cookId', 'name')
      .sort({ createdAt: -1 });
    return res.json({ plans });
  } catch (error) {
    return next(error);
  }
}

/** Update a plan only when the requester owns it or is an admin. */
async function updatePlan(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Valid plan ID is required' });
    }
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.cookId = req.user._id;
    const updates = pickPlanPayload(req.body);
    const plan = await Plan.findOneAndUpdate(filter, updates, {
      new: true,
      runValidators: true,
    }).populate('cookId', 'name');
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    return res.json({ plan });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createPlan, listPlans, updatePlan };
