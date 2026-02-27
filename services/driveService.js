const googleClient = require('./googleClient');
const logger = require('../modules/logger');
const path = require('path');
const Excel = require('exceljs');

exports.exportToDrive = async (user, data) => {
    try {
        // 1. Generate Excel File in Memory
        const workbook = new Excel.Workbook();
        const worksheet = workbook.addWorksheet('Rapport Financier');

        // Headers
        worksheet.columns = [
            { header: 'Catégorie', key: 'category', width: 20 },
            { header: 'Montant', key: 'amount', width: 15 },
            { header: 'Date', key: 'date', width: 15 },
            { header: 'Description', key: 'description', width: 30 }
        ];

        // Add Data
        data.expenses.forEach(expense => {
            worksheet.addRow({
                category: expense.category,
                amount: expense.amount,
                date: expense.date,
                description: expense.description || ''
            });
        });

        // Generate Buffer
        const buffer = await workbook.xlsx.writeBuffer();

        // 2. Prepare Authenticated Client
        // In a real app with offline access, we would refresh the token here using user.refreshToken
        // For this demo context (simple flow), we assume the client is already set up in the controller
        // OR we use the global client if we are strictly in Mock Mode. 
        // Architecture Decision: We will ask the Controller to pass the initialized Auth Client.

        // However, specifically for Mock Mode, we can just get a fresh client.
        // For Real Mode, we need the user's specific credentials. 
        // Simplification for Phase 14: We assume "Mock Mode" predominantly or Session-based token.
        // Let's rely on the controller to pass the `oauth2Client`.

        // But wait, the Plan said "services/driveService.js : Logic only".
        // We need an `oauth2Client` to pass to `googleClient.drive.files.create`.

        // We will make this function accept `authClient`.
    } catch (error) {
        throw error;
    }
};

// Refined Implementation below
exports.uploadExcel = async (authClient, fileName, dataRows) => {
    try {
        // 1. Generate Excel
        const workbook = new Excel.Workbook();
        const worksheet = workbook.addWorksheet('Data');

        // Dynamic Columns based on first row
        if (dataRows.length > 0) {
            worksheet.columns = Object.keys(dataRows[0]).map(key => ({ header: key, key, width: 20 }));
            worksheet.addRows(dataRows);
        }

        const buffer = await workbook.xlsx.writeBuffer();

        // 2. Upload using our Factory Wrapper
        const fileMetadata = {
            name: fileName,
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        };

        const media = {
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            body: buffer // Buffer is handled by Google APIs (and our Mock)
        };

        const response = await googleClient.drive.files.create(authClient, {
            resource: fileMetadata,
            media: media,
            fields: 'id, name, webViewLink'
        });

        logger.log('DRIVE_UPLOAD', 'system', `File uploaded: ${fileName}`);
        return response.data;

    } catch (error) {
        logger.log('DRIVE_ERROR', 'system', `Upload Failed: ${error.message}`);
        throw error;
    }
};
