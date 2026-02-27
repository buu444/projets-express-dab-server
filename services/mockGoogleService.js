const fs = require('fs');
const path = require('path');
const logger = require('../modules/logger');

const MOCK_DATA_DIR = path.join(__dirname, '../data/mock_google');

// Ensure mock directory exists
if (!fs.existsSync(MOCK_DATA_DIR)) {
    fs.mkdirSync(MOCK_DATA_DIR, { recursive: true });
}

class MockGoogleService {
    constructor() {
        this.calendarPath = path.join(MOCK_DATA_DIR, 'calendar.json');
        this.drivePath = path.join(MOCK_DATA_DIR, 'drive.json');
    }

    // --- Calendar Methods ---
    async insertEvent(oauth2Client, calendarId, event) {
        logger.log('MOCK_GOOGLE', 'system', `Creating Calendar Event: ${event.summary}`);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        let events = [];
        if (fs.existsSync(this.calendarPath)) {
            events = JSON.parse(fs.readFileSync(this.calendarPath, 'utf8'));
        }

        const newEvent = {
            id: `mock_evt_${Date.now()}`,
            ...event,
            created: new Date().toISOString(),
            htmlLink: 'http://localhost:8080/dashboard?msg=EventCreatedInMock'
        };

        events.push(newEvent);
        fs.writeFileSync(this.calendarPath, JSON.stringify(events, null, 4));

        return { data: newEvent };
    }

    // --- Drive Methods ---
    async uploadFile(oauth2Client, fileMetadata, media) {
        logger.log('MOCK_GOOGLE', 'system', `Uploading Drive File: ${fileMetadata.name}`);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        let files = [];
        if (fs.existsSync(this.drivePath)) {
            files = JSON.parse(fs.readFileSync(this.drivePath, 'utf8'));
        }

        // Save the content physically for debug
        const debugFilePath = path.join(MOCK_DATA_DIR, fileMetadata.name);
        // Assuming media.body is a stream or buffer (here in mock we expect it might be handled simply)
        // For simplicity in Mock, we might just note it. But if we receive a stream, we should pipe it?
        // Let's assume passed media.body is a Buffer for this simple implementation or stream.
        // If it's a stream, we'd pipe. If buffer, write. 
        // We'll simplisticly handle it or just log it.

        const newFile = {
            id: `mock_file_${Date.now()}`,
            name: fileMetadata.name,
            mimeType: fileMetadata.mimeType,
            webViewLink: 'http://localhost:8080/dashboard?msg=FileUploadedInMock',
            createdTime: new Date().toISOString()
        };

        files.push(newFile);
        fs.writeFileSync(this.drivePath, JSON.stringify(files, null, 4));

        return { data: newFile };
    }
}

module.exports = new MockGoogleService();
