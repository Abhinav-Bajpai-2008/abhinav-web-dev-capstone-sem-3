const express = require('express');
const { getTodaysDeliveries, markDeliveryDone } = require('../controllers/deliveryController');
const { authorizeRoles, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/today', protect, authorizeRoles('cook', 'admin'), getTodaysDeliveries);
router.post('/mark', protect, authorizeRoles('cook', 'admin'), markDeliveryDone);
router.post('/:subscriptionId/done', protect, authorizeRoles('cook', 'admin'), markDeliveryDone);

module.exports = router;
