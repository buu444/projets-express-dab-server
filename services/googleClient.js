const { google } = require('googleapis');
const oauthConfig = require('../config/oauth');
const mockGoogleService = require('./mockGoogleService');

/**
 * Factory to get the appropriate Google Client (Real or Mock).
 * Returns an interface compatible with googleapis.
 */
exports.getClient = () => {
    // Return a dummy object if Mock, or the real auth client
    if (oauthConfig.isMock) {
        return { isMock: true };
    }

    const oAuth2Client = new google.auth.OAuth2(
        oauthConfig.google.clientId,
        oauthConfig.google.clientSecret,
        oauthConfig.google.redirectUri
    );

    return oAuth2Client;
};

/**
 * Sets credentials for the client (Real Mode only).
 */
exports.setCredentials = (client, tokens) => {
    if (!client.isMock) {
        client.setCredentials(tokens);
    }
};

/**
 * Calendar API Wrapper
 */
exports.calendar = {
    events: {
        insert: async (client, { calendarId, resource }) => {
            if (client.isMock) {
                return mockGoogleService.insertEvent(client, calendarId, resource);
            }
            const calendar = google.calendar({ version: 'v3', auth: client });
            return calendar.events.insert({
                calendarId,
                resource
            });
        }
    }
};

/**
 * Drive API Wrapper
 */
exports.drive = {
    files: {
        create: async (client, { resource, media, fields }) => {
            if (client.isMock) {
                return mockGoogleService.uploadFile(client, resource, media);
            }
            const drive = google.drive({ version: 'v3', auth: client });
            return drive.files.create({
                resource,
                media,
                fields
            });
        }
    }
};
