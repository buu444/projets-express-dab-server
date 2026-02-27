const forecastingModule = require('../modules/forecasting');
const simulationModule = require('../modules/simulation');

exports.getIndex = async (req, res) => {
    // Initial render of the simulation page
    res.render('simulation/index', {
        title: 'Simulateur Financier',
        result: null
    });
};

exports.postSimulate = async (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    const { amount, type, startMonth } = req.body;

    // 1. Get Baseline (Avg Monthly Spending)
    // We reuse forecasting logic to get historical average
    // We ask for 12 months just to get the average
    const forecast = await forecastingModule.getProjections(12, 'linear', userId);

    if (!forecast || forecast.error) {
        return res.render('simulation/index', {
            title: 'Simulateur Financier',
            error: 'Pas assez de données pour simuler.',
            result: null
        });
    }

    const baselineAvg = forecast.historicalAvgMonthly;

    // 2. Run Simulation
    const period = 12; // Simulate over 1 year
    const scenario = {
        type: type, // 'one-time' or 'recurring'
        amount: amount,
        startMonth: startMonth
    };

    const simulationResult = simulationModule.simulateScenario(baselineAvg, period, scenario);

    res.render('simulation/index', {
        title: 'Simulateur Financier',
        result: simulationResult,
        input: req.body,
        baselineAvg: baselineAvg
    });
};
