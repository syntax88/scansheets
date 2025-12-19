import { useEffect, useState } from 'react';
import { useAuth } from '../Auth/AuthProvider';
import { useSheets } from './SheetsProvider';
import { fetchSpreadsheets, fetchSheetTabs } from './SheetService';
import { Loader2, FileSpreadsheet, Layers } from 'lucide-react';
import { cn } from '../../lib/utils';

export const SheetSelector = () => {
    const { user } = useAuth();
    const {
        selectedSpreadsheet,
        selectedSheetName,
        setSelectedSpreadsheet,
        setSelectedSheetName
    } = useSheets();

    const [spreadsheets, setSpreadsheets] = useState<any[]>([]);
    const [sheetTabs, setSheetTabs] = useState<any[]>([]);
    const [loadingFiles, setLoadingFiles] = useState(false);
    const [loadingTabs, setLoadingTabs] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (user?.access_token) {
            setLoadingFiles(true);
            setError(null);
            fetchSpreadsheets(user.access_token)
                .then(data => {
                    if (data.error) {
                        throw new Error(data.error.message);
                    }
                    setSpreadsheets(data.files || []);
                    if (!data.files || data.files.length === 0) {
                        setError("No Google Sheets found. Please create one.");
                    }
                })
                .catch(err => {
                    console.error(err);
                    const msg = err.message || "Failed to load spreadsheets.";
                    // Check specifically for common Drive API errors
                    if (msg.includes("does not have permission")) {
                        setError("[Drive Error] Permission denied. Is the 'Google Drive API' enabled in Google Cloud Console?");
                    } else {
                        setError(`[Drive Error] ${msg}`);
                    }
                })
                .finally(() => setLoadingFiles(false));
        }
    }, [user?.access_token]);

    useEffect(() => {
        if (user?.access_token && selectedSpreadsheet?.id) {
            setLoadingTabs(true);
            setError(null);
            fetchSheetTabs(user.access_token, selectedSpreadsheet.id)
                .then(data => {
                    if (data.error) {
                        throw new Error(data.error.message);
                    }
                    const tabs = data.sheets || [];
                    setSheetTabs(tabs);

                    if (tabs.length === 0) {
                        setError("This spreadsheet has no visible tabs.");
                    } else {
                        // If current selection is not in new list, reset or default to first
                        const currentStillValid = tabs.some((t: any) => t.properties.title === selectedSheetName);
                        if (!currentStillValid) {
                            setSelectedSheetName(tabs[0].properties.title);
                        }
                    }
                })
                .catch(err => {
                    console.error(err);
                    setError(`[Sheets Error] ${err.message || "Failed to load sheet tabs."}`);
                })
                .finally(() => setLoadingTabs(false));
        }
    }, [user?.access_token, selectedSpreadsheet?.id]);

    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4" />
                    Select Spreadsheet
                </label>

                {error && (
                    <div className="bg-red-50 text-red-600 text-xs p-3 rounded-lg mb-2 border border-red-100">
                        {error}
                        {error.includes("Drive API") && (
                            <p className="mt-1 font-bold">Please enable the Google Drive API in Cloud Console.</p>
                        )}
                    </div>
                )}

                <div className="relative">
                    <select
                        className={cn(
                            "w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 transition-colors",
                            loadingFiles && "opacity-50 cursor-not-allowed",
                            error && "border-red-300 bg-red-50"
                        )}
                        value={selectedSpreadsheet?.id || ''}
                        onChange={(e) => {
                            const file = spreadsheets.find(s => s.id === e.target.value);
                            setSelectedSpreadsheet(file || null);
                        }}
                        disabled={loadingFiles}
                    >
                        <option value="">-- Choose a Google Sheet --</option>
                        {spreadsheets.map(file => (
                            <option key={file.id} value={file.id}>{file.name}</option>
                        ))}
                    </select>
                    {loadingFiles && (
                        <div className="absolute right-3 top-3">
                            <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                        </div>
                    )}
                </div>
            </div>

            {selectedSpreadsheet && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        Select Tab
                    </label>
                    <div className="relative">
                        <select
                            className={cn(
                                "w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 transition-colors",
                                loadingTabs && "opacity-50 cursor-not-allowed"
                            )}
                            value={selectedSheetName || ''}
                            onChange={(e) => setSelectedSheetName(e.target.value)}
                            disabled={loadingTabs}
                        >
                            {sheetTabs.map(tab => (
                                <option key={tab.properties.sheetId} value={tab.properties.title}>
                                    {tab.properties.title}
                                </option>
                            ))}
                        </select>
                        {loadingTabs && (
                            <div className="absolute right-3 top-3">
                                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
