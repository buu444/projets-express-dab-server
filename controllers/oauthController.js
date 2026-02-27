const axios = require('axios');
const fs = require('fs');
const path = require('path');
const oauthConfig = require('../config/oauth');
const logger = require('../modules/logger');

// Store simple in-memory state for CSRF protection (in production, use Redis or Session)
const pendingStates = new Set();

exports.getGoogleAuth = (req, res) => {
    const state = Math.random().toString(36).substring(7);
    pendingStates.add(state);

    // Store state in session for verification
    req.session.oauthState = state;

    if (oauthConfig.isMock) {
        // Mock Mode: Redirect to internal consent page
        const params = new URLSearchParams({
            client_id: 'MOCK_CLIENT_ID',
            redirect_uri: oauthConfig.google.redirectUri,
            response_type: 'code',
            scope: oauthConfig.google.scopes.join(' '),
            state: state
        });
        return res.redirect(`/auth/mock-google-consent?${params.toString()}`);
    }

    const params = new URLSearchParams({
        client_id: oauthConfig.google.clientId,
        redirect_uri: oauthConfig.google.redirectUri,
        response_type: 'code',
        scope: oauthConfig.google.scopes.join(' '),
        state: state
    });

    res.redirect(`${oauthConfig.google.authUrl}?${params.toString()}`);
};

exports.getMockConsent = (req, res) => {
    // Render the fake Google page
    const { state } = req.query;
    // Construct the callback URL that the "Authorize" button will hit
    const callbackBase = oauthConfig.google.redirectUri;
    const callbackUrl = `${callbackBase}?state=${state}`;

    res.render('oauth/mock_consent', {
        title: 'Connexion Google (Simulation)',
        callbackUrl
    });
};

exports.getGoogleCallback = async (req, res) => {
    const { code, state } = req.query;

    // 1. Validate CSRF State
    if (!state || state !== req.session.oauthState) {
        logger.log('AUTH_ERROR', 'system', 'Invalid OAuth state', req);
        return res.status(403).send('Invalid state parameter. Possible CSRF attack.');
    }
    delete req.session.oauthState; // Clear state

    try {
        let profile;

        if (oauthConfig.isMock) {
            // Mock Mode: Simulate Profile
            await new Promise(resolve => setTimeout(resolve, 800)); // Network delay simulation
            profile = {
                id: 'mock_google_id_99999',
                email: 'etudiant.demo@gmail.com',
                name: 'Étudiant Démo (Mock)',
                picture: 'https://ui-avatars.com/api/?name=Etudiant+Demo&background=0D8ABC&color=fff'
            };
        } else {
            // Real Mode
            // 2. Exchange Code for Token
            const tokenResponse = await axios.post(oauthConfig.google.tokenUrl, {
                client_id: oauthConfig.google.clientId,
                client_secret: oauthConfig.google.clientSecret,
                code: code,
                grant_type: 'authorization_code',
                redirect_uri: oauthConfig.google.redirectUri
            });

            const accessToken = tokenResponse.data.access_token;

            // 3. Get User Profile
            const profileResponse = await axios.get(oauthConfig.google.userInfoUrl, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            profile = profileResponse.data;
        }

        // 4. Find or Create User
        updateUserDatabase(profile, req);

        res.redirect('/dashboard');

    } catch (error) {
        console.error('OAuth Error:', error.response ? error.response.data : error.message);
        req.session.flash = { type: 'error', message: 'Échec de l\'authentification Google.' };
        return res.redirect('/login');
    }
};

// Helper: Handle User Persistence
function updateUserDatabase(profile, req) {
    const usersPath = path.join(__dirname, '../data/users.json');
    let users = [];

    if (fs.existsSync(usersPath)) {
        users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
    }

    // A. Check if user exists by Google ID
    let user = users.find(u => u.googleId === profile.id);

    // B. Check if user exists by Email (Link accounts)
    if (!user) {
        user = users.find(u => u.login === profile.email); // Assume login is email for some, or check distinct email field if exists?
        // Note: Our current model uses 'login' which might not be email. 
        // We will assume 'login' CAN be an email.

        if (user) {
            // Link Account
            user.googleId = profile.id;
            user.avatar = profile.picture;
            logger.log('AUTH_LINK', user.name, 'Linked Google Account', req);
        }
    }

    // C. Create New User
    if (!user) {
        user = {
            id: `u_${Date.now()}`,
            login: profile.email, // Use email as login
            name: profile.name,
            role: 'user', // Default role (Safe)
            googleId: profile.id,
            avatar: profile.picture,
            createdAt: new Date().toISOString(),
            password: null // No password for OAuth users
        };
        users.push(user);
        logger.log('REGISTER_OAUTH', user.name, 'New Google User Created', req);
    } else {
        // Update existing user info if needed (sync avatar)
        user.avatar = profile.picture;
    }

    // Save DB
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 4));

    // Create Session
    req.session.user = {
        id: user.id,
        name: user.name,
        role: user.role,
        avatar: user.avatar
    };

    logger.log('LOGIN_OAUTH', user.name, 'Logged in with Google', req);
    req.session.flash = { type: 'success', message: `Bienvenue, ${user.name} !` };
}
