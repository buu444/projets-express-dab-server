const productivity = require('./modules/productivity');
const tasksController = require('./controllers/tasksController');
const fs = require('fs');

console.log('--- Testing Productivity Module ---');
try {
    const kpis = productivity.getKPIs('test-user');
    console.log('KPIs:', kpis);
} catch (e) {
    console.error('Productivity Error:', e);
}

console.log('\n--- Testing Tasks Controller Logic ---');
// Mock request/response
const req = {
    session: { user: { id: 'test-user', name: 'Tester' } },
    query: { filter: 'all' },
    flash: () => { }
};
const res = {
    render: (view, data) => {
        console.log(`Render view: ${view}`);
        console.log('Data keys:', Object.keys(data));
        console.log('Tasks count:', data.tasks.length);
        console.log('KPIs:', data.kpis);
    },
    redirect: (url) => console.log(`Redirect to: ${url}`)
};

try {
    tasksController.getIndex(req, res);
} catch (e) {
    console.error('Controller Error:', e);
}
