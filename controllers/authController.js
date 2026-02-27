/**
 * Auth Controller
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const logger = require('../modules/logger');

exports.getLogin = (req, res) => {
    // If already logged in, redirect to home
    if (req.session.user) {
        return res.redirect('/');
    }
    res.render('login', { title: 'Connexion', error: null });
};

exports.postLogin = (req, res) => {
    const { login, password } = req.body;

    try {
        const usersPath = path.join(__dirname, '../data/users.json');
        const usersData = fs.readFileSync(usersPath, 'utf8');
        const users = JSON.parse(usersData);

        const user = users.find(u => u.login === login);

        let isMatch = false;
        if (user) {
            // Check password
            // Bcrypt hashes start with $2a$, $2b$, or $2y$. 
            // We check if it looks like a bcrypt hash (starts with $2 and is 60 chars) or just try compare if it starts with $
            if (user.password.startsWith('$2') || user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
                isMatch = bcrypt.compareSync(password, user.password);
            } else {
                // Fallback for legacy (should not happen if migration ran)
                isMatch = (user.password === password);
            }
        }

        if (user && isMatch) {
            req.session.user = {
                id: user.id,
                name: user.name,
                role: user.role
            };
            req.session.flash = { type: 'success', message: `Bienvenue, ${user.name}.` };

            logger.log('LOGIN_SUCCESS', user.name, 'User logged in successfully', req);

            const redirectUrl = req.session.returnTo || '/';
            delete req.session.returnTo;
            return res.redirect(redirectUrl);
        } else {
            logger.log('LOGIN_FAILURE', login, 'Invalid credentials', req);
        }
    } catch (e) {
        console.error("Auth Error:", e);
    }

    // Failed
    res.render('login', {
        title: 'Connexion',
        error: 'Identifiants incorrects'
    });
};

// ... existing code ...
exports.logout = (req, res) => {
    if (req.session.user) {
        logger.log('LOGOUT', req.session.user.name, 'User logged out', req);
    }
    req.session.destroy(() => {
        res.redirect('/');
    });
};

exports.getRegister = (req, res) => {
    if (req.session.user) {
        return res.redirect('/');
    }
    res.render('register', { title: 'Créer un compte', error: null });
};

exports.postRegister = (req, res) => {
    const { login, password, confirmPassword, name } = req.body;

    // Basic Validation
    if (!login || !password || !confirmPassword || !name) {
        return res.render('register', { title: 'Créer un compte', error: 'Tous les champs sont requis.' });
    }

    if (password !== confirmPassword) {
        return res.render('register', { title: 'Créer un compte', error: 'Les mots de passe ne correspondent pas.' });
    }

    const usersPath = path.join(__dirname, '../data/users.json');
    let users = [];
    try {
        const usersData = fs.readFileSync(usersPath, 'utf8');
        users = JSON.parse(usersData);
    } catch (e) {
        users = [];
    }

    // Check if user exists
    if (users.find(u => u.login === login)) {
        return res.render('register', { title: 'Créer un compte', error: 'Cet identifiant est déjà pris.' });
    }

    // Create User
    const newUser = {
        id: `u_${Date.now()}`,
        login,
        password: bcrypt.hashSync(password, 10), // Hash immediately
        role: 'user', // Default role
        name,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 4));

    logger.log('REGISTER_SUCCESS', login, 'New user registered', req);

    req.session.flash = { type: 'success', message: 'Compte créé avec succès. Connectez-vous.' };
    res.redirect('/login');
};
