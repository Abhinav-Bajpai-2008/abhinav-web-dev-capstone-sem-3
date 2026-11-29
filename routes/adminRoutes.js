const express = require('express');
const { getPlatformOverview, listUsers } = require('../controllers/adminController');
const { authorizeRoles, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));
router.get('/users', listUsers);
router.get('/overview', getPlatformOverview);

module.exports = router;
