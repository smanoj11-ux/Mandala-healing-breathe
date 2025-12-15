export class AudioController {
    constructor() {
        this.ctx = null;
        this.analyser = null;
        this.source = null;
        this.dataArray = null;
        this.isInitialized = false;
    }

    async init() {
        if (this.isInitialized) return;

        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            this.source = this.ctx.createMediaStreamSource(stream);
            this.analyser = this.ctx.createAnalyser();
            this.analyser.fftSize = 256; // Small size for performance
            this.analyser.smoothingTimeConstant = 0.8;

            this.source.connect(this.analyser);

            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.isInitialized = true;
            console.log("Audio initialized");
        } catch (err) {
            console.error("Audio initialization failed", err);
            throw err;
        }
    }

    getVolume() {
        if (!this.isInitialized) return 0;

        this.analyser.getByteFrequencyData(this.dataArray);

        // Calculate average volume (RMS-ish)
        let sum = 0;
        for (let i = 0; i < this.dataArray.length; i++) {
            sum += this.dataArray[i];
        }
        const average = sum / this.dataArray.length;

        // Normalize 0-255 to 0.0-1.0
        // Apply a threshold/sensitivity curve if needed
        return Math.min(1, (average / 128) * 1.5); // Boost slightly
    }
}
