const expenseModule = require('./expenses');
const http = require('http');

/**
 * Calculations for financial forecasting
 * Now with AI (Python) support and Fallback
 */

exports.getProjections = async (periodMonths, scenario, userId = null) => {
    const expenses = expenseModule.getExpenses(userId);

    if (!expenses || expenses.length === 0) {
        return { error: "Pas assez de données pour établir une prévision." };
    }

    try {
        // Attempt to call the Python AI Service
        const aiResults = await callAIService(expenses, periodMonths, scenario);
        if (aiResults) {
            aiResults.isAI = true; // Ensure the flag is set
            return aiResults;
        }
    } catch (e) {
        console.log("AI Service unavailable, falling back to JS logic.");
    }

    // --- FALLBACK JS LOGIC ---
    return getJSProjections(expenses, periodMonths, scenario);
};

async function callAIService(expenses, periodMonths, scenario) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            expenses,
            period_months: periodMonths,
            scenario
        });

        const options = {
            hostname: '127.0.0.1',
            port: 5000,
            path: '/predict',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            },
            timeout: 2000 // 2 seconds timeout
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    resolve(JSON.parse(body));
                } else {
                    reject(new Error(`AI Status ${res.statusCode}`));
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.on('timeout', () => {
            req.destroy();
            reject(new Error("AI Timeout"));
        });

        req.write(data);
        req.end();
    });
}

function getJSProjections(expenses, periodMonths, scenario) {
    // Original JS logic for fallback
    const sortedExpenses = [...expenses].sort((a, b) => new Date(a.date) - new Date(b.date));
    const firstDate = new Date(sortedExpenses[0].date);
    const lastDate = new Date(sortedExpenses[sortedExpenses.length - 1].date);

    let monthsCovered = (lastDate.getFullYear() - firstDate.getFullYear()) * 12 + (lastDate.getMonth() - firstDate.getMonth());
    monthsCovered = Math.max(monthsCovered, 1);

    const categoryTotals = {};
    expenses.forEach(exp => {
        const cat = exp.category || 'Inconnu';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + (parseFloat(exp.amount) || 0);
    });

    let multiplier = 1.0;
    if (scenario === 'inflation') multiplier = 1.1;
    if (scenario === 'economy') multiplier = 0.9;

    const results = {
        period: periodMonths,
        scenario: scenario,
        historicalAvgMonthly: 0,
        projectedTotal: 0,
        projectedAvgMonthly: 0,
        byCategory: [],
        isAI: false
    };

    let totalHistorical = 0;
    Object.keys(categoryTotals).forEach(cat => {
        const total = categoryTotals[cat];
        const avgMonthly = total / monthsCovered;
        const projected = avgMonthly * periodMonths * multiplier;

        totalHistorical += avgMonthly;
        results.projectedTotal += projected;

        results.byCategory.push({
            name: cat,
            historicalMonthly: avgMonthly,
            projectedSpend: projected,
            trend: scenario
        });
    });

    results.historicalAvgMonthly = totalHistorical;
    results.projectedAvgMonthly = results.projectedTotal / periodMonths;

    return results;
}
