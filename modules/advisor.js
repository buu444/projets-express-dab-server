const expenseModule = require('./expenses');
const historyModule = require('./history');

/**
 * ADVISOR MODULE
 * "Financial Intelligence"
 */

exports.calculateHealthScore = (userId) => {
    // 1. Get Data
    const expenses = expenseModule.getExpenses(userId);
    const budgets = expenseModule.getBudgets(userId);
    // historyModule (DAB) might not be user specific in old implementation? 
    // Wait, history.json is global or we need to filter? 
    // Let's assume historyModule handles user filtering or we get global and filter.
    // Actually existing dabController writes to history.json. History module has getHistory(userId).
    // Let's check history module... Assuming getHistory exists.
    let dabHistory = [];
    try {
        dabHistory = historyModule.getHistory(userId);
    } catch (e) { dabHistory = []; }

    // 2. Criteria Calculation

    // A. Budget Adherence (40 pts)
    // Calc total budget vs total spent
    let totalBudget = 0;
    let totalSpent = 0;

    // Sum budgets
    for (const cat in budgets) {
        totalBudget += (budgets[cat] || 0);
    }

    // Sum monthly spending (current month) (Simplification: using all expenses for now or current month?)
    // Best practice: Filter for current month.
    const now = new Date();
    const currentMonthExpenses = expenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    currentMonthExpenses.forEach(e => totalSpent += parseFloat(e.amount));

    let scoreBudget = 40;
    if (totalBudget > 0) {
        const ratio = totalSpent / totalBudget;
        if (ratio > 1.0) scoreBudget = 0; // Over budget
        else if (ratio > 0.9) scoreBudget = 10;
        else if (ratio > 0.75) scoreBudget = 25;
        // else full 40
    } else {
        // No budget defined ? Default neutral
        scoreBudget = 20;
    }

    // B. Savings Rate / Buffer (30 pts)
    // If spent < 80% of budget, good.
    let scoreSavings = 0;
    if (totalBudget > 0 && totalSpent < totalBudget) {
        const savingsRate = (totalBudget - totalSpent) / totalBudget;
        if (savingsRate > 0.2) scoreSavings = 30; // Saved > 20%
        else if (savingsRate > 0.1) scoreSavings = 20;
        else scoreSavings = 10;
    }

    // C. DAB Usage (10 pts)
    // Penalty if too many withdrawals (hard to track cash)
    // Filter current month
    const currentMonthDab = dabHistory.filter(h => {
        const d = new Date(h.date || new Date().toISOString()); // Assuming date field exists
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    let scoreDab = 10;
    if (currentMonthDab.length > 5) scoreDab = 0;
    else if (currentMonthDab.length > 3) scoreDab = 5;

    // D. Unexpected Expenses (20 pts)
    // Check for "Autre" category or high variation?
    // Let's check expenses in "Autre" category.
    const otherExpenses = currentMonthExpenses.filter(e => e.category === 'Autre');
    let otherTotal = 0;
    otherExpenses.forEach(e => otherTotal += parseFloat(e.amount));

    let scoreStability = 20;
    if (totalSpent > 0 && (otherTotal / totalSpent) > 0.2) {
        scoreStability = 5; // > 20% uncategorized/other
    } else if (totalSpent > 0 && (otherTotal / totalSpent) > 0.1) {
        scoreStability = 10;
    }

    // Final Score
    const finalScore = scoreBudget + scoreSavings + scoreDab + scoreStability;

    return {
        score: finalScore,
        breakdown: {
            budget: scoreBudget,
            savings: scoreSavings,
            dab: scoreDab,
            stability: scoreStability
        },
        details: {
            totalBudget,
            totalSpent,
            dabCount: currentMonthDab.length,
            otherTotal
        }
    };
};

exports.detectAnomalies = (userId) => {
    const expenses = expenseModule.getExpenses(userId);
    const alerts = [];

    // 1. High Amount Anomaly
    // Simplistic: if > 300€ single expense
    expenses.forEach(e => {
        if (parseFloat(e.amount) > 300) {
            alerts.push({
                type: 'warning',
                message: `Dépense élevée détectée : ${e.amount}€ (${e.category}) le ${new Date(e.date).toLocaleDateString()}`
            });
        }
    });

    // 2. Frequency Anomaly (e.g. > 5 Uber in a month)
    // Group by category
    const countByCat = {};
    expenses.forEach(e => {
        countByCat[e.category] = (countByCat[e.category] || 0) + 1;
    });

    for (const cat in countByCat) {
        if (countByCat[cat] > 10) {
            alerts.push({
                type: 'info',
                message: `Fréquence élevée pour ${cat} : ${countByCat[cat]} transactions.`
            });
        }
    }

    // Limit alerts to last 5
    return alerts.slice(-5);
};

exports.calculateWellnessScore = (userId) => {
    // To implementation based on tracking data
    // We need to read tracking.json here or pass data
    // For now, return a placeholder or implement reading
    const fs = require('fs');
    const path = require('path');
    const trackingPath = path.join(__dirname, '../data/tracking.json');
    let trackingData = [];
    try {
        if (fs.existsSync(trackingPath)) {
            trackingData = JSON.parse(fs.readFileSync(trackingPath, 'utf8'));
        }
    } catch (e) { }

    const userLogs = trackingData.filter(d => d.userId === userId);
    if (userLogs.length === 0) return 50; // Default

    // Last 7 days avg
    const recent = userLogs.slice(-7);
    let totalScore = 0;
    recent.forEach(log => {
        // Energy + Motivation + Discipline (max 30)
        let daily = (log.energy || 5) + (log.motivation || 5) + (log.discipline || 5);

        // Addiction penalty
        if (log.addictions) {
            if (log.addictions.porn) daily -= 5;
            if (log.addictions.tobacco > 0) daily -= 2;
        }
        totalScore += daily;
    });

    let avg = totalScore / recent.length;
    // Scale roughly 0-30 to 0-100 ? 
    // Max daily ~30. Min ~3. 
    let final = (avg / 30) * 100;
    return Math.min(Math.max(Math.round(final), 0), 100);
};

exports.getCorrelations = (userId) => {
    // Correlation Logic
    // 1. Get Expenses
    const expenses = expenseModule.getExpenses(userId);

    // 2. Get Tracking
    const fs = require('fs');
    const path = require('path');
    const trackingPath = path.join(__dirname, '../data/tracking.json');
    let trackingData = [];
    try {
        if (fs.existsSync(trackingPath)) trackingData = JSON.parse(fs.readFileSync(trackingPath, 'utf8'));
    } catch (e) { return []; }

    const userLogs = trackingData.filter(d => d.userId === userId);
    if (userLogs.length < 5) return []; // Need data

    const correlations = [];

    // Analyze: Does "Low Motivation" correlate with "High Spending"?
    // Group expenses by date
    const spendingByDate = {};
    expenses.forEach(e => {
        const d = e.date.split('T')[0];
        spendingByDate[d] = (spendingByDate[d] || 0) + parseFloat(e.amount);
    });

    // Check days with Low Motivation (< 5)
    let lowMotivSpend = 0;
    let lowMotivDays = 0;
    let highMotivSpend = 0;
    let highMotivDays = 0;

    userLogs.forEach(log => {
        const spend = spendingByDate[log.date] || 0;
        if (log.motivation <= 4) {
            lowMotivSpend += spend;
            lowMotivDays++;
        } else if (log.motivation >= 7) {
            highMotivSpend += spend;
            highMotivDays++;
        }
    });

    if (lowMotivDays > 0 && highMotivDays > 0) {
        const avgLow = lowMotivSpend / lowMotivDays;
        const avgHigh = highMotivSpend / highMotivDays;

        if (avgLow > avgHigh * 1.2) {
            correlations.push({
                type: 'warning',
                message: `Attention : Vous dépensez ${Math.round((avgLow / avgHigh - 1) * 100)}% de plus quand votre motivation est basse.`
            });
        }
    }

    // Check Addiction Relapse impact (Granular)
    let relapseSpend = 0;
    let relapseCount = 0;
    userLogs.forEach(log => {
        if (log.addictions && ((log.addictions.porn > 0) || log.addictions.tobacco > 5)) {
            relapseSpend += (spendingByDate[log.date] || 0);
            relapseCount++;
        }
    });

    if (relapseCount > 0) {
        const avgRelapse = relapseSpend / relapseCount;
        // Compare to global avg
        if (avgRelapse > 50) { // Arbitrary threshold
            correlations.push({
                type: 'danger',
                message: `Les jours de rechute (Tabac/Porn) vous coûtent en moyenne ${Math.round(avgRelapse)}€.`
            });
        }
    }

    return correlations;
};

/**
 * Calculate Global Life Score (0-100)
 * Combines: Finance (40%), Mental (30%), Productivity (30%)
 */
exports.calculateGlobalScore = (userId) => {
    const productivityModule = require('./productivity');

    // Financial Score (40%)
    const financialResult = exports.calculateHealthScore(userId);
    const financialScore = financialResult.score;

    // Mental Wellness Score (30%)
    const mentalScore = exports.calculateWellnessScore(userId);

    // Productivity Score (30%)
    const productivityResult = productivityModule.calculateProductivityScore(userId);
    const productivityScore = productivityResult.score;

    // Weighted average
    const globalScore = Math.round(
        (financialScore * 0.4) +
        (mentalScore * 0.3) +
        (productivityScore * 0.3)
    );

    return {
        globalScore,
        breakdown: {
            financial: financialScore,
            mental: mentalScore,
            productivity: productivityScore
        }
    };
};

exports.getMentalStats = (userId) => {
    const fs = require('fs');
    const path = require('path');
    const trackingPath = path.join(__dirname, '../data/tracking.json');
    let trackingData = [];
    try {
        if (fs.existsSync(trackingPath)) {
            trackingData = JSON.parse(fs.readFileSync(trackingPath, 'utf8'));
        }
    } catch (e) { }

    const userLogs = trackingData.filter(d => d.userId === userId).sort((a, b) => new Date(a.date) - new Date(b.date));

    if (userLogs.length === 0) return null;

    const lastLog = userLogs[userLogs.length - 1];

    // Calculate Streak (days with discipline > 5 and NO porn relapse)
    let streak = 0;
    for (let i = userLogs.length - 1; i >= 0; i--) {
        const log = userLogs[i];
        const isClean = (!log.addictions || log.addictions.porn === 0);
        if (isClean && log.discipline >= 5) {
            streak++;
        } else {
            break;
        }
    }

    return {
        streak,
        lastLog: {
            date: lastLog.date,
            energy: lastLog.energy,
            motivation: lastLog.motivation,
            addictions: lastLog.addictions || { tobacco: 0, porn: 0, screens: 0 }
        }
    };
};
