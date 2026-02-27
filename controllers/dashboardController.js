const expenseModule = require('../modules/expenses');
const forecastingModule = require('../modules/forecasting');
const advisorModule = require('../modules/advisor');
const googleClient = require('../services/googleClient');
const driveService = require('../services/driveService');
const path = require('path'); // Added path import as it's used by EXPENSES_FILE

const EXPENSES_FILE = path.join(__dirname, '../data/expenses.xlsx');

exports.getIndex = async (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    // 1. Fetch Data
    const allExpenses = expenseModule.getExpenses(userId);
    const budgets = expenseModule.getBudgets(userId);

    // 2. Filter for Current Month
    const now = new Date();
    const currentMonthExpenses = allExpenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    // 3. Calculate KPIs
    let totalSpentMonth = 0;
    let categorySpend = {};
    let dabCount = 0;

    currentMonthExpenses.forEach(e => {
        const amount = parseFloat(e.amount) || 0;
        totalSpentMonth += amount;
        categorySpend[e.category] = (categorySpend[e.category] || 0) + amount;
        if (e.category === 'DAB') dabCount++;
    });

    // Budget Calculations
    let totalBudget = 0;
    Object.values(budgets).forEach(b => totalBudget += (parseFloat(b) || 0));

    // Budget Progress
    const budgetProgress = [];
    Object.entries(budgets).forEach(([category, limit]) => {
        const spent = categorySpend[category] || 0;
        budgetProgress.push({
            category,
            limit: parseFloat(limit),
            spent: spent.toFixed(2),
            percentage: limit > 0 ? (spent / limit) * 100 : 0
        });
    });

    // Recent Transactions
    const recentExpenses = [...allExpenses]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    // Get Forecast
    let projection = null;
    try {
        const forecastResult = await forecastingModule.getProjections(1, null, userId);
        if (!forecastResult.error) {
            projection = forecastResult;
        }
    } catch (e) {
        // Ignore forecast error
    }

    // Get AI Scores
    const healthScore = advisorModule.calculateHealthScore(userId);
    const wellnessScore = advisorModule.calculateWellnessScore(userId);
    const correlations = advisorModule.getCorrelations(userId);
    const globalScore = advisorModule.calculateGlobalScore(userId);
    const mentalStats = advisorModule.getMentalStats(userId);

    res.render('dashboard/index', {
        title: 'Tableau de Bord',
        kpis: {
            spent: totalSpentMonth.toFixed(2),
            budget: totalBudget.toFixed(2),
            remaining: (totalBudget - totalSpentMonth).toFixed(2),
            dabCount
        },
        recentExpenses,
        budgetProgress,
        projection,
        healthScore,
        wellnessScore,
        correlations,
        globalScore,
        mentalStats
    });
};

exports.postExportDrive = async (req, res) => {
    try {
        // Collect Data for Export
        const budgetFile = path.join(__dirname, '../data/expenses.xlsx');
        let expenses = [];

        // Simulating data collection (In real app, we parse XLSX or DB)
        // For Proof of Concept, we verify Auth and call Service
        const client = googleClient.getClient();

        // Create a basic report dataset
        const reportData = [
            { Category: 'Test', Amount: 100, Date: new Date().toISOString() },
            { Category: 'Demo', Amount: 50, Date: new Date().toISOString() }
        ];

        const fileName = `Rapport_Financier_${new Date().toISOString().split('T')[0]}.xlsx`;

        await driveService.uploadExcel(client, fileName, reportData);

        req.session.flash = { type: 'success', message: 'Rapport exporté vers Google Drive !' };
        res.redirect('/dashboard');

    } catch (error) {
        console.error('Drive Export Error:', error);
        req.session.flash = { type: 'error', message: 'Erreur lors de l\'export Drive.' };
        res.redirect('/dashboard');
    }
};
