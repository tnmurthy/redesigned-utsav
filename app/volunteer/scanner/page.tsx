'use client';

import { useCallback, useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function VolunteerScannerPage() {
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'processing'>('idle');
    const [message, setMessage] = useState<string>('');

    const validateBooking = useCallback(async (_bookingId: string) => {
        void _bookingId;

        try {
            // In production:
            // const res = await api.post('/checkin/checkins/scan/', { booking_id: bookingId, checkin_point_id: 'gate-1-uuid' });

            // Mock API delay
            await new Promise(resolve => setTimeout(resolve, 800));

            setStatus('success');
            setMessage(`Booking Verified! Devotee checked in successfully.`);
        } catch (error: unknown) {
            const detail = error && typeof error === 'object' && 'response' in error
                ? (error as { response?: { data?: { detail?: string } } }).response?.data?.detail
                : undefined;
            setStatus('error');
            setMessage(detail || 'Validation failed. Booking may be invalid or already consumed.');
        }
    }, []);

    useEffect(() => {
        // Initialize the scanner when component mounts
        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
            /* verbose= */ false
        );

        scanner.render(onScanSuccess, onScanFailure);

        function onScanSuccess(decodedText: string) {
            // decodedText format should be "BOOKING:booking_id:user_id"
            setScanResult(decodedText);
            setStatus('processing');
            setMessage('Validating booking...');
            
            // Extract booking ID
            const parts = decodedText.split(':');
            if (parts.length >= 2 && parts[0] === 'BOOKING') {
                const bookingId = parts[1];
                validateBooking(bookingId);
            } else {
                setStatus('error');
                setMessage('Invalid QR code format. Not a recognized booking ticket.');
            }
            
            // Optional: Pause scanner to prevent double scanning immediately
            scanner.pause(true);
            setTimeout(() => scanner.resume(), 3000);
        }

        function onScanFailure() {
            // handle scan failure, usually better to ignore and keep scanning
        }

        return () => {
            scanner.clear().catch((error: unknown) => {
                console.error("Failed to clear html5QrcodeScanner. ", error);
            });
        };
    }, [validateBooking]);

    return (
        <div className="max-w-xl mx-auto p-4 flex flex-col items-center space-y-6">
            <h1 className="text-2xl font-bold text-gray-900 mt-4">Gate Scanner</h1>
            <p className="text-gray-600 text-center">Point the camera at the devotee&apos;s QR code ticket to record attendance.</p>
            
            <div className="w-full max-w-sm rounded-lg overflow-hidden shadow-lg border border-gray-200">
                <div id="reader" className="w-full h-auto"></div>
            </div>
            
            {status !== 'idle' && (
                <div className={`w-full max-w-sm p-4 rounded-lg text-center font-medium ${
                    status === 'processing' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                    status === 'success' ? 'bg-green-100 text-green-800 border border-green-200' :
                    'bg-red-100 text-red-800 border border-red-200'
                }`}>
                    {message}
                    {scanResult && <p className="text-xs mt-2 opacity-75 font-mono break-all">{scanResult}</p>}
                </div>
            )}
            
            <button 
                onClick={() => { setStatus('idle'); setScanResult(null); setMessage(''); }}
                className="text-orange-600 hover:text-orange-800 text-sm font-medium underline"
            >
                Reset Scanner
            </button>
        </div>
    );
}
