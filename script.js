const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let balls = [];
let gravityX = 0;
let gravityY = 0.5;

let selectedColor = '#ff0000';

const colorPicker = document.getElementById('colorPicker');
colorPicker.addEventListener('input', (e) => {
    selectedColor = e.target.value;
});

const SUB_STEPS = 4; // Sub-stepping for higher stability
const G_FORCE = 0.5; // Magnitude of gravity

function requestOrientationPermission() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
                if (permissionState === 'granted') {
                    window.addEventListener('deviceorientation', handleOrientation);
                }
            })
            .catch(console.error);
    } else {
        window.addEventListener('deviceorientation', handleOrientation);
    }
}

function handleOrientation(event) {
    // Correctly map device orientation to screen gravity
    // Gamma is L/R tilt, Beta is F/B tilt
    // Screen orientation matters (portrait vs landscape)
    const orientation = window.orientation || 0;
    const beta = event.beta || 0; // -180 to 180
    const gamma = event.gamma || 0; // -90 to 90

    let gx = 0;
    let gy = 0;

    switch (orientation) {
        case 0: // Portrait
            gx = gamma;
            gy = beta;
            break;
        case 90: // Landscape (left)
            gx = -beta;
            gy = gamma;
            break;
        case -90: // Landscape (right)
            gx = beta;
            gy = -gamma;
            break;
        case 180: // Portrait (upside down)
            gx = -gamma;
            gy = -beta;
            break;
    }

    // Normalize and scale
    // Clamping to ensure gravity doesn't spin out of control
    
    // 1. Deadzone logic: check if the phone is nearly flat
    // Beta is tilt (F/B), Gamma is tilt (L/R)
    // Flat orientation is typically beta ~ 0, gamma ~ 0
    const DEADZONE = 10;
    const isFlat = Math.abs(beta) < DEADZONE && Math.abs(gamma) < DEADZONE;

    if (isFlat) {
        // 2. Default to pulling towards screen bottom (positive Y)
        gx = 0;
        gy = 10; // Strong pull downwards when flat
    }

    const norm = Math.sqrt(gx * gx + gy * gy) || 1;
    gravityX = (gx / norm) * G_FORCE;
    gravityY = (gy / norm) * G_FORCE;
}

// Trigger permission request on first click or touch
window.addEventListener('click', () => {
    requestOrientationPermission();
}, { once: true });

class Ball {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 20;
        this.vy = 0;
        this.vx = (Math.random() - 0.5) * 5;
        this.friction = 0.95;
        this.bounce = 0.7;
        this.color = selectedColor;
    }

    updatePhysics() {
        this.vx += gravityX / SUB_STEPS;
        this.vy += gravityY / SUB_STEPS;
        this.x += this.vx / SUB_STEPS;
        this.y += this.vy / SUB_STEPS;

        // Bounce off bottom/top
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
            this.vy *= -this.bounce;
        } else if (this.y - this.radius < 0) {
            this.y = this.radius;
            this.vy *= -this.bounce;
        }

        // Bounce off walls
        if (this.x - this.radius < 0) {
            this.x = this.radius;
            this.vx *= -this.bounce;
        } else if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
            this.vx *= -this.bounce;
        }
    }

    resolveCollisions(balls) {
        for (let i = 0; i < balls.length; i++) {
            let other = balls[i];
            if (other === this) continue;

            const dx = other.x - this.x;
            const dy = other.y - this.y;
            const distSq = dx * dx + dy * dy;
            const minDist = this.radius + other.radius;

            if (distSq < minDist * minDist && distSq > 0) {
                const dist = Math.sqrt(distSq);
                const overlap = (minDist - dist) / 2;
                const nx = dx / dist;
                const ny = dy / dist;

                // Push apart
                this.x -= nx * overlap;
                this.y -= ny * overlap;
                other.x += nx * overlap;
                other.y += ny * overlap;

                // Resolve velocity
                const dvx = this.vx - other.vx;
                const dvy = this.vy - other.vy;
                const velAlongNormal = dvx * nx + dvy * ny;

                if (velAlongNormal > 0) {
                    const j = -(1 + 0.8) * velAlongNormal / 2;
                    this.vx += j * nx;
                    this.vy += j * ny;
                    other.vx -= j * nx;
                    other.vy -= j * ny;
                }
            }
        }
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let s = 0; s < SUB_STEPS; s++) {
        balls.forEach(ball => ball.updatePhysics());
        balls.forEach(ball => ball.resolveCollisions(balls));
    }

    balls.forEach(ball => ball.draw());
    requestAnimationFrame(animate);
}

window.addEventListener('click', (e) => {
    balls.push(new Ball(e.clientX, e.clientY));
});

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

animate();
