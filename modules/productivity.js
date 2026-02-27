const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(__dirname, '../data/tasks.json');
const TIME_LOGS_FILE = path.join(__dirname, '../data/time_logs.json');

const getTasks = () => {
    try {
        if (!fs.existsSync(TASKS_FILE)) return [];
        return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
    } catch (e) { return []; }
};

const getTimeLogs = () => {
    try {
        if (!fs.existsSync(TIME_LOGS_FILE)) return [];
        return JSON.parse(fs.readFileSync(TIME_LOGS_FILE, 'utf8'));
    } catch (e) { return []; }
};

/**
 * Calculate Productivity Score (0-100)
 * Based on: Focus, Completion, Regularity
 */
exports.calculateProductivityScore = (userId) => {
    const tasks = getTasks().filter(t => t.userId === userId);
    const timeLogs = getTimeLogs().filter(l => l.userId === userId);

    if (tasks.length === 0) {
        return {
            score: 50,
            breakdown: { focus: 20, completion: 20, regularity: 10 },
            details: {
                totalTime: 0,
                highPriorityTime: 0,
                completedTasks: 0,
                totalTasks: 0,
                daysWorked: 0
            }
        };
    }

    // 1. Focus Score (40 pts) - Time on high priority tasks
    let totalTime = 0;
    let highPriorityTime = 0;

    timeLogs.forEach(log => {
        const task = tasks.find(t => t.id === log.taskId);
        if (task) {
            totalTime += log.duration;
            if (task.priority === 'high') highPriorityTime += log.duration;
        }
    });

    let focusScore = 0;
    if (totalTime > 0) {
        const focusRatio = highPriorityTime / totalTime;
        focusScore = Math.round(focusRatio * 40);
    }

    // 2. Completion Score (40 pts) - % of tasks completed
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const completionRate = tasks.length > 0 ? completedTasks / tasks.length : 0;
    const completionScore = Math.round(completionRate * 40);

    // 3. Regularity Score (20 pts) - Daily work streak
    const now = new Date();
    const last7Days = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        last7Days.push(d.toISOString().split('T')[0]);
    }

    const daysWorked = last7Days.filter(date => {
        return timeLogs.some(log => log.date === date);
    }).length;

    const regularityScore = Math.round((daysWorked / 7) * 20);

    const finalScore = focusScore + completionScore + regularityScore;

    return {
        score: finalScore,
        breakdown: {
            focus: focusScore,
            completion: completionScore,
            regularity: regularityScore
        },
        details: {
            totalTime,
            highPriorityTime,
            completedTasks,
            totalTasks: tasks.length,
            daysWorked
        }
    };
};

/**
 * Get KPIs
 */
exports.getKPIs = (userId) => {
    const result = exports.calculateProductivityScore(userId);
    return {
        focus: result.details.totalTime > 0
            ? Math.round((result.details.highPriorityTime / result.details.totalTime) * 100)
            : 0,
        completionRate: result.details.totalTasks > 0
            ? Math.round((result.details.completedTasks / result.details.totalTasks) * 100)
            : 0,
        streak: result.details.daysWorked
    };
};
