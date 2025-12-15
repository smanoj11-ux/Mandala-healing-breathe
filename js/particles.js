export class ParticleSystem {
    constructor(canvas) {
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.particles = [];
        this.maxParticles = 100;
        
        // Colors will be synced with theme
        this.colors = ['#ffffff']; 
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    setTheme(colors) {
        this.colors = colors;
    }

    /**
     * @param {number} breathFactor - 0 to 1
     * @param {string} phase - 'Inhale', 'Hold', 'Exhale'
     */
    update(breathFactor, phase) {
        // Spawn particles
        // More spawning during 'Exhale' (release) or 'Inhale' (energy)?
        // Let's spawn sparkles during Inhale (gathering energy) locally, 
        // and drift them out during exhale.
        
        if (this.particles.length < this.maxParticles) {
            if (Math.random() > 0.8) {
                this.spawn(breathFactor);
            }
        }

        // Update existing
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            // Movement
            // If Inhaling, particles drift slowly inward?
            // If Exhaling, particles drift outward.
            
            let speed = p.baseSpeed;
            if (phase === 'Exhale') speed *= 1.5;
            if (phase === 'Inhale') speed *= -0.5; // Slight pull back
            
            p.radius += speed;
            p.angle += p.rotationSpeed;
            p.life -= 0.005;
            p.opacity = Math.min(1, p.life);

            if (p.life <= 0 || p.radius > this.width) {
                this.particles.splice(i, 1);
            }
        }
    }

    spawn(breathFactor) {
        const angle = Math.random() * Math.PI * 2;
        // Start near the center core
        const startRadius = 50 + (breathFactor * 30); 
        
        this.particles.push({
            angle: angle,
            radius: startRadius,
            baseSpeed: 0.5 + Math.random(),
            rotationSpeed: (Math.random() - 0.5) * 0.02,
            size: Math.random() * 3 + 1,
            life: 1.0,
            opacity: 1,
            color: this.colors[Math.floor(Math.random() * this.colors.length)]
        });
    }

    draw() {
        const ctx = this.ctx;
        const cx = this.width / 2;
        const cy = this.height / 2;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter'; // Additive blending for glow

        for (const p of this.particles) {
            const x = cx + Math.cos(p.angle) * p.radius;
            const y = cy + Math.sin(p.angle) * p.radius;

            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.opacity * 0.6;
            ctx.fill();
            
            // Sparkle Glint
            if (Math.random() > 0.95) {
                ctx.globalAlpha = 0.8;
                ctx.fillRect(x - p.size*2, y, p.size*4, 1);
                ctx.fillRect(x, y - p.size*2, 1, p.size*4);
            }
        }
        
        ctx.restore();
    }
}
