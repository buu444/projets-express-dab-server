const express = require('express');
const router = express.Router();
const mainController = require('../controllers/mainController');
const authController = require('../controllers/authController');
const oauthController = require('../controllers/oauthController');
const dabController = require('../controllers/dabController');
const budgetController = require('../controllers/budgetController');
const rulesController = require('../controllers/rulesController');
const simulationController = require('../controllers/simulationController');
const dashboardController = require('../controllers/dashboardController');
const profileController = require('../controllers/profileController');
const trackingController = require('../controllers/trackingController');
const tasksController = require('../controllers/tasksController');
const aiController = require('../controllers/aiController');
const { isAuthenticated } = require('../middleware/auth');

// Home / Landing
router.get('/', mainController.getLanding);
router.get('/about', mainController.getAbout);

// --- Auth Routes ---
router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);
router.get('/logout', authController.logout);
router.get('/register', authController.getRegister);
router.post('/register', authController.postRegister);

// --- OAuth Routes ---
router.get('/auth/google', oauthController.getGoogleAuth);
router.get('/auth/google/callback', oauthController.getGoogleCallback);
router.get('/auth/mock-google-consent', oauthController.getMockConsent); // Mock Route

// Dashboard
router.get('/dashboard', dashboardController.getIndex);
router.post('/dashboard/export-drive', dashboardController.postExportDrive);

// Profile
router.get('/profile', profileController.getIndex);
router.post('/profile/update-name', profileController.postUpdateName);
router.post('/profile/update-password', profileController.postUpdatePassword);

// DAB Routes
router.get('/dab', dabController.getDab);
router.get('/dab/:montant?', dabController.getDab);
router.post('/dab', dabController.postDab);

// Admin Routes
router.use('/admin', require('./admin'));

// Expense Routes
router.use('/expenses', require('./expenses'));

// Forecasting Routes
router.use('/forecasting', require('./forecasting'));

// Budget Routes
router.get('/budgets', budgetController.getIndex);
router.post('/budgets/update', budgetController.postUpdate);

// Rules Routes
router.get('/rules', rulesController.getIndex);
router.post('/rules/add', rulesController.postAdd);
router.post('/rules/delete', rulesController.postDelete);

// Simulation Routes
router.get('/simulation', simulationController.getIndex);
router.post('/simulation/calc', simulationController.postSimulate);

// Tracking Routes
router.get('/tracking', trackingController.getIndex);
router.post('/tracking/log', trackingController.postLog);
router.get('/tracking/correlations', trackingController.getCorrelations);
router.get('/tracking/api/predict', trackingController.getPrediction);
router.post('/tracking/api/log', trackingController.postLogApi);

// Tasks Routes
router.get('/tasks', tasksController.getIndex);
router.post('/tasks/create', tasksController.postCreate);
router.post('/tasks/update', tasksController.postUpdate);
router.post('/tasks/delete', tasksController.postDelete);
router.post('/tasks/log-time', tasksController.postLogTime);
router.post('/tasks/add-to-calendar', tasksController.postAddToCalendar);

// AI Assistant Routes
router.get('/ai', isAuthenticated, aiController.getIndex);
router.post('/ai/ask', isAuthenticated, aiController.postAsk);
router.post('/ai/execute', isAuthenticated, aiController.postExecute);

module.exports = router;
