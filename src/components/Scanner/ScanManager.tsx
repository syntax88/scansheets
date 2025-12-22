import { useState } from 'react';
import { QRScanner } from './QRScanner';
import { ScanResultForm } from './ScanResultForm';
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

    const [scannedCode, setScannedCode] = useState<string | null>(null);

    const handleScan = (text: string) => {
        // Debounce: If same code is scanned within 3 seconds, ignore it? 
        // Or if we open a form, we implicitly ignore subsequent scans until form closes.
        if (scannedCode) return; // Already have a code pending

        setIsScanning(false);
        setScannedCode(text);
        setLastScan({ text, time: new Date() });
    };

    const handleFormSubmit = async (formData: any) => {
        if (!user || !selectedSpreadsheet || !selectedSheetName || !scannedCode) return;

        setProcessing(true);
        const notifyPromise = appendRow(
            user.access_token,
            selectedSpreadsheet.id,
            selectedSheetName,
            {
                scannedCode,
                ...formData
            }
        );

        toast.promise(notifyPromise, {
            loading: 'Saving to Sheet...',
            success: 'Successfully saved!',
            error: 'Failed to save',
        }).then(() => {
            setScannedCode(null); // Reset to allow next scan
            setIsScanning(true);  // Auto-restart scanner? Or let user click start? Let's auto-restart for efficiency.
        }).catch((err: any) => {
            console.error(err);
        }).finally(() => {
            setProcessing(false);
        });
    };

    const handleFormCancel = () => {
        setScannedCode(null);
        setIsScanning(true); // Go back to scanner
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
            {/* Keep scanner mounted but hidden to prevent unmount cleanup crashes */}
            <div className={scannedCode ? "hidden" : "block"}>
                <QRScanner
                    isScanning={isScanning}
                    onStartScan={() => setIsScanning(true)}
                    onStopScan={() => setIsScanning(false)}
                    onScanSuccess={handleScan}
                />
            </div>

            {scannedCode && (
                <ScanResultForm
                    scannedCode={scannedCode}
                    onSubmit={handleFormSubmit}
                    onCancel={handleFormCancel}
                    isSubmitting={processing}
                />
            )}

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
