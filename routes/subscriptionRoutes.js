const express = require('express');
const {
  listCustomerSubscriptions,
  subscribeToPlan,
  togglePausedDate,
} = require('../controllers/subscriptionController');
const { authorizeRoles, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('customer'));
router.post('/', subscribeToPlan);
router.get('/', listCustomerSubscriptions);
router.patch('/:id/pause', togglePausedDate);
router.patch('/:id/pause-date', togglePausedDate);

module.exports = router;
