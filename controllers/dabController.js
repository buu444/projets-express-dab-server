/**
 * DAB Controller
 */
const dabModule = require('../modules/dab');
const historyModule = require('../modules/history');

const logger = require('../modules/logger');

exports.getDab = (req, res) => {
    const montant = req.params.montant;
    const strategy = req.query.strategy || 'min'; // Default min

    let result = null;
    let error = null;

    if (montant) {
        // ... (existing checks) ...
        const amountNum = parseInt(montant, 10);

        if (isNaN(amountNum)) {
            return res.render('errors/dab_invalid', { title: 'Saisie Incorrecte', message: 'Veuillez entrer un montant numérique valide.' });
        }
        // Error: Negative or Zero
        if (amountNum <= 0) {
            return res.render('errors/dab_negative', { title: 'Montant Invalide', message: 'Le montant du retrait doit être positif.' });
        }

        // Error: Too High (Arbitrary limit)
        if (amountNum > 5000) {
            return res.render('errors/dab_limit', { title: 'Plafond Dépassé', message: 'Le montant maximum autorisé est de 5000 €.' });
        }

        try {
            result = dabModule.calculateBills(amountNum, strategy);

            // Error: Non-divisible (Remainder > 0)
            if (result.remainder > 0) {
                return res.render('errors/dab_indivisible', {
                    title: 'Montant Non Distribuable',
                    message: `Nous ne pouvons pas délivrer la somme exacte de ${amountNum} € avec les coupures disponibles.`,
                    remainder: result.remainder
                });
            }

            // Success: Log to history
            const user = req.session.user ? req.session.user.name : 'Unknown';

            historyModule.addEntry({
                user: user,
                amount: amountNum,
                strategy: strategy,
                success: true,
                breakdown: result.breakdown,
                remainder: 0,
                error: null
            }, req.session.user ? req.session.user.id : null);

            logger.log('DAB_WITHDRAWAL', user, `Withdrew ${amountNum}€ (Strategy: ${strategy})`, req);

        } catch (e) {
            error = "Erreur de calcul";
            console.error(e);
            return res.render('error', { title: 'Erreur Technique', message: 'Une erreur interne est survenue lors du calcul.' });
        }
    }

    res.render('dab', {
        title: 'DAB',
        montant: montant,
        result: result,
        resultError: error,
        currentStrategy: strategy
    });
};

exports.postDab = (req, res) => {
    const montant = req.body.montant;
    const strategy = req.body.strategy || 'min';
    res.redirect(`/dab/${montant}?strategy=${strategy}`);
};
