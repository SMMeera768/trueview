// qr.js - QR Code Scanner Module

export class QRScanner {
    constructor() {
        this.video = null;
        this.stream = null;
        this.scanning = false;
        this.onScanCallback = null;
    }

    async startScanning(videoElement, onScan) {
        this.video = videoElement;
        this.onScanCallback = onScan;

        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            
            this.video.srcObject = this.stream;
            this.scanning = true;
            this.scanFrame();
            return true;
        } catch (error) {
            console.error('Camera access denied:', error);
            alert('Camera access is required for QR scanning. Please enable camera permissions.');
            return false;
        }
    }

    stopScanning() {
        this.scanning = false;
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        if (this.video) {
            this.video.srcObject = null;
        }
    }

    scanFrame() {
        if (!this.scanning) return;

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', { willReadFrequently: true });
        
        if (this.video.readyState === this.video.HAVE_ENOUGH_DATA) {
            canvas.height = this.video.videoHeight;
            canvas.width = this.video.videoWidth;
            
            if (canvas.width > 0 && canvas.height > 0) {
                context.drawImage(this.video, 0, 0, canvas.width, canvas.height);
                
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                const code = this.detectQRCode(imageData);
                
                if (code) {
                    this.onScanCallback(code);
                    this.stopScanning();
                    return;
                }
            }
        }

        requestAnimationFrame(() => this.scanFrame());
    }

    // Simple QR detection using jsQR library
    detectQRCode(imageData) {
        // Check if jsQR is loaded
        if (typeof window.jsQR === 'undefined') {
            console.warn('jsQR library not loaded yet');
            return null;
        }
        
        try {
            const code = window.jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });
            
            if (code && code.data) {
                console.log('QR Code detected:', code.data);
                // Extract node ID from QR data
                // Expected format: "SAFEGRID:nodeId" or just "nodeId"
                const data = code.data;
                if (data.startsWith('SAFEGRID:')) {
                    return data.replace('SAFEGRID:', '');
                }
                return data;
            }
        } catch (error) {
            console.error('QR detection error:', error);
        }
        
        return null;
    }

    static generateQRCode(nodeId) {
        // Generate QR code data URL
        // Using a simple text-based QR for demo
        // In production, use qrcode.js library
        
        const qrData = `SAFEGRID:${nodeId}`;
        return qrData;
    }

    static async generateQRImage(nodeId) {
        // Use QRCode.js library to generate actual QR code
        const container = document.createElement('div');
        container.style.display = 'inline-block';
        
        if (typeof QRCode !== 'undefined') {
            new QRCode(container, {
                text: `SAFEGRID:${nodeId}`,
                width: 256,
                height: 256,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
            
            // Wait for QR code to render
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const canvas = container.querySelector('canvas');
            if (canvas) {
                return canvas.toDataURL();
            }
        }
        
        // Fallback if library not loaded
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#000000';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('QR Code for:', size/2, size/2 - 20);
        ctx.fillText(nodeId, size/2, size/2);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, size-20, size-20);
        
        return canvas.toDataURL();
    }
}

// Manual QR input fallback
export function showManualInput(onSubmit) {
    const nodeId = prompt('Enter Node ID (e.g., entrance, seminar1, bio_lab1):');
    if (nodeId) {
        onSubmit(nodeId);
    }
}
