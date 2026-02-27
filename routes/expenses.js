const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const auth = require('../middleware/auth');

// Protect routes
router.use(auth.isAuthenticated);

router.get('/', expenseController.getList);
router.get('/add', expenseController.getAdd);
router.post('/add', expenseController.postAdd);
router.get('/export', expenseController.getExport);

module.exports = router;
