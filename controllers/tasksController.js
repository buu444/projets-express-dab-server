const fs = require('fs');
const path = require('path');
const logger = require('../modules/logger');
const productivityModule = require('../modules/productivity');
const calendarService = require('../services/calendarService');
const googleClient = require('../services/googleClient');

const DATA_FILE = path.join(__dirname, '../data/tasks.json');
const TIME_LOGS_FILE = path.join(__dirname, '../data/time_logs.json');

const getTasks = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) return [];
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) { return []; }
};

const saveTasks = (tasks) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 4));
};

const getTimeLogs = () => {
    try {
        if (!fs.existsSync(TIME_LOGS_FILE)) return [];
        return JSON.parse(fs.readFileSync(TIME_LOGS_FILE, 'utf8'));
    } catch (e) { return []; }
};

const saveTimeLogs = (logs) => {
    fs.writeFileSync(TIME_LOGS_FILE, JSON.stringify(logs, null, 4));
};

// Helper to get Auth Client from Session
function getAuthClient(req) {
    const client = googleClient.getClient();
    // In a real scenario, we would set credentials from `req.session.tokens`
    // For Mock mode, it just returns the mock object.
    return client;
}

exports.postAddToCalendar = async (req, res) => {
    const { taskId, date, startTime, duration } = req.body;

    try {
        // 1. Get Task Logic
        let tasks = getTasks(); // Use the getter which handles file check
        const task = tasks.find(t => t.id === taskId);
        if (!task) throw new Error('Task not found');

        // 2. Prepare Event Data
        // Calculate End Time
        const startDateTime = new Date(`${date}T${startTime}:00`);
        const endDateTime = new Date(startDateTime.getTime() + (duration * 60000));

        const eventData = {
            summary: `[DAB] ${task.title}`,
            description: `Work on task: ${task.title} (Priority: ${task.priority})`,
            start: startDateTime.toISOString(),
            end: endDateTime.toISOString()
        };

        // 3. Call Service
        const client = getAuthClient(req);
        await calendarService.addToCalendar(client, eventData);

        req.session.flash = { type: 'success', message: 'Tâche ajoutée au calendrier !' };
        res.redirect('/tasks');

    } catch (error) {
        console.error(error);
        req.session.flash = { type: 'error', message: 'Erreur lors de l\'ajout au calendrier.' };
        res.redirect('/tasks');
    }
};

exports.getIndex = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const allTasks = getTasks();
    const userTasks = allTasks.filter(t => t.userId === userId);

    // Filter by status
    const filter = req.query.filter || 'all';
    let filteredTasks = userTasks;
    if (filter !== 'all') {
        filteredTasks = userTasks.filter(t => t.status === filter);
    }

    // Sort by priority and deadline
    filteredTasks.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        return new Date(a.deadline) - new Date(b.deadline);
    });

    const kpis = productivityModule.getKPIs(userId);

    res.render('tasks/index', {
        title: 'Mes Tâches',
        tasks: filteredTasks,
        filter,
        kpis
    });
};

exports.postCreate = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const { title, description, priority, deadline } = req.body;

    const tasks = getTasks();
    const newTask = {
        id: `task_${Date.now()}`,
        userId,
        title,
        description: description || '',
        priority: priority || 'medium',
        deadline: deadline || null,
        status: 'todo',
        createdAt: new Date().toISOString(),
        completedAt: null,
        timeSpent: 0
    };

    tasks.push(newTask);
    saveTasks(tasks);

    logger.log('TASK_CREATE', req.session.user.name, `Created task: ${title}`, req);
    req.session.flash = { type: 'success', message: 'Tâche créée.' };
    res.redirect('/tasks');
};

exports.postUpdate = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const { taskId, title, description, priority, deadline, status } = req.body;

    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId && t.userId === userId);

    if (!task) {
        req.session.flash = { type: 'error', message: 'Tâche introuvable.' };
        return res.redirect('/tasks');
    }

    task.title = title || task.title;
    task.description = description !== undefined ? description : task.description;
    task.priority = priority || task.priority;
    task.deadline = deadline || task.deadline;
    task.status = status || task.status;

    if (status === 'done' && !task.completedAt) {
        task.completedAt = new Date().toISOString();
    } else if (status !== 'done') {
        task.completedAt = null;
    }

    saveTasks(tasks);

    logger.log('TASK_UPDATE', req.session.user.name, `Updated task: ${task.title}`, req);
    req.session.flash = { type: 'success', message: 'Tâche mise à jour.' };
    res.redirect('/tasks');
};

exports.postDelete = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const { taskId } = req.body;

    let tasks = getTasks();
    const taskIndex = tasks.findIndex(t => t.id === taskId && t.userId === userId);

    if (taskIndex === -1) {
        req.session.flash = { type: 'error', message: 'Tâche introuvable.' };
        return res.redirect('/tasks');
    }

    const deletedTask = tasks.splice(taskIndex, 1)[0];
    saveTasks(tasks);

    logger.log('TASK_DELETE', req.session.user.name, `Deleted task: ${deletedTask.title}`, req);
    req.session.flash = { type: 'success', message: 'Tâche supprimée.' };
    res.redirect('/tasks');
};

exports.postLogTime = (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const userId = req.session.user.id;

    const { taskId, duration, note } = req.body;

    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId && t.userId === userId);

    if (!task) {
        req.session.flash = { type: 'error', message: 'Tâche introuvable.' };
        return res.redirect('/tasks');
    }

    const timeLogs = getTimeLogs();
    const newLog = {
        id: `log_${Date.now()}`,
        userId,
        taskId,
        date: new Date().toISOString().split('T')[0],
        duration: parseInt(duration) || 0,
        note: note || ''
    };

    timeLogs.push(newLog);
    saveTimeLogs(timeLogs);

    // Update task timeSpent
    task.timeSpent = (task.timeSpent || 0) + newLog.duration;
    saveTasks(tasks);

    logger.log('TIME_LOG', req.session.user.name, `Logged ${duration}min on task: ${task.title}`, req);
    req.session.flash = { type: 'success', message: `${duration} minutes enregistrées.` };
    res.redirect('/tasks');
};
