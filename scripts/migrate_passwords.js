const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const USERS_PATH = path.join(__dirname, '../data/users.json');

try {
    const data = fs.readFileSync(USERS_PATH, 'utf8');
    let users = JSON.parse(data);
    let updatedCount = 0;

    users = users.map(user => {
        // Check if password looks hashed (bcrypt starts with $2a$ or similar)
        if (!user.password.startsWith('$2a$')) {
            console.log(`Hashing password for user: ${user.login}`);
            const salt = bcrypt.genSaltSync(10);
            user.password = bcrypt.hashSync(user.password, salt);
            updatedCount++;
        }
        return user;
    });

    if (updatedCount > 0) {
        fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 4));
        console.log(`Successfully migrated ${updatedCount} passwords.`);
    } else {
        console.log('No passwords needed migration.');
    }

} catch (e) {
    console.error('Migration failed:', e);
}
