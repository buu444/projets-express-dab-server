const express = require('express');
const session = require('express-session');
const path = require('path');

// Import Config
const PORT = 8080;

// Import Middleware & Routes
const globalMiddleware = require('./middleware/global');
const indexRouter = require('./routes/index');
const mainController = require('./controllers/mainController'); // For 404

const app = express();
const helmet = require('helmet');

// Security Middleware
app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP for now to allow CDNs (Bootstrap, FA)
}));

// Configuration EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session Configuration
app.use(session({
    secret: 'mon_secret_super_securise',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // false for dev (http)
}));

// Global Application Middleware (User, Theme, Flash)
app.use(globalMiddleware);

// --- ROUTES ---
app.use('/', indexRouter);

// Main Landing Page (Fix 404 on root)
// We need to ensure this doesn't conflict with indexRouter if indexRouter also has '/'
// content of routes/index.js shows it does NOT have '/'.
// Ideally, add this inside routes/index.js or just use mainController there.
// Let's modify routes/index.js instead for cleanliness, as app.js just mounts indexRouter at '/'.

// --- ERROR HANDLING ---

// 404 - Page Not Found
app.use(mainController.get404);

// 500 - Server Error
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', {
        title: 'Erreur Serveur',
        message: 'Une erreur interne est survenue.',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
