/**
 * Authentication Middleware
 */

module.exports = {
    // Check if user is logged in
    isAuthenticated: (req, res, next) => {
        if (req.session && req.session.user) {
            return next();
        }
        // Save original URL to redirect back after login
        req.session.returnTo = req.originalUrl;
        req.session.flash = { type: 'error', message: 'Veuillez vous connecter pour accéder à cette page.' };
        res.redirect('/login');
    },

    // Check if user has admin privileges
    isAdmin: (req, res, next) => {
        if (req.session && req.session.user && req.session.user.role === 'admin') {
            return next();
        }
        res.status(403).render('error', {
            title: 'Accès restreint',
            message: 'Vous n\'avez pas les droits administrateur requis.',
            error: { status: 403 }
        });
    }
};
