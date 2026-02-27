const fs = require('fs');
const path = require('path');

const getHistoryPath = (userId) => {
    // If no user, maybe admin looking at global or just default file
    if (!userId) return path.join(__dirname, '../data/history.json');
    return path.join(__dirname, `../data/history_${userId}.json`);
};

// Get history
exports.getHistory = (userId = null) => {
    try {
        const filePath = getHistoryPath(userId);
        if (!fs.existsSync(filePath)) {
            return [];
        }
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Erreur lecture historique:", err);
        return [];
    }
};

// Add entry
exports.addEntry = (entry, userId = null) => {
    try {
        const history = exports.getHistory(userId);
        const filePath = getHistoryPath(userId);

        // Add ID and Timestamp
        const newEntry = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            ...entry
        };

        // Add to beginning
        history.unshift(newEntry);

        // Limit history size (e.g. 500 entries)
        if (history.length > 500) {
            history.pop();
        }

        fs.writeFileSync(filePath, JSON.stringify(history, null, 2));
        return newEntry;
    } catch (err) {
        console.error("Erreur écriture historique:", err);
        return null;
    }
};

// Clear history
exports.clearHistory = (userId = null) => {
    try {
        const filePath = getHistoryPath(userId);
        fs.writeFileSync(filePath, '[]');
        return true;
    } catch (err) {
        return false;
    }
};
