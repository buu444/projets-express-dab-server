const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');

// Protect all admin routes
router.use(auth.isAuthenticated);
router.use(auth.isAdmin);

router.get('/', adminController.getDashboard);
router.post('/toggle-bill', adminController.postToggleBill);
router.post('/clear-history', adminController.postClearHistory);
router.post('/add-category', adminController.postAddCategory);
router.post('/remove-category', adminController.postRemoveCategory);
router.post('/set-budget', adminController.postSetBudget);

// Logs
router.get('/logs', adminController.getLogs);
router.post('/logs/clear', adminController.postClearLogs);

module.exports = router;
