const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const logger = require('../modules/logger');

const USERS_PATH = path.join(__dirname, '../data/users.json');

// Helper to save users
function saveUsers(users) {
    fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 4));
}

// Helper to get users
function getUsers() {
    try {
        const data = fs.readFileSync(USERS_PATH, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
}

exports.getIndex = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    // Reload user data to make sure we show updated info
    const users = getUsers();
    const currentUser = users.find(u => u.id === req.session.user.id);

    res.render('profile/index', {
        title: 'Mon Profil',
        user: currentUser
    });
};

exports.postUpdateName = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    const { name } = req.body;
    if (!name) {
        req.session.flash = { type: 'error', message: 'Nom requis.' };
        return res.redirect('/profile');
    }

    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex !== -1) {
        users[userIndex].name = name;
        saveUsers(users);

        // Update session
        req.session.user.name = name;

        logger.log('PROFILE_UPDATE', users[userIndex].login, `Changed name to "${name}"`, req);
        req.session.flash = { type: 'success', message: 'Nom mis à jour.' };
    }

    res.redirect('/profile');
};

exports.postUpdatePassword = (req, res) => {
    const userId = req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
        req.session.flash = { type: 'error', message: 'Tous les champs sont requis.' };
        return res.redirect('/profile');
    }

    if (newPassword !== confirmPassword) {
        req.session.flash = { type: 'error', message: 'La confirmation ne correspond pas.' };
        return res.redirect('/profile');
    }

    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex !== -1) {
        const user = users[userIndex];

        // Verify current password
        // We handle both hashed and plain text (for migration phase safety, though migration script should run)
        let isMatch = false;
        if (user.password.startsWith('$2a$')) {
            isMatch = bcrypt.compareSync(currentPassword, user.password);
        } else {
            isMatch = (user.password === currentPassword);
        }

        if (!isMatch) {
            req.session.flash = { type: 'error', message: 'Mot de passe actuel incorrect.' };
            return res.redirect('/profile');
        }

        // Hash new password
        const salt = bcrypt.genSaltSync(10);
        user.password = bcrypt.hashSync(newPassword, salt);

        saveUsers(users);
        logger.log('PASSWORD_CHANGE', user.login, 'Password changed successfully', req);
        req.session.flash = { type: 'success', message: 'Mot de passe modifié avec succès.' };
    }

    res.redirect('/profile');
};
