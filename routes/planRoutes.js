const express = require('express');
const { createPlan, listPlans, updatePlan } = require('../controllers/planController');
const { authorizeRoles, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', listPlans);
router.post('/', protect, authorizeRoles('cook', 'admin'), createPlan);
router.patch('/:id', protect, authorizeRoles('cook', 'admin'), updatePlan);

module.exports = router;
