const fs = require('fs');
const path = require('path');

const TRACKING_FILE = path.join(__dirname, '../data/tracking.json');

const getTrackingData = () => {
    try {
        if (!fs.existsSync(TRACKING_FILE)) return [];
        return JSON.parse(fs.readFileSync(TRACKING_FILE, 'utf8'));
    } catch (e) { return []; }
};

/**
 * White-box Predictor
 * Estime l'état du jour J basé sur J-1, J-2...
 */
exports.predictState = (userId) => {
    const allData = getTrackingData();
    const userLogs = allData.filter(d => d.userId === userId).sort((a, b) => new Date(a.date) - new Date(b.date));

    if (userLogs.length === 0) {
        return {
            energy: 5,
            motivation: 5,
            mood: "Neutre",
            interpretation: "Pas assez de données pour une prédiction."
        };
    }

    const lastLog = userLogs[userLogs.length - 1]; // J-1 (conceptually last entry)
    const today = new Date().toISOString().split('T')[0];

    // If last log is today, prediction is basically "what you just said" or projection for tomorrow?
    // Let's assume we predict for "Now/Today" based on "History" (yesterday & trends).
    // If the user already logged today, we can predict "Tomorrow" or refine today.
    // Let's predict "Potential State" based on history.

    let predEnergy = 5;
    let predMotivation = 5;
    let explanation = [];

    // 1. Sleep / Energy Rule
    // We don't have sleep data explicitly, but we have yesterday's energy.
    // Hypothesis: Low energy yesterday -> recovery needed or continued fatigue?
    // Let's say: High Energy yesterday usually sustains. Low Energy might persist.
    if (lastLog.energy < 4) {
        predEnergy = 4;
        explanation.push("Énergie faible hier.");
    } else if (lastLog.energy > 7) {
        predEnergy = 7;
        explanation.push("Bonne dynamique énergétique.");
    }

    // 2. Addiction Impact - PMO (Granular)
    let relapse = false;
    if (lastLog.addictions) {
        const pmoCount = lastLog.addictions.porn || 0;

        if (pmoCount === 1) {
            predMotivation -= 1;
            explanation.push("PMO hier (1x) : Légère baisse de motivation.");
        } else if (pmoCount >= 2) {
            predMotivation -= 3;
            predEnergy -= 2;
            relapse = true;
            explanation.push(`PMO hier (${pmoCount}x) : Brain fog et crash dopaminergique sévère.`);
        }

        // Tobacco impact
        if (lastLog.addictions.tobacco > 5) {
            predMotivation -= 1;
            predEnergy -= 1;
            relapse = true;
            explanation.push("Consommation tabac élevée : Impact sur l'énergie.");
        }
    }

    // 3. Discipline Streak Impact
    if (lastLog.discipline > 7) {
        predMotivation += 1;
        explanation.push("Discipline maintenue : Momentum positif.");
    }

    // 4. Screen Time (Refined thresholds)
    if (lastLog.addictions && lastLog.addictions.screenTime > 240) { // 4h
        predEnergy -= 2;
        explanation.push("Temps d'écran excessif (>4h) : Fatigue mentale importante.");
    } else if (lastLog.addictions && lastLog.addictions.screenTime > 180) { // 3h
        predEnergy -= 1;
        explanation.push("Temps d'écran élevé : Légère fatigue mentale.");
    }

    // Bounds
    predEnergy = Math.max(1, Math.min(10, predEnergy));
    predMotivation = Math.max(1, Math.min(10, predMotivation));

    // Interpret
    let mood = "Neutre";
    if (predEnergy > 6 && predMotivation > 6) mood = "Excellent";
    else if (predEnergy < 4 || predMotivation < 4) mood = "Fatigué";
    if (relapse) mood = "Anxieux";

    return {
        energy: predEnergy,
        motivation: predMotivation,
        mood: mood,
        interpretation: explanation.length > 0 ? explanation.join(" ") : "Stabilité prévue."
    };
};
