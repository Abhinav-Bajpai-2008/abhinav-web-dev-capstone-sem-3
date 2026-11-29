const DeliveryLog = require('../models/DeliveryLog');
const mongoose = require('mongoose');

/** Sum delivered meal costs for one UTC calendar month. */
async function getMonthlyBill(req, res, next) {
  try {
    const routeMonth = req.params.year && req.params.month
      ? `${req.params.year}-${req.params.month.padStart(2, '0')}`
      : null;
    const month = routeMonth || req.query.month || new Date().toISOString().slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'month must use YYYY-MM format' });
    }
    const [year, monthNumber] = month.split('-').map(Number);
    if (monthNumber < 1 || monthNumber > 12) {
      return res.status(400).json({ message: 'month must be a valid calendar month' });
    }

    let customerId = new mongoose.Types.ObjectId(req.user._id);
    const requestedCustomerId = req.params.customerId || req.query.customerId;
    if (requestedCustomerId) {
      if (!mongoose.isValidObjectId(requestedCustomerId)) {
        return res.status(400).json({ message: 'customerId must be a valid user ID' });
      }
      if (req.user.role !== 'admin' && requestedCustomerId !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only view your own bill' });
      }
      customerId = new mongoose.Types.ObjectId(requestedCustomerId);
    }
    const startDate = new Date(Date.UTC(year, monthNumber - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNumber, 1));
    const [bill] = await DeliveryLog.aggregate([
      {
        $match: {
          customerId,
          status: 'delivered',
          deliveryDate: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $sort: { deliveryDate: 1, mealSlot: 1 },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$mealCost' },
          deliveredMeals: { $sum: 1 },
          entries: {
            $push: {
              deliveryDate: '$deliveryDate',
              mealSlot: '$mealSlot',
              mealCost: '$mealCost',
            },
          },
        },
      },
      { $project: { _id: 0, totalAmount: 1, deliveredMeals: 1, entries: 1 } },
    ]);

    return res.json({
      month,
      totalAmount: bill ? bill.totalAmount : 0,
      deliveredMeals: bill ? bill.deliveredMeals : 0,
      entries: bill ? bill.entries : [],
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getMonthlyBill };
