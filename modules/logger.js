const fs = require('fs');
const path = require('path');

const AUDIT_FILE = path.join(__dirname, '../data/audit.json');

// Ensure file exists
const ensureFileExists = () => {
    if (!fs.existsSync(AUDIT_FILE)) {
        fs.writeFileSync(AUDIT_FILE, '[]');
    }
};

exports.log = (action, user, details, req = null) => {
    ensureFileExists();
    try {
        const logs = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf8'));

        const entry = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            user: user || 'Anonymous',
            action: action,
            details: details || '',
            ip: req ? (req.ip || req.connection.remoteAddress) : 'Unknown'
        };

        // Add to beginning
        logs.unshift(entry);

        // Limit local file size (e.g. 1000 logs)
        if (logs.length > 1000) {
            logs.pop();
        }

        fs.writeFileSync(AUDIT_FILE, JSON.stringify(logs, null, 2));
    } catch (e) {
        console.error("Logger Error:", e);
    }
};

exports.getLogs = (filterUser = null, limit = 100) => {
    ensureFileExists();
    try {
        let logs = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf8'));

        if (filterUser) {
            logs = logs.filter(l => l.user === filterUser);
        }

        return logs.slice(0, limit);
    } catch (e) {
        return [];
    }
};

exports.clearLogs = () => {
    try {
        fs.writeFileSync(AUDIT_FILE, '[]');
        return true;
    } catch (e) {
        return false;
    }
};
