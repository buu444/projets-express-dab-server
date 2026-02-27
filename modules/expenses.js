const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const EXPENSES_FILE = path.join(__dirname, '../data/expenses.xlsx');
const CATEGORIES_FILE = path.join(__dirname, '../data/categories.json');
const BUDGETS_FILE = path.join(__dirname, '../data/budgets.json');

const ensureFileExists = () => {
    if (!fs.existsSync(EXPENSES_FILE)) {
        // Create new workbook with headers
        const wb = xlsx.utils.book_new();
        const headers = [['id', 'date', 'category', 'amount', 'description', 'user']];
        const ws = xlsx.utils.aoa_to_sheet(headers);
        xlsx.utils.book_append_sheet(wb, ws, 'Expenses');
        xlsx.writeFile(wb, EXPENSES_FILE);
    }
};

exports.getExpenses = (userId = null) => {
    ensureFileExists();
    try {
        const wb = xlsx.readFile(EXPENSES_FILE);
        const ws = wb.Sheets['Expenses'];
        let data = xlsx.utils.sheet_to_json(ws);

        if (userId) {
            data = data.filter(e => e.userId === userId);
        }

        return data;
    } catch (e) {
        console.error("Erreur lecture excel expenses:", e);
        return [];
    }
};

exports.addExpense = (entry, userId) => {
    ensureFileExists();
    try {
        const wb = xlsx.readFile(EXPENSES_FILE);
        const ws = wb.Sheets['Expenses'];
        const data = xlsx.utils.sheet_to_json(ws);

        const newEntry = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            userId: userId,
            ...entry
        };

        data.push(newEntry);

        const newWs = xlsx.utils.json_to_sheet(data);
        wb.Sheets['Expenses'] = newWs;
        xlsx.writeFile(wb, EXPENSES_FILE);

        return newEntry;
    } catch (e) {
        console.error("Erreur écriture excel expenses:", e);
        return null;
    }
};

exports.getGlobalStats = (userId = null) => {
    const expenses = exports.getExpenses(userId);
    const stats = {
        total: 0,
        byCategory: {}
    };

    expenses.forEach(exp => {
        const amount = parseFloat(exp.amount) || 0;
        stats.total += amount;

        if (!stats.byCategory[exp.category]) {
            stats.byCategory[exp.category] = 0;
        }
        stats.byCategory[exp.category] += amount;
    });

    return stats;
};

exports.resetExpenses = () => {
    try {
        if (fs.existsSync(EXPENSES_FILE)) {
            fs.unlinkSync(EXPENSES_FILE);
        }
        ensureFileExists();
        return true;
    } catch (e) {
        return false;
    }
};

// --- Config Methods ---

exports.getCategories = () => {
    try {
        if (!fs.existsSync(CATEGORIES_FILE)) return [];
        return JSON.parse(fs.readFileSync(CATEGORIES_FILE, 'utf8'));
    } catch (e) { return []; }
};

exports.addCategory = (category) => {
    const cats = exports.getCategories();
    if (!cats.includes(category)) {
        cats.push(category);
        fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(cats, null, 2));
    }
};

exports.removeCategory = (category) => {
    let cats = exports.getCategories();
    cats = cats.filter(c => c !== category);
    fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(cats, null, 2));
};

exports.getBudgets = (userId = null) => {
    try {
        if (!fs.existsSync(BUDGETS_FILE)) return {};
        const allBudgets = JSON.parse(fs.readFileSync(BUDGETS_FILE, 'utf8'));

        // If no user specified, return everything (Admin view mainly) or empty
        if (!userId) return allBudgets;

        // Return user specific budget or empty object if none
        return allBudgets[userId] || {};
    } catch (e) { return {}; }
};

exports.setBudget = (category, amount, userId) => {
    if (!userId) return; // Must have user ID

    let allBudgets = {};
    try {
        if (fs.existsSync(BUDGETS_FILE)) {
            allBudgets = JSON.parse(fs.readFileSync(BUDGETS_FILE, 'utf8'));
        }
    } catch (e) { }

    if (!allBudgets[userId]) {
        allBudgets[userId] = {};
    }

    allBudgets[userId][category] = parseFloat(amount);
    fs.writeFileSync(BUDGETS_FILE, JSON.stringify(allBudgets, null, 2));
};
