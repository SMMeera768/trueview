// voice.js - Voice Guidance Module

export class VoiceGuidance {
    constructor() {
        this.synth = window.speechSynthesis;
        this.enabled = false;
        this.voice = null;
        this.initVoice();
    }

    initVoice() {
        if (!this.synth) return;
        
        // Wait for voices to load
        if (this.synth.getVoices().length > 0) {
            this.selectVoice();
        } else {
            this.synth.addEventListener('voiceschanged', () => {
                this.selectVoice();
            });
        }
    }

    selectVoice() {
        const voices = this.synth.getVoices();
        // Prefer English voices
        this.voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
    }

    speak(text) {
        if (!this.enabled || !this.synth) return;
        
        // Cancel any ongoing speech
        this.synth.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = this.voice;
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        this.synth.speak(utterance);
    }

    announceDirection(direction, destination, distance) {
        const text = `Turn ${direction} towards ${destination}. ${distance} meters ahead.`;
        this.speak(text);
    }

    announceArrival(destination) {
        this.speak(`You have arrived at ${destination}`);
    }

    announceStart(destination) {
        this.speak(`Navigation started to ${destination}`);
    }

    toggle(enabled) {
        this.enabled = enabled;
        if (!enabled) {
            this.synth.cancel();
        }
    }

    isSupported() {
        return 'speechSynthesis' in window;
    }
}
