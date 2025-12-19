import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { StopCircle, Zap, ZapOff, QrCode, Barcode } from 'lucide-react';
import { cn } from '../../lib/utils';

interface CameraDevice {
    id: string;
    label: string;
}

interface QRScannerProps {
    onScanSuccess: (decodedText: string) => void;
    isScanning: boolean;
    onStartScan: () => void;
    onStopScan: () => void;
}

type ScanMode = 'qr' | 'barcode';

export const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess, isScanning, onStartScan, onStopScan }) => {
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const regionId = "qr-reader-region";
    const [cameras, setCameras] = useState<CameraDevice[]>([]);
    const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isFlashOn, setIsFlashOn] = useState(false);
    const [hasFlash, setHasFlash] = useState(false);
    const [scanMode, setScanMode] = useState<ScanMode>('qr');

    // Initialize scanner instance
    useEffect(() => {
        const scanner = new Html5Qrcode(regionId, {
            verbose: false,
            // Removed experimental features as they can be inconsistent on some devices
        });
        scannerRef.current = scanner;

        // Cleanup
        return () => {
            if (scanner.isScanning) {
                scanner.stop().catch(err => console.error(err));
            }
            scanner.clear();
        };
    }, []);

    // Get Cameras
    useEffect(() => {
        Html5Qrcode.getCameras().then((devices: any[]) => {
            if (devices && devices.length) {
                setCameras(devices);
                // Default to the last camera (usually back camera)
                setSelectedCameraId(devices[devices.length - 1].id);
            }
        }).catch((err: any) => {
            console.error(err);
            setError("Could not access cameras. Please grant permission.");
        });
    }, []);

    // Handle Start/Stop
    useEffect(() => {
        const scanner = scannerRef.current;
        if (!scanner) return;

        if (isScanning && selectedCameraId) {
            // Define formats based on mode - Passing all formats to ensure broad support
            // The "mode" mainly controls the UI box now, as switching formats dynamically can be buggy
            const formats = [
                Html5QrcodeSupportedFormats.QR_CODE,
                Html5QrcodeSupportedFormats.UPC_A,
                Html5QrcodeSupportedFormats.UPC_E,
                Html5QrcodeSupportedFormats.EAN_13,
                Html5QrcodeSupportedFormats.EAN_8,
                Html5QrcodeSupportedFormats.CODE_128,
                Html5QrcodeSupportedFormats.CODE_39,
                Html5QrcodeSupportedFormats.CODE_93,
                Html5QrcodeSupportedFormats.CODABAR,
                Html5QrcodeSupportedFormats.ITF
            ];

            const config = {
                fps: 15, // Increase FPS for faster scanning
                qrbox: scanMode === 'qr' ? { width: 250, height: 250 } : { width: 320, height: 180 }, // Slightly larger barcode box
                aspectRatio: 1.0,
                formatsToSupport: formats
            };

            scanner.start(
                selectedCameraId,
                config,
                (decodedText: string) => {
                    onScanSuccess(decodedText);
                },
                (_errorMessage: any) => {
                    // ignore frame errors
                }
            ).then(() => {
                // Check flash capabilities
                try {
                    const capabilities = scanner.getRunningTrackCapabilities() as MediaTrackCapabilities & { torch?: boolean };
                    setHasFlash(!!capabilities.torch);
                } catch (e) {
                    console.error("Could not get track capabilities", e);
                }
            }).catch((err: any) => {
                console.error(err);
                setError("Failed to start scanner.");
                onStopScan();
            });
        } else {
            if (scanner.isScanning) {
                scanner.stop().then(() => {
                    scanner.clear();
                }).catch((err: any) => console.error(err));
            }
        }
    }, [isScanning, selectedCameraId, onScanSuccess, onStopScan, scanMode]);

    const toggleFlash = () => {
        if (scannerRef.current && hasFlash) {
            scannerRef.current.applyVideoConstraints({
                advanced: [{ torch: !isFlashOn }]
            } as any).then(() => setIsFlashOn(!isFlashOn));
        }
    };

    return (
        <div className="w-full max-w-md mx-auto relative overflow-hidden rounded-2xl bg-black shadow-2xl border border-gray-800">
            {/* Camera Viewport */}
            <div id={regionId} className="w-full h-[400px] bg-gray-900" />

            {/* Overlay UI */}
            {!isScanning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 p-6 text-center">
                    <div className="flex gap-4 mb-6">
                        <button
                            onClick={() => setScanMode('qr')}
                            className={cn(
                                "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all",
                                scanMode === 'qr'
                                    ? "bg-blue-600/20 border-blue-500 text-blue-400"
                                    : "bg-gray-800/50 border-gray-700 text-gray-400 hover:bg-gray-800"
                            )}
                        >
                            <QrCode className="w-8 h-8" />
                            <span className="text-xs font-semibold">QR Code</span>
                        </button>
                        <button
                            onClick={() => setScanMode('barcode')}
                            className={cn(
                                "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all",
                                scanMode === 'barcode'
                                    ? "bg-blue-600/20 border-blue-500 text-blue-400"
                                    : "bg-gray-800/50 border-gray-700 text-gray-400 hover:bg-gray-800"
                            )}
                        >
                            <Barcode className="w-8 h-8" />
                            <span className="text-xs font-semibold">Barcode</span>
                        </button>
                    </div>

                    <button
                        onClick={onStartScan}
                        disabled={!selectedCameraId}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Start {scanMode === 'qr' ? 'QR' : 'Barcode'} Scanner
                    </button>
                    {error && <p className="text-red-400 text-sm mt-4">{error}</p>}
                </div>
            )}

            {/* Controls */}
            {isScanning && (
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between">
                    <div className="flex gap-2">
                        {cameras.length > 1 && (
                            <select
                                className="bg-black/50 text-white text-xs border border-white/20 rounded px-2 py-1 outline-none"
                                value={selectedCameraId || ''}
                                onChange={(e) => {
                                    onStopScan();
                                    setSelectedCameraId(e.target.value);
                                    setTimeout(onStartScan, 100); // restart with new cam
                                }}
                            >
                                {cameras.map(cam => (
                                    <option key={cam.id} value={cam.id}>{cam.label || `Camera ${cam.id.slice(0, 5)}...`}</option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        {hasFlash && (
                            <button
                                onClick={toggleFlash}
                                className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 backdrop-blur-md transition-colors"
                            >
                                {isFlashOn ? <Zap className="w-5 h-5 text-yellow-400" /> : <ZapOff className="w-5 h-5" />}
                            </button>
                        )}
                        <button
                            onClick={onStopScan}
                            className="p-3 rounded-full bg-red-500/20 text-red-500 hover:bg-red-500/30 backdrop-blur-md transition-colors border border-red-500/50"
                        >
                            <StopCircle className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
