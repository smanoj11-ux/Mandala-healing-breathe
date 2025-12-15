import { Mandala } from './mandala.js';
import { AudioController } from './audio.js';
import { MusicPlayer } from './music.js';
import { ParticleSystem } from './particles.js';

// Configuration
const THEMES = {
    calm: {
        colors: ['#58a6ff', '#7ee787', '#1f6feb'],
        bg: 'radial-gradient(circle at center, #1b2836 0%, #0d1117 100%)',
        accent: '#58a6ff'
    },
    focus: {
        colors: ['#d2a8ff', '#bc8cff', '#ffa657'],
        bg: 'radial-gradient(circle at center, #2e2040 0%, #0d1117 100%)',
        accent: '#d2a8ff'
    },
    sleep: {
        colors: ['#238636', '#1f6feb', '#0d1117'], // Darker tones
        bg: 'radial-gradient(circle at center, #0e1823 0%, #010409 100%)',
        accent: '#238636'
    },
    energy: {
        colors: ['#ff7b72', '#ffa657', '#d2a8ff'],
        bg: 'radial-gradient(circle at center, #381b1b 0%, #0d1117 100%)',
        accent: '#ff7b72'
    }
};

class App {
    constructor() {
        this.canvas = document.getElementById('mandala-canvas');
        this.mandala = new Mandala(this.canvas);
        this.particles = new ParticleSystem(this.canvas); // Init Particles
        this.audioController = new AudioController();
        this.musicPlayer = new MusicPlayer();

        // UI Elements
        this.moodBtns = document.querySelectorAll('.mood-btn');
        this.breathToggle = document.getElementById('breath-toggle');
        this.audioToggle = document.getElementById('audio-toggle');
        this.musicToggle = document.getElementById('music-toggle');
        this.speedSlider = document.getElementById('speed-slider');
        this.breathIndicator = document.getElementById('breath-indicator');
        this.appContainer = document.getElementById('app');
        this.landingOverlay = document.getElementById('landing-overlay');
        this.startBtn = document.getElementById('start-btn');

        // State
        this.isBreathingEnabled = true;
        this.isAudioEnabled = false;
        this.currentMood = 'calm';
        this.breathSpeedMultiplier = 3; // From slider, affects cycle duration

        // Initialize Music with default mood
        this.musicPlayer.setMood('calm');
        this.particles.setTheme(THEMES['calm'].colors); // Init theme for particles

        this.startTime = Date.now();

        // Breath Cycle State (4-7-8 ratio normalized)
        // Let's use a simpler smoother cycle by default: equal In/Out for "Coherence"
        // But user asked for 4-7-8.
        // 4s In, 7s Hold, 8s Out = 19s total.
        this.breathCycleDuration = 19000;

        this.init();
    }

    init() {
        // Landing Page Interaction
        if (this.startBtn) {
            this.startBtn.addEventListener('click', () => {
                // Initialize Audio Contexts on user gesture
                this.musicPlayer.init();

                // Hide Overlay
                this.landingOverlay.classList.add('hidden');

                // Auto-start music
                this.musicPlayer.toggle(true);

                // Sync UI Toggle
                if (this.musicToggle) this.musicToggle.checked = true;
            });
        }

        // Resize handling
        window.addEventListener('resize', () => this.resize());
        this.resize();

        // Event Listeners
        this.moodBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.setMood(e.currentTarget.dataset.mood));
        });

        this.breathToggle.addEventListener('change', (e) => {
            this.isBreathingEnabled = e.target.checked;
        });

        if (this.musicToggle) {
            this.musicToggle.addEventListener('change', (e) => {
                this.musicPlayer.toggle(e.target.checked);
            });
        }

        this.audioToggle.addEventListener('change', async (e) => {
            if (e.target.checked) {
                try {
                    await this.audioController.init();
                    this.isAudioEnabled = true;
                } catch (err) {
                    e.target.checked = false;
                    alert("Could not access microphone. Please allow permissions.");
                }
            } else {
                this.isAudioEnabled = false;
            }
        });

        this.speedSlider.addEventListener('input', (e) => {
            // Speed 1 (Slow) -> 5 (Fast)
            // Reverse mapping: Higher value = Lower duration
            // Base 19s at value 1? Or center it?
            // Let's just scale time.
            let val = parseFloat(e.target.value);
            this.breathSpeedMultiplier = val;
        });

        this.canvas.addEventListener('click', () => this.toggleUI());

        // Start Loop
        this.animate();
    }

    resize() {
        // Fix for mobile 100vh issue
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.mandala.resize(this.canvas.width, this.canvas.height);
        this.particles.resize(this.canvas.width, this.canvas.height);
    }

    toggleUI() {
        const controls = document.querySelector('.controls-container');
        if (controls) {
            controls.classList.toggle('hidden');
        }
    }

    setMood(mood) {
        this.currentMood = mood;
        const theme = THEMES[mood];

        // Update Mandala
        this.mandala.setTheme(theme.colors);
        this.particles.setTheme(theme.colors);
        this.musicPlayer.setMood(mood);

        // Update UI
        document.body.style.background = theme.bg;
        document.documentElement.style.setProperty('--primary-color', theme.accent);
        document.documentElement.style.setProperty('--accent-color', theme.accent);

        this.moodBtns.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.mood-btn[data-mood="${mood}"]`).classList.add('active');
    }

    getBreathState(elapsed) {
        // Adjust elapsed time by speed modifier
        // speed 3 = 1x (normal 19s cycle?)
        // speed 5 = 2x faster
        // speed 1 = 0.5x slower

        // Actually, let's map Speed 1-5 to a cycle duration of 30s downto 4s
        // 4-7-8 is fixed ratio, we just scale the total T

        // Standard 4-7-8 is ~19s.
        // Slider 3 = 10s cycle (easier for beginners).
        // Slider 1 = 19s.
        // Slider 5 = 4s.

        // Map slider (1 to 5) -> duration (20s to 4s)
        const duration = 24000 - (this.breathSpeedMultiplier * 4000);

        const t = (elapsed % duration) / duration; // 0.0 to 1.0

        // 4-7-8 Ratio:
        // In: 4/19 = 0.21
        // Hold: 7/19 = 0.37 -> End at 0.58
        // Out: 8/19 = 0.42 -> End at 1.00

        let phase = '';
        let factor = 0; // 0 to 1 (expansion)

        const P_IN = 0.22;
        const P_HOLD = 0.60; // 0.22 + 0.38

        if (t < P_IN) {
            phase = 'Inhale';
            // Smooth easing 0 -> 1
            factor = this.easeInOutSine(t / P_IN);
        } else if (t < P_HOLD) {
            phase = 'Hold';
            factor = 1;
        } else {
            phase = 'Exhale';
            // Smooth easing 1 -> 0
            const relT = (t - P_HOLD) / (1 - P_HOLD);
            factor = 1 - this.easeInOutSine(relT);
        }

        return { phase, factor };
    }

    easeInOutSine(x) {
        return -(Math.cos(Math.PI * x) - 1) / 2;
    }

    animate() {
        const now = Date.now();
        const elapsed = now - this.startTime;

        let breathFactor = 0.5; // Default middle
        let currentPhase = 'Hold'; // Default
        let audioLevel = 0;

        if (this.isBreathingEnabled) {
            const state = this.getBreathState(elapsed);
            breathFactor = state.factor;
            currentPhase = state.phase;

            // Update UI text
            const dot = this.breathIndicator.querySelector('.dot');
            const label = this.breathIndicator.querySelector('.label');

            label.textContent = state.phase;

            // Visual feedback on the distinct breathing dot
            if (state.phase === 'Inhale') {
                dot.style.transform = `scale(${1 + breathFactor})`;
                dot.style.opacity = 1;
            } else if (state.phase === 'Hold') {
                dot.style.transform = `scale(2)`; // Max size
                dot.style.opacity = 0.8;
            } else {
                dot.style.transform = `scale(${1 + breathFactor})`; // Shrinking
                dot.style.opacity = 0.5 + (breathFactor * 0.5);
            }
        }

        if (this.isAudioEnabled) {
            audioLevel = this.audioController.getVolume();
        }

        // Add Audio Level to Breath for "Energy"
        // If music loud, pulse more
        // Use a slight base wobble

        // Draw Mandala
        // time passed in seconds
        this.mandala.draw(elapsed / 1000, breathFactor, audioLevel);

        // Draw Particles on top
        this.particles.update(breathFactor, currentPhase);
        this.particles.draw();

        requestAnimationFrame(() => this.animate());
    }
}

// Start App
window.addEventListener('DOMContentLoaded', () => {
    new App();
});
