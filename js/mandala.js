export class Mandala {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;

        this.rotation = 0;
        
        // Configuration
        this.layers = 8;
        this.segments = 12; // Symmetry
        
        // Theme Colors (Defaults, will update)
        this.colors = ['#58a6ff', '#1f6feb', '#0d1117']; 
        
        // State
        this.baseRadius = 0;
        this.maxRadius = 0;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.centerX = width / 2;
        this.centerY = height / 2;
        this.maxRadius = Math.min(width, height) * 0.45;
    }

    setTheme(colors) {
        this.colors = colors;
    }

    /**
     * @param {number} time - Global time in seconds
     * @param {number} breathFactor - 0.0 to 1.0 (Expansion factor based on breath cycle)
     * @param {number} audioLevel - 0.0 to 1.0 (Volume/Energy level)
     */
    draw(time, breathFactor, audioLevel) {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);
        
        // Global Composition for Glow
        ctx.globalCompositeOperation = 'source-over'; // Normal blending first
        
        // Center "Core" - breathing guide
        const coreRadius = 20 + (breathFactor * 30) + (audioLevel * 50);
        
        ctx.fillStyle = this.colors[0]; // Primary
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, coreRadius, 0, Math.PI * 2);
        ctx.fill();

        // Glow effect
        ctx.globalCompositeOperation = 'lighter';
        
        // Draw Layers
        for (let i = 0; i < this.layers; i++) {
            const layerProgress = i / this.layers;
            const radius = coreRadius + (this.maxRadius * layerProgress * breathFactor * 1.2);
            const rotationOffset = (i % 2 === 0 ? 1 : -1) * time * 0.1;
            
            // Audio reactivity affects individual layer thickness or radius slightly
            const audioAudit = audioLevel * (i * 10);
            
            this.drawLayer(
                radius + audioAudit, 
                this.segments + (i * 2), // More segments on outer layers
                rotationOffset, 
                this.colors[i % this.colors.length],
                1 - layerProgress // Opacity fades out
            );
        }
    }

    drawLayer(radius, segments, rotation, color, opacity) {
        const ctx = this.ctx;
        const angleStep = (Math.PI * 2) / segments;

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = opacity * 0.8;

        ctx.beginPath();
        for (let i = 0; i < segments; i++) {
            const angle = (i * angleStep) + rotation;
            const x = this.centerX + Math.cos(angle) * radius;
            const y = this.centerY + Math.sin(angle) * radius;

            // Simple Petal shape: Curve to the next point?
            // Or Curve from center?
            // Let's do a connected ring with curves
            
            // Nice mandala shape: quadratic curves
            const nextAngle = ((i + 1) * angleStep) + rotation;
            
            // Control point for curve (petal tip)
            const cpAngle = angle + (angleStep / 2);
            // Petal tip sticks out further
            const tipRadius = radius * 1.2;
            const cpx = this.centerX + Math.cos(cpAngle) * tipRadius;
            const cpy = this.centerY + Math.sin(cpAngle) * tipRadius;
            
            // Inner point (base of petal, previous layer?)
            // Just drawing connected circles is simple, let's draw independent petals
            
            this.drawPetal(angle, radius, 40, color);
        }
        // ctx.stroke(); // If doing a path
    }

    drawPetal(angle, radius, size, color) {
        // Draw a single petal at position (radius, angle)
        const ctx = this.ctx;
        
        ctx.save();
        ctx.translate(this.centerX, this.centerY);
        ctx.rotate(angle);
        ctx.translate(radius, 0);

        ctx.beginPath();
        // A simple leaf shape
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(size / 2, -size / 3, size, -size / 3, size * 1.5, 0);
        ctx.bezierCurveTo(size, size / 3, size / 2, size / 3, 0, 0);
        
        // Fill or Stroke?
        // Stroke looks more like "Sacred Geometry"
        // Fill looks more painterly.
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.stroke();

        ctx.restore();
    }
}
