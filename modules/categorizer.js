const fs = require('fs');
const path = require('path');

const RULES_FILE = path.join(__dirname, '../data/category_rules.json');

exports.getRules = (userId) => {
    try {
        if (!fs.existsSync(RULES_FILE)) return [];
        const allRules = JSON.parse(fs.readFileSync(RULES_FILE, 'utf8'));
        return allRules[userId] || [];
    } catch (e) {
        console.error("Error reading rules:", e);
        return [];
    }
};

exports.addRule = (keyword, category, userId) => {
    try {
        let allRules = {};
        if (fs.existsSync(RULES_FILE)) {
            allRules = JSON.parse(fs.readFileSync(RULES_FILE, 'utf8'));
        }

        if (!allRules[userId]) {
            allRules[userId] = [];
        }

        // Avoid duplicates
        if (!allRules[userId].some(r => r.keyword.toLowerCase() === keyword.toLowerCase())) {
            allRules[userId].push({ keyword, category });
            fs.writeFileSync(RULES_FILE, JSON.stringify(allRules, null, 2));
            return true;
        }
        return false;
    } catch (e) {
        console.error("Error writing rule:", e);
        return false;
    }
};

exports.deleteRule = (keyword, userId) => {
    try {
        if (!fs.existsSync(RULES_FILE)) return false;
        let allRules = JSON.parse(fs.readFileSync(RULES_FILE, 'utf8'));

        if (allRules[userId]) {
            const initialLength = allRules[userId].length;
            allRules[userId] = allRules[userId].filter(r => r.keyword !== keyword);

            if (allRules[userId].length !== initialLength) {
                fs.writeFileSync(RULES_FILE, JSON.stringify(allRules, null, 2));
                return true;
            }
        }
        return false;
    } catch (e) { return false; }
};

exports.predictCategory = (description, userId) => {
    if (!description) return null;

    const rules = exports.getRules(userId);
    const descLower = description.toLowerCase();

    for (const rule of rules) {
        if (descLower.includes(rule.keyword.toLowerCase())) {
            return rule.category;
        }
    }
    return null;
};
