const logger = require('../modules/logger');

exports.getLogs = (req, res) => {
    const logs = logger.getLogs(null, 200); // Admin sees all, limit 200
    res.render('admin/logs', {
        title: 'Audit Logs',
        logs: logs
    });
};

exports.postClearLogs = (req, res) => {
    if (logger.clearLogs()) {
        logger.log('LOGS_CLEARED', req.session.user.name, 'Admin cleared the audit logs', req);
        req.session.flash = { type: 'success', message: 'Logs effacés.' };
    } else {
        req.session.flash = { type: 'error', message: 'Erreur suppression logs.' };
    }
    res.redirect('/admin/logs');
};

const historyModule = require('../modules/history');
const dabModule = require('../modules/dab');
const expenseModule = require('../modules/expenses');
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../data/config.json');

exports.getDashboard = (req, res) => {
    const history = historyModule.getHistory();
    const activeBills = dabModule.getActiveBills();
    const expenseStats = expenseModule.getGlobalStats();
    const categories = expenseModule.getCategories();
    const budgets = expenseModule.getBudgets();

    // Config raw data to display status of all bills
    let configBills = [];
    try {
        const data = fs.readFileSync(CONFIG_PATH, 'utf8');
        configBills = JSON.parse(data).bills;
    } catch (e) {
        configBills = [];
    }

    res.render('admin/dashboard', {
        title: 'Administration',
        history: history,
        configBills: configBills,
        expenseStats: expenseStats,
        categories: categories,
        budgets: budgets
    });
};

exports.postToggleBill = (req, res) => {
    const billValue = parseInt(req.body.value, 10);
    const active = req.body.active === 'on';

    try {
        const data = fs.readFileSync(CONFIG_PATH, 'utf8');
        const config = JSON.parse(data);

        const billIndex = config.bills.findIndex(b => b.value === billValue);
        if (billIndex !== -1) {
            config.bills[billIndex].active = active;
            fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
            req.session.flash = { type: 'success', message: `Coupure ${billValue}€ mise à jour.` };
        }
    } catch (e) {
        req.session.flash = { type: 'error', message: 'Erreur mise à jour configuration.' };
    }

    res.redirect('/admin');
};

exports.postClearHistory = (req, res) => {
    if (historyModule.clearHistory()) {
        req.session.flash = { type: 'success', message: 'Historique effacé.' };
    } else {
        req.session.flash = { type: 'error', message: 'Erreur lors de la suppression.' };
    }
    res.redirect('/admin');
};

exports.postAddCategory = (req, res) => {
    const { category } = req.body;
    if (category) {
        expenseModule.addCategory(category);
        req.session.flash = { type: 'success', message: `Catégorie "${category}" ajoutée.` };
    }
    res.redirect('/admin');
};

exports.postRemoveCategory = (req, res) => {
    const { category } = req.body;
    if (category) {
        expenseModule.removeCategory(category);
        req.session.flash = { type: 'success', message: `Catégorie "${category}" supprimée.` };
    }
    res.redirect('/admin');
};

exports.postSetBudget = (req, res) => {
    const { category, amount } = req.body;
    if (category && amount) {
        expenseModule.setBudget(category, amount);
        req.session.flash = { type: 'success', message: `Budget pour "${category}" mis à jour.` };
    }
    res.redirect('/admin');
};
