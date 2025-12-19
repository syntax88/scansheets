import { useState } from 'react';
import { QRScanner } from './QRScanner';
import { useSheets } from '../Sheets/SheetsProvider';
import { useAuth } from '../Auth/AuthProvider';
import { appendRow } from '../Sheets/SheetService';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export const ScanManager = () => {
    const { user } = useAuth();
    const { selectedSpreadsheet, selectedSheetName } = useSheets();
    const [isScanning, setIsScanning] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [lastScan, setLastScan] = useState<{ text: string; time: Date } | null>(null);

    const handleScan = async (text: string) => {
        // Prevent duplicate scans within short timeframe or if processing
        if (processing) return;
        if (lastScan && lastScan.text === text && (new Date().getTime() - lastScan.time.getTime() < 3000)) {
            return; // Debounce same code for 3 sec
        }

        setProcessing(true);
        // Pause scanning visually or just handle logic? 
        // Let's stop scanning to give feedback
        setIsScanning(false);
        setLastScan({ text, time: new Date() });

        const notifyPromise = appendRow(
            user!.access_token,
            selectedSpreadsheet!.id,
            selectedSheetName!,
            [text] // appending just the text for now
        );

        toast.promise(notifyPromise, {
            loading: 'Recording to Sheet...',
            success: 'Saved successfully!',
            error: 'Failed to save',
        }).then(() => {
            // Optional: restart scanning automatically?
            // setIsScanning(true); 
        }).catch((err: any) => {
            console.error(err);
        }).finally(() => {
            setProcessing(false);
        });
    };

    if (!user || !selectedSpreadsheet || !selectedSheetName) {
        return (
            <div className="p-8 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <AlertCircle className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Please log in and select a Google Sheet to start scanning.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <QRScanner
                isScanning={isScanning}
                onStartScan={() => setIsScanning(true)}
                onStopScan={() => setIsScanning(false)}
                onScanSuccess={handleScan}
            />

            {/* Last Scan Result Display */}
            {lastScan && (
                <div className="bg-white p-4 rounded-xl shadow border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-400 uppercase font-bold">Last Scanned</p>
                        <p className="text-lg font-mono text-gray-800 break-all">{lastScan.text}</p>
                        <p className="text-xs text-gray-400">{lastScan.time.toLocaleTimeString()}</p>
                    </div>
                    {processing ? (
                        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                    ) : (
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                    )}
                </div>
            )}
        </div>
    );
};
