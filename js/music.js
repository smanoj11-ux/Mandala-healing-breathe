export class MusicPlayer {
    constructor() {
        this.ctx = null;
        this.isPlaying = false;
        this.nodes = [];
        this.currentMood = 'calm';

        // Define frequency palettes for generative drones
        this.moods = {
            calm: { base: 110, harmonics: [1.5, 2.0, 3.5], type: 'sine', lfo: 0.1 },   // A2
            focus: { base: 146.83, harmonics: [1.5, 3.0, 4.0], type: 'triangle', lfo: 0.2 }, // D3
            sleep: { base: 65.41, harmonics: [2.0, 3.0, 4.0], type: 'sine', lfo: 0.05 },  // C2 (Left low)
            energy: { base: 196, harmonics: [1.25, 1.5, 2.0], type: 'triangle', lfo: 2.0 }  // G3
        };
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    setMood(mood) {
        this.currentMood = mood;
        if (this.isPlaying) {
            this.stop();
            setTimeout(() => this.play(), 50); // Small gap effectively crossfades
        }
    }

    toggle(shouldPlay) {
        if (shouldPlay) {
            this.init();
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            this.play();
        } else {
            this.stop();
        }
    }

    play() {
        if (this.nodes.length > 0) this.stop();
        this.isPlaying = true;

        const config = this.moods[this.currentMood];
        const now = this.ctx.currentTime;

        // Master Gain (Volume)
        const masterGain = this.ctx.createGain();
        masterGain.connect(this.ctx.destination);
        masterGain.gain.setValueAtTime(0, now);
        masterGain.gain.linearRampToValueAtTime(0.3, now + 2); // Fade in

        this.nodes.push(masterGain);

        // Create Drone Oscillators
        // Root Note
        this.createOscillator(config.base, config.type, masterGain, 0.6);

        // Harmonics (the "Chord")
        config.harmonics.forEach((h, index) => {
            // Slightly detune each harmonic for "organic" feel
            const detune = (Math.random() - 0.5) * 4;
            // Lower volume for higher harmonics
            const vol = 0.4 / (index + 1);

            this.createOscillator(config.base * h + detune, config.type, masterGain, vol);
        });

        // Add minimal LFO for "Movement" (Optional)
        // ...
    }

    createOscillator(freq, type, destination, maxVol) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.frequency.value = freq;
        osc.type = type;

        gain.gain.value = maxVol;

        osc.connect(gain);
        gain.connect(destination);

        osc.start();
        this.nodes.push(osc);
        this.nodes.push(gain);
    }

    stop() {
        this.isPlaying = false;

        // Soft Fade Out before stopping
        if (this.nodes.length > 0) {
            // Find master gain (first node usually)
            // But implementing proper cleanup is easier by just hard stopping for this MVP
            // to avoid memory leaks.
            this.nodes.forEach(node => {
                try {
                    if (node.stop) node.stop();
                    node.disconnect();
                } catch (e) { }
            });
            this.nodes = [];
        }
    }
}
