const express = require('express');
const router = express.Router();
const forecastingController = require('../controllers/forecastingController');
const auth = require('../middleware/auth');

// Protect routes
router.use(auth.isAuthenticated);

router.get('/', forecastingController.getIndex);
router.post('/calculate', forecastingController.postCalculate);

module.exports = router;
