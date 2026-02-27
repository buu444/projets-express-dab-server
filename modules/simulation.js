/**
 * Simulation Module
 * Simulates financial scenarios based on baseline projections
 */

exports.simulateScenario = (baselineMonthlyAvg, periodMonths, scenario) => {
    // baselineMonthlyAvg: Average monthly spending from history
    // scenario: { type: 'one-time' | 'recurring', amount: number, startMonth: number (1-indexed) }

    const baselineCurve = [];
    const simulatedCurve = [];
    let currentBaseline = 0; // Cumulative spending
    let currentSimulated = 0;

    for (let i = 1; i <= periodMonths; i++) {
        // Baseline: Just adds average monthly spending
        currentBaseline += baselineMonthlyAvg;
        baselineCurve.push(parseFloat(currentBaseline.toFixed(2)));

        // Simulation:
        let periodCost = baselineMonthlyAvg;

        if (scenario) {
            const amount = parseFloat(scenario.amount) || 0;
            const startMonth = parseInt(scenario.startMonth) || 1;

            if (scenario.type === 'one-time') {
                if (i === startMonth) {
                    periodCost += amount;
                }
            } else if (scenario.type === 'recurring') {
                if (i >= startMonth) {
                    periodCost += amount;
                }
            }
        }

        currentSimulated += periodCost;
        simulatedCurve.push(parseFloat(currentSimulated.toFixed(2)));
    }

    return {
        labels: Array.from({ length: periodMonths }, (_, i) => `Mois +${i + 1}`),
        baseline: baselineCurve,
        simulated: simulatedCurve,
        difference: parseFloat((currentSimulated - currentBaseline).toFixed(2))
    };
};
