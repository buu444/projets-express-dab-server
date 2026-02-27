const categorizer = require('../modules/categorizer');
const expenseModule = require('../modules/expenses');
const logger = require('../modules/logger');

exports.getIndex = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    const rules = categorizer.getRules(userId);
    const categories = expenseModule.getCategories();

    res.render('rules/index', {
        title: 'Règles de Catégorisation',
        rules: rules,
        categories: categories
    });
};

exports.postAdd = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    const { keyword, category } = req.body;

    if (keyword && category) {
        if (categorizer.addRule(keyword, category, userId)) {
            logger.log('RULE_ADD', req.session.user.name, `Added rule: "${keyword}" -> "${category}"`, req);
            req.session.flash = { type: 'success', message: 'Règle ajoutée avec succès.' };
        } else {
            req.session.flash = { type: 'error', message: 'Cette règle existe déjà.' };
        }
    }

    res.redirect('/rules');
};

exports.postDelete = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    const { keyword } = req.body;

    if (keyword) {
        if (categorizer.deleteRule(keyword, userId)) {
            logger.log('RULE_DELETE', req.session.user.name, `Deleted rule: "${keyword}"`, req);
            req.session.flash = { type: 'success', message: 'Règle supprimée.' };
        }
    }

    res.redirect('/rules');
};
