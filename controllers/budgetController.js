const expenseModule = require('../modules/expenses');

exports.getIndex = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    const expenses = expenseModule.getExpenses(userId);
    const budgets = expenseModule.getBudgets(userId);
    const categories = expenseModule.getCategories();

    // Calculate spent per category
    let spending = {};
    expenses.forEach(e => {
        const amount = parseFloat(e.amount) || 0;
        spending[e.category] = (spending[e.category] || 0) + amount;
    });

    // Merge into a list for the view
    // We want to show all categories, even if no budget or no spending
    let budgetList = categories.map(cat => {
        const spent = spending[cat] || 0;
        const limit = budgets[cat] || 0;
        let percentage = limit > 0 ? (spent / limit) * 100 : 0;

        let status = 'success'; // Green
        if (percentage >= 80) status = 'warning'; // Orange
        if (percentage > 100) status = 'danger'; // Red

        return {
            category: cat,
            spent: spent,
            limit: limit,
            percentage: Math.min(percentage, 100), // Cap for bar width
            rawPercentage: percentage,
            status: status
        };
    });

    res.render('budgets/index', {
        title: 'Gestion des Budgets',
        budgetList: budgetList
    });
};

exports.postUpdate = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    const { category, amount } = req.body;

    const logger = require('../modules/logger');

    if (category && amount !== undefined) {
        expenseModule.setBudget(category, amount, userId);
        logger.log('BUDGET_UPDATE', req.session.user ? req.session.user.name : 'Unknown', `Updated budget for ${category} to ${amount}€`, req);
        req.session.flash = { type: 'success', message: `Budget pour ${category} mis à jour.` };
    }

    res.redirect('/budgets');
};
