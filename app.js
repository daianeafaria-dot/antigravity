// Particle System Setup
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const mouse = {
    x: null,
    y: null,
    radius: 120
};

// Handle Resize
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Track Mouse Movement
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
});

// Particle Class
class Particle {
    constructor(x, y, isSpecial = false) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || Math.random() * canvas.height;
        this.size = Math.random() * 2.5 + 0.5;
        this.baseX = this.x;
        this.baseY = this.y;
        
        // Velocity (default drifting upwards)
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = -(Math.random() * 0.5 + 0.1);
        
        // Colors
        if (isSpecial) {
            const colors = ['#8b5cf6', '#06b6d4', '#ec4899', '#3b82f6'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.size = Math.random() * 4 + 2;
            this.vx = (Math.random() - 0.5) * 4;
            this.vy = (Math.random() - 0.5) * 4;
        } else {
            this.color = `rgba(255, 255, 255, ${Math.random() * 0.4 + 0.1})`;
        }
        
        this.isSpecial = isSpecial;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = this.isSpecial ? 8 : 0;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
    }

    update(zeroGravity) {
        // Physics logic based on gravity mode
        if (zeroGravity) {
            // Drift freely in all directions
            this.x += this.vx * 1.5;
            this.y += this.vy * 1.5;
        } else {
            // Float upwards
            this.x += this.vx;
            this.y += this.vy;
        }

        // Mouse Repulsion logic
        if (mouse.x !== null && mouse.y !== null) {
            let dx = this.x - mouse.x;
            let dy = this.y - mouse.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouse.radius) {
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                
                // Repel speed proportional to closeness
                let force = (mouse.radius - distance) / mouse.radius;
                let directionX = forceDirectionX * force * (this.isSpecial ? 6 : 2.5);
                let directionY = forceDirectionY * force * (this.isSpecial ? 6 : 2.5);
                
                this.x += directionX;
                this.y += directionY;
            }
        }

        // Boundaries check and wrap-around
        if (this.y < 0) {
            this.y = canvas.height;
            this.x = Math.random() * canvas.width;
        }
        if (this.y > canvas.height) {
            this.y = 0;
        }
        if (this.x < 0) {
            this.x = canvas.width;
        }
        if (this.x > canvas.width) {
            this.x = 0;
        }

        // Friction for special particles so they slow down into standard drift
        if (this.isSpecial) {
            this.vx *= 0.98;
            this.vy *= 0.98;
            this.size -= 0.02; // slowly dissolve
        }
    }
}

// Populate initial stars
const particleCount = 120;
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

// Animation loop
let zeroGravity = false;
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw particles, filtering out decayed special particles
    particles = particles.filter(p => !p.isSpecial || p.size > 0.5);
    
    // Top up standard particles if any wrap/remove logic warrants it
    const standardCount = particles.filter(p => !p.isSpecial).length;
    if (standardCount < particleCount) {
        particles.push(new Particle());
    }

    particles.forEach(p => {
        p.update(zeroGravity);
        p.draw();
    });
    
    requestAnimationFrame(animate);
}
animate();

// Gravity Toggle Logic
const gravityBtn = document.getElementById('gravity-toggle');
gravityBtn.addEventListener('click', () => {
    zeroGravity = !zeroGravity;
    document.body.classList.toggle('zero-gravity', zeroGravity);
    
    if (zeroGravity) {
        gravityBtn.textContent = 'ATIVAR GRAVIDADE';
        gravityBtn.style.background = 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)';
        gravityBtn.style.boxShadow = '0 4px 15px rgba(6, 182, 212, 0.6)';
    } else {
        gravityBtn.textContent = 'DESATIVAR GRAVIDADE';
        gravityBtn.style.background = '';
        gravityBtn.style.boxShadow = '';
    }
});

// Sparkle / Generate Matter Button Logic
const sparkleBtn = document.getElementById('sparkle-btn');
sparkleBtn.addEventListener('click', (e) => {
    // Generate special particles at button click position, or center screen if keyboard triggered
    const spawnX = e.clientX || canvas.width / 2;
    const spawnY = e.clientY || canvas.height / 2;

    for (let i = 0; i < 25; i++) {
        particles.push(new Particle(spawnX, spawnY, true));
    }
});
