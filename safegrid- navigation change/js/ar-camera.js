// ar-camera.js - AR Camera Overlay Module

export class ARCamera {
    constructor() {
        this.video = null;
        this.stream = null;
        this.isActive = false;
        this.onErrorCallback = null;
    }

    async startCamera(videoElement, onError) {
        this.video = videoElement;
        this.onErrorCallback = onError;

        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            
            this.video.srcObject = this.stream;
            this.isActive = true;
            return true;
        } catch (error) {
            console.error('Camera access failed:', error);
            if (this.onErrorCallback) {
                this.onErrorCallback('Camera access denied or unavailable');
            }
            return false;
        }
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        if (this.video) {
            this.video.srcObject = null;
        }
        this.isActive = false;
    }

    isRunning() {
        return this.isActive;
    }
}
