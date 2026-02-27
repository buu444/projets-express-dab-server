/**
 * Main Controller
 * Handles connection-agnostic pages
 */

exports.getHome = (req, res) => {
    res.render('index', { title: 'Accueil' });
};

exports.getLanding = (req, res) => {
    // If user is logged in, they might still want to see the landing, 
    // but we can make the CTA smart in the view.
    res.render('landing', {
        title: 'FinanceOS - Votre Assistant Financier',
        path: '/'
    });
};

exports.getAbout = (req, res) => {
    res.render('about', {
        title: 'Projet Académique - FinanceOS',
        path: '/about'
    });
};

exports.get404 = (req, res) => {
    res.status(404).render('404', { title: 'Page Non Trouvée' });
};
