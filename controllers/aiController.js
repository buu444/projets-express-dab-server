const geminiService = require('../services/geminiService');
const logger = require('../modules/logger');

exports.getIndex = (req, res) => {
    res.render('ai/index', {
        title: 'Assistant Financier (IA)',
        path: '/ai',
        user: req.session.user,
        response: null
    });
};

exports.postAsk = async (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        req.session.flash = { type: 'error', message: 'Veuillez poser une question.' };
        return res.redirect('/ai');
    }

    try {
        const suggestion = await geminiService.getSuggestion(prompt);

        // Render the page with the suggestion card
        res.render('ai/index', {
            title: 'Assistant Financier (IA)',
            path: '/ai',
            user: req.session.user,
            prompt: prompt,
            response: suggestion
        });

    } catch (error) {
        console.error(error);
        req.session.flash = { type: 'error', message: 'Erreur lors de l\'analyse IA.' };
        res.redirect('/ai');
    }
};

// Route to handle the "Action" phase (Simplified for Planner Mode)
exports.postExecute = (req, res) => {
    const { action } = req.body;
    const userName = req.session.user ? req.session.user.name : 'Utilisateur inconnu';

    logger.log('AI_FEEDBACK', userName, `User confirmed or viewed plan: ${action}`, req);
    req.session.flash = { type: 'success', message: `✅ Plan validé. Bonne réussite dans vos objectifs !` };
    res.redirect('/ai');
};
