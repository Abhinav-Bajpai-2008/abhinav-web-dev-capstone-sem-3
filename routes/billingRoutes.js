const express = require('express');
const { getMonthlyBill } = require('../controllers/billingController');
const { authorizeRoles, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('customer', 'admin'));
router.get('/monthly', getMonthlyBill);
router.get('/:customerId/:year/:month', getMonthlyBill);

module.exports = router;
