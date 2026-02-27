const expenseModule = require('../modules/expenses');

exports.getList = (req, res) => {
    // Admin sees all, User sees theirs
    const userId = (req.session.user && req.session.user.role === 'admin') ? null : (req.session.user ? req.session.user.id : null);

    let expenses = expenseModule.getExpenses(userId);
    const categories = expenseModule.getCategories();
    const budgets = expenseModule.getBudgets(userId);

    // 2. Filter by Params (Date, Category)
    const { filterCategory, dateStart, dateEnd } = req.query;

    if (filterCategory && filterCategory !== 'All') {
        expenses = expenses.filter(e => e.category === filterCategory);
    }

    if (dateStart) {
        expenses = expenses.filter(e => new Date(e.date) >= new Date(dateStart));
    }

    if (dateEnd) {
        expenses = expenses.filter(e => new Date(e.date) <= new Date(dateEnd));
    }

    // 3. Calculate Stats & Budget Status
    let displayStats = { total: 0, byCategory: {} };
    let budgetAlerts = {};

    expenses.forEach(exp => {
        const amount = parseFloat(exp.amount) || 0;
        displayStats.total += amount;

        if (!displayStats.byCategory[exp.category]) {
            displayStats.byCategory[exp.category] = 0;
        }
        displayStats.byCategory[exp.category] += amount;
    });

    // Check Budgets
    Object.keys(displayStats.byCategory).forEach(cat => {
        const spent = displayStats.byCategory[cat];
        const limit = budgets[cat];
        if (limit) {
            const usage = (spent / limit) * 100;
            budgetAlerts[cat] = {
                spent: spent,
                limit: limit,
                usage: usage,
                status: usage > 100 ? 'danger' : (usage > 80 ? 'warning' : 'success')
            };
        }
    });

    res.render('expenses/list', {
        title: 'Mes Dépenses',
        expenses: expenses,
        stats: displayStats,
        categories: categories,
        budgetAlerts: budgetAlerts,
        query: req.query
    });
};

exports.getAdd = (req, res) => {
    const categories = expenseModule.getCategories();
    res.render('expenses/add', {
        title: 'Ajouter une dépense',
        categories: categories
    });
};

const categorizer = require('../modules/categorizer');
const logger = require('../modules/logger');

exports.postAdd = (req, res) => {
    let { amount, category, description, date } = req.body;

    if (!amount) {
        req.session.flash = { type: 'error', message: 'Montant requis.' };
        return res.redirect('/expenses/add');
    }

    // Auto-categorize if needed
    if (!category || category === 'Autre' || category === '') {
        const predicted = categorizer.predictCategory(description, req.session.user ? req.session.user.id : null);
        if (predicted) {
            category = predicted;
            req.session.flash = { type: 'success', message: `Catégorie détectée : ${category}` };
        } else if (!category) {
            // Default if still nothing
            category = 'Autre';
        }
    }

    const newExpense = expenseModule.addExpense({
        amount: parseFloat(amount),
        category,
        description,
        date: date || new Date().toISOString(),
        user: req.session.user ? req.session.user.name : 'Unknown'
    }, req.session.user ? req.session.user.id : null);

    if (newExpense) {
        logger.log('EXPENSE_ADD', req.session.user ? req.session.user.name : 'Unknown', `${amount}€ - ${category} (${description})`, req);
    }

    res.redirect('/expenses');
};

exports.getExport = (req, res) => {
    // Generate CSV
    const userId = (req.session.user && req.session.user.role === 'admin') ? null : (req.session.user ? req.session.user.id : null);
    let expenses = expenseModule.getExpenses(userId);

    const fields = ['date', 'amount', 'category', 'description', 'user'];
    const csv = [
        fields.join(','),
        ...expenses.map(e => fields.map(f => JSON.stringify(e[f] || '')).join(','))
    ].join('\n');

    res.header('Content-Type', 'text/csv');
    res.attachment('depenses_export.csv');

    logger.log('EXPENSE_EXPORT', req.session.user ? req.session.user.name : 'Unknown', 'Exported expenses to CSV', req);

    return res.send(csv);
};
