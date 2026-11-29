const mongoose = require('mongoose');
const DeliveryLog = require('../models/DeliveryLog');
const Subscription = require('../models/Subscription');
const { normalizeToUtcMidnight } = require('../utils/dateUtils');

const MEAL_SLOTS = ['lunch', 'dinner'];
const DELIVERY_STATUSES = ['delivered', 'missed'];

/** List eligible deliveries for the current UTC day. */
async function getTodaysDeliveries(req, res, next) {
  try {
    const today = normalizeToUtcMidnight(new Date());
    const subscriptions = await Subscription.find({
      status: 'active',
      startDate: { $lte: today },
      endDate: { $gte: today },
    }).populate({
      path: 'planId',
      match: req.user.role === 'admin'
        ? { isActive: true }
        : { isActive: true, cookId: req.user._id },
      populate: { path: 'cookId', select: 'name phone address' },
    }).populate('customerId', 'name phone address');

    const deliveries = [];
    for (const subscription of subscriptions) {
      const plan = subscription.planId;
      if (!plan || !subscription.customerId || subscription.pausedDates.some(
        (date) => normalizeToUtcMidnight(date).getTime() === today.getTime(),
      )) continue;

      const slots = plan.mealSlot === 'both' ? MEAL_SLOTS : [plan.mealSlot];
      for (const mealSlot of slots) {
        deliveries.push({
          subscriptionId: subscription._id,
          customer: subscription.customerId,
          cook: plan.cookId,
          plan: {
            id: plan._id,
            title: plan.title,
            dietType: plan.dietType,
            mealSlot: plan.mealSlot,
            pricePerMeal: plan.pricePerMeal,
            weeklyMenu: plan.weeklyMenu,
          },
          deliveryDate: today,
          mealSlot,
        });
      }
    }
    const logs = deliveries.length
      ? await DeliveryLog.find({
        subscriptionId: { $in: deliveries.map((delivery) => delivery.subscriptionId) },
        deliveryDate: today,
      }).select('subscriptionId mealSlot status')
      : [];
    const deliveryStatuses = new Map(
      logs.map((log) => [`${log.subscriptionId}:${log.mealSlot}`, log.status]),
    );
    return res.json({
      deliveries: deliveries.map((delivery) => ({
        ...delivery,
        status: deliveryStatuses.get(`${delivery.subscriptionId}:${delivery.mealSlot}`) || 'pending',
      })),
    });
  } catch (error) {
    return next(error);
  }
}

/** Record a delivered or missed meal, updating the unique subscription/date/slot entry. */
async function markDeliveryDone(req, res, next) {
  try {
    const { mealSlot, status = 'delivered' } = req.body;
    const subscriptionId = req.params.subscriptionId || req.body.subscriptionId;
    if (!subscriptionId || !mongoose.isValidObjectId(subscriptionId)) {
      return res.status(400).json({ message: 'Valid subscriptionId is required' });
    }
    if (!MEAL_SLOTS.includes(mealSlot)) {
      return res.status(400).json({ message: 'mealSlot must be lunch or dinner' });
    }
    if (!DELIVERY_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'status must be delivered or missed' });
    }
    const deliveryDate = normalizeToUtcMidnight(req.body.deliveryDate || new Date());
    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      status: 'active',
      startDate: { $lte: deliveryDate },
      endDate: { $gte: deliveryDate },
      pausedDates: { $ne: deliveryDate },
    }).populate('planId');
    const isPaused = subscription?.pausedDates?.some(
      (pausedDate) => normalizeToUtcMidnight(pausedDate).getTime() === deliveryDate.getTime(),
    );
    if (!subscription || !subscription.planId || !subscription.planId.isActive || isPaused) {
      return res.status(404).json({ message: 'Eligible subscription not found for this date' });
    }
    const plan = subscription.planId;
    if (plan.mealSlot !== 'both' && plan.mealSlot !== mealSlot) {
      return res.status(400).json({ message: 'Meal slot is not included in this plan' });
    }
    if (req.user.role !== 'admin' && plan.cookId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not the cook for this subscription' });
    }

    const delivery = await DeliveryLog.findOneAndUpdate(
      { subscriptionId: subscription._id, deliveryDate, mealSlot },
      {
        $set: {
          customerId: subscription.customerId,
          cookId: plan.cookId,
          status,
          mealCost: status === 'delivered' ? plan.pricePerMeal : 0,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return res.json({ delivery });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getTodaysDeliveries, markDeliveryDone };
