
export const fetchSpreadsheets = async (accessToken: string) => {
    const response = await fetch('https://www.googleapis.com/drive/v3/files?q=mimeType="application/vnd.google-apps.spreadsheet"', {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to fetch spreadsheets');
    }
    return await response.json();
};

export const fetchSheetTabs = async (accessToken: string, spreadsheetId: string) => {
    const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?includeGridData=false`, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to fetch sheet tabs');
    }
    return await response.json();
};

export interface SheetRowData {
    scannedCode: string;
    senderName: string;
    senderPhone: string;
    senderAddress: string;
    receiverName: string;
    receiverPhone: string;
    receiverAddress: string;
    status: string;
}

export const appendRow = async (accessToken: string, spreadsheetId: string, sheetName: string, data: SheetRowData) => {
    // Range is simply the sheet name, which implies "append after last row"
    const encodedSheetName = sheetName.includes(' ') ? `'${sheetName}'` : sheetName;
    const range = `${encodedSheetName}!A1`; // A1 is just a starting point, append endpoint handles placement

    // Add metadata: Date, Time
    const now = new Date();
    const date = now.toLocaleDateString();
    const time = now.toLocaleTimeString();

    // Final values: [Date, Time, Scanned Data, Sender Name, Sender Phone, Sender Address, Receiver Name, Receiver Phone, Receiver Address, Status]
    const finalValues = [
        date,
        time,
        data.scannedCode,
        data.senderName,
        data.senderPhone,
        data.senderAddress,
        data.receiverName,
        data.receiverPhone,
        data.receiverAddress,
        data.status
    ];

    const body = {
        values: [finalValues],
    };

    const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Failed to append row');
    }
    return await response.json();
};
