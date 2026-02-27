/**
 * Module DAB (Distributeur Automatique de Billets)
 * Calcule la répartition optimale des billets pour un montant donné.
 * Supporte :
 *  - Configuration des coupures actives
 *  - Stratégies : 'min' (glouton, défaut) et 'max' (privilégie les petites coupures - simulation)
 */

const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../data/config.json');

// Helper to get active bills sorted descending
function getActiveBills() {
    try {
        const data = fs.readFileSync(CONFIG_PATH, 'utf8');
        const config = JSON.parse(data);
        return config.bills
            .filter(b => b.active)
            .sort((a, b) => b.value - a.value)
            .map(b => b.value);
    } catch (err) {
        console.error("Erreur lecture config bills:", err);
        // Fallback default
        return [500, 200, 100, 50, 20, 10, 5];
    }
}

/**
 * Strategy: 'min' (Greedy)
 * Minimizes total number of bills.
 */
function strategyMin(amount, availableBills) {
    let remaining = amount;
    const result = {};

    availableBills.forEach(bill => {
        if (remaining >= bill) {
            const count = Math.floor(remaining / bill);
            if (count > 0) {
                result[bill] = count;
                remaining -= count * bill;
            }
        }
    });

    return { breakdown: result, remainder: remaining };
}

/**
 * Strategy: 'max' (Distribute small bills)
 * Tries to give more bills by skipping largest possible denominations occasionally 
 * or just using a reverse greedy approach (which is risky if not careful, 
 * so specific implementation: use smaller bills first if possible? 
 * Actually 'favor small bills' usually means Greedy on Ascending order, 
 * but that often fails to reach sum. 
 * Better simple approach for "Max bills": 
 * Use the greedy approach but limit the use of largest bills, 
 * OR simpler: Use standard greedy but start checking from smaller denominations? 
 * NO, standard greedy on Ascending order (5, 10...) often fails completely to sum up large numbers efficiently.
 * 
 * Robuster 'Max Bills' simulation for this academic exercise:
 * recursive or limit count of high bills?
 * Let's keep it simple: "Favor smaller bills" -> Remove the largest available bill from the set and try greedy.
 * If that fails (remainder > 0), try with the full set but limit the largest bill usage.
 * 
 * SIMPLER IMPLEMENTATION for "Mix/Max": 
 * Just try to make change using only bills <= 50 if possible?
 * 
 * Let's implement a 'uniform' distribution or just avoiding the max bill if possible.
 */
function strategyMax(amount, availableBills) {
    // Attempt: Exclude the largest 2 available bills to force smaller ones, 
    // unless amount is too huge.

    // safe copy
    let billsToUse = [...availableBills];

    // If we have enough variety, try ignoring the biggest ones
    if (billsToUse.length > 3) {
        // Try without top 2
        let subSet = billsToUse.slice(2);
        let attempt = strategyMin(amount, subSet);
        if (attempt.remainder === 0) return attempt;

        // Try without top 1
        subSet = billsToUse.slice(1);
        attempt = strategyMin(amount, subSet);
        if (attempt.remainder === 0) return attempt;
    }

    // Fallback to standard min if we can't do it with smaller bills
    return strategyMin(amount, availableBills);
}

function calculateBills(amount, strategy = 'min') {
    const activeBills = getActiveBills();
    let result;

    if (strategy === 'max') {
        result = strategyMax(amount, activeBills);
    } else {
        result = strategyMin(amount, activeBills);
    }

    return {
        ...result,
        strategy: strategy
    };
}

module.exports = {
    calculateBills,
    getActiveBills
};
