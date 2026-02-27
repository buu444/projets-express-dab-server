const googleClient = require('./googleClient');
const logger = require('../modules/logger');

exports.addToCalendar = async (authClient, eventData) => {
    try {
        // Validation
        if (!eventData.summary || !eventData.start || !eventData.end) {
            throw new Error('Missing required event fields (summary, start, end)');
        }

        const event = {
            summary: eventData.summary,
            description: eventData.description || 'Added via Express DAB App',
            start: {
                dateTime: eventData.start, // ISO String expected
                timeZone: 'Europe/Paris',
            },
            end: {
                dateTime: eventData.end,
                timeZone: 'Europe/Paris',
            },
        };

        const response = await googleClient.calendar.events.insert(authClient, {
            calendarId: 'primary',
            resource: event,
        });

        logger.log('CALENDAR_ADD', 'system', `Event created: ${eventData.summary}`);
        return response.data;

    } catch (error) {
        logger.log('CALENDAR_ERROR', 'system', `Failed to add event: ${error.message}`);
        throw error;
    }
};
