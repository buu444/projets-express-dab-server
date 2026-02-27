/**
 * Global Middleware
 * Injects common variables into views and handles flash messages
 */

module.exports = (req, res, next) => {
    // Safety check for session
    if (req.session) {
        // Inject User
        res.locals.user = req.session.user || null;

        // Inject Theme (Default to light)
        res.locals.theme = req.session.theme || 'light';

        // Handle Flash Messages
        res.locals.flash = req.session.flash || null;
        delete req.session.flash;
    } else {
        res.locals.user = null;
        res.locals.theme = 'light';
        res.locals.flash = null;
    }

    // Inject Current Path for Menu Highlighting
    res.locals.currentPath = req.path;

    next();
};
