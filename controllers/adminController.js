const DeliveryLog = require('../models/DeliveryLog');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { normalizeToUtcMidnight } = require('../utils/dateUtils');

/** List platform users without credential or refresh-token fields. */
async function listUsers(req, res, next) {
  try {
    const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
}

/** Return high-level counts for the admin dashboard. */
async function getPlatformOverview(req, res, next) {
  try {
    const now = new Date();
    const today = normalizeToUtcMidnight(now);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const [users, plans, activeSubscriptions, deliveriesToday, monthlyBilling] = await Promise.all([
      User.countDocuments(),
      Plan.countDocuments(),
      Subscription.countDocuments({ status: 'active', startDate: { $lte: today }, endDate: { $gte: today } }),
      DeliveryLog.countDocuments({ deliveryDate: today, status: 'delivered' }),
      DeliveryLog.aggregate([
        {
          $match: {
            status: 'delivered',
            deliveryDate: { $gte: monthStart, $lt: nextMonth },
          },
        },
        {
          $group: {
            _id: null,
            deliveredMeals: { $sum: 1 },
            totalRevenue: { $sum: '$mealCost' },
          },
        },
        { $project: { _id: 0, deliveredMeals: 1, totalRevenue: 1 } },
      ]),
    ]);
    return res.json({
      users,
      plans,
      activeSubscriptions,
      deliveriesToday,
      monthlyDeliveredMeals: monthlyBilling[0]?.deliveredMeals || 0,
      monthlyRevenue: monthlyBilling[0]?.totalRevenue || 0,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listUsers, getPlatformOverview };
