const path = require('path');
const logger = require('../modules/logger');
const expenseModule = require('../modules/expenses');

const TRACKING_FILE = path.join(__dirname, '../data/tracking.json');

const getTrackingData = () => {
    try {
        if (!fs.existsSync(TRACKING_FILE)) return [];
        return JSON.parse(fs.readFileSync(TRACKING_FILE, 'utf8'));
    } catch (e) { return []; }
};

const saveTrackingData = (data) => {
    fs.writeFileSync(TRACKING_FILE, JSON.stringify(data, null, 4));
};

exports.getIndex = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const allData = getTrackingData();
    const userLogs = allData.filter(d => d.userId === userId).sort((a, b) => new Date(b.date) - new Date(a.date));

    // Calculate Streaks (Simple version: consecutive days without relapse)
    // For now, let's just count days since last relapse or 0 if never
    const calculateStreak = (type) => {
        let streak = 0;
        // Check logs sorted desc
        for (let log of userLogs) {
            // If addiction type monitored
            if (log.addictions && log.addictions[type] !== undefined) {
                if (type === 'porn' && log.addictions.porn === true) break; // Relapse
                if (type === 'tobacco' && log.addictions.tobacco > 0) break; // Relapse
                // For screenTime, maybe threshold ?
                streak++;
            }
        }
        return streak;
    };

    const streaks = {
        tobacco: calculateStreak('tobacco'),
        porn: calculateStreak('porn')
    };

    res.render('tracking/index', {
        title: 'Suivi Comportemental',
        logs: userLogs,
        streaks: streaks,
        today: new Date().toISOString().split('T')[0]
    });
};

exports.postLog = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const { date, energy, motivation, discipline, mood, screenTime, tobacco, porn } = req.body;

    const allData = getTrackingData();

    // Remove existing log for same date if any (overwrite)
    let newData = allData.filter(d => !(d.userId === userId && d.date === date));

    const newEntry = {
        id: Date.now().toString(),
        userId,
        date,
        energy: parseInt(energy),
        motivation: parseInt(motivation),
        discipline: parseInt(discipline),
        mood,
        addictions: {
            screenTime: parseInt(screenTime) || 0,
            tobacco: parseInt(tobacco) || 0,
            porn: parseInt(porn) || 0
        }
    };

    newData.push(newEntry);
    saveTrackingData(newData);

    logger.log('TRACKING_LOG', req.session.user.name, `Logged data for ${date}`, req);
    req.session.flash = { type: 'success', message: 'Journal mis à jour.' };
    res.redirect('/tracking');
};

const predictor = require('../modules/predictor');

// API - Get Prediction
exports.getPrediction = (req, res) => {
    if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = req.session.user.id;

    const prediction = predictor.predictState(userId);
    res.json(prediction);
};

// API - Post Log (AJAX)
exports.postLogApi = (req, res) => {
    if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = req.session.user.id;
    const userName = req.session.user.name;

    const { date, energy, motivation, discipline, mood, screenTime, tobacco, porn } = req.body;

    const allData = getTrackingData();
    // Remove existing
    let newData = allData.filter(d => !(d.userId === userId && d.date === date));

    const newEntry = {
        id: Date.now().toString(),
        userId,
        date,
        energy: parseInt(energy),
        motivation: parseInt(motivation),
        discipline: parseInt(discipline),
        mood,
        addictions: {
            screenTime: parseInt(screenTime) || 0,
            tobacco: parseInt(tobacco) || 0,
            porn: porn === true || porn === 'true' || porn === 'on'
        }
    };

    newData.push(newEntry);
    saveTrackingData(newData);

    logger.log('TRACKING_LOG_API', userName, `Logged data via API for ${date}`, req);

    res.json({ success: true, entry: newEntry });
};

// Correlations View
exports.getCorrelations = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const trackingLogs = getTrackingData().filter(d => d.userId === userId);
    const expenses = expenseModule.getExpenses(userId);

    // Aggregate expenses by date
    const dailyExpenses = {};
    expenses.forEach(e => {
        const date = e.date.split('T')[0];
        if (!dailyExpenses[date]) dailyExpenses[date] = 0;
        dailyExpenses[date] += parseFloat(e.amount) || 0;
    });

    // Merge data for D3
    const mergedData = trackingLogs.map(log => ({
        date: log.date,
        mood: parseInt(log.mood) || 0,
        energy: log.energy,
        spent: dailyExpenses[log.date] || 0
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    res.render('tracking/correlations', {
        title: 'Corrélations Mental vs Finance',
        path: '/tracking/correlations',
        data: JSON.stringify(mergedData)
    });
};
