const forecastingModule = require('../modules/forecasting');

exports.getIndex = async (req, res) => {
    try {
        // Automatic run with default parameters
        const period = 6;
        const scenario = 'standard';
        const userId = (req.session.user && req.session.user.role === 'admin') ? null : (req.session.user ? req.session.user.id : null);

        const results = await forecastingModule.getProjections(period, scenario, userId);

        if (results.error) {
            // If data is insufficient, show the form with the error
            return res.render('forecasting/index', {
                title: 'Prévisions Financières',
                results: null,
                error: results.error
            });
        }

        res.render('forecasting/results', {
            title: 'Résultats des Prévisions',
            results: results,
            error: null,
            welcomeMessage: results.isAI ? "BIENVENUE SERVICE DE PRESVISION PAR IA OPEN" : null
        });
    } catch (e) {
        console.error("Forecasting Controller Auto-Run Error:", e);
        res.render('forecasting/index', {
            title: 'Prévisions Financières',
            results: null,
            error: "Une erreur est survenue lors de l'initialisation de l'IA."
        });
    }
};

exports.postCalculate = async (req, res) => {
    const { period, scenario } = req.body;

    if (!period || !scenario) {
        return res.render('forecasting/index', {
            title: 'Prévisions Financières',
            results: null,
            error: "Veuillez choisir une période et un scénario."
        });
    }

    try {
        const userId = (req.session.user && req.session.user.role === 'admin') ? null : (req.session.user ? req.session.user.id : null);
        const results = await forecastingModule.getProjections(parseInt(period), scenario, userId);

        if (results.error) {
            return res.render('forecasting/index', {
                title: 'Prévisions Financières',
                results: null,
                error: results.error
            });
        }

        res.render('forecasting/results', {
            title: 'Résultats des Prévisions',
            results: results,
            error: null
        });
    } catch (e) {
        console.error("Forecasting Controller Error:", e);
        res.render('forecasting/index', {
            title: 'Prévisions Financières',
            results: null,
            error: "Une erreur est survenue lors du calcul."
        });
    }
};
