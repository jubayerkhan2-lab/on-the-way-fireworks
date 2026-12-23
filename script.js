const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let balls = [];

class Ball {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 20;
        this.vy = 0;
        this.vx = (Math.random() - 0.5) * 5;
        this.gravity = 0.5;
        this.friction = 0.9; // Horizontal friction
        this.bounce = 0.7; // Bounce coefficient
        this.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
    }

    update(otherBalls) {
        this.vy += this.gravity;
        this.y += this.vy;
        this.x += this.vx;

        // Collision detection with other balls
        otherBalls.forEach(ball => {
            if (ball !== this) {
                const dx = ball.x - this.x;
                const dy = ball.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.radius + ball.radius) {
                    // Position Correction: push balls apart to avoid overlap
                    const overlap = (this.radius + ball.radius - distance) / 2;
                    const nx = dx / distance;
                    const ny = dy / distance;
                    
                    this.x -= nx * overlap;
                    this.y -= ny * overlap;
                    ball.x += nx * overlap;
                    ball.y += ny * overlap;

                    // Simple elastic collision response
                    // Relative velocity
                    const dvx = this.vx - ball.vx;
                    const dvy = this.vy - ball.vy;

                    // Normal velocity
                    const velAlongNormal = dvx * nx + dvy * ny;

                    if (velAlongNormal > 0) {
                        const j = -(1 + 0.8) * velAlongNormal / 2; // 0.8 is restitution
                        this.vx += j * nx;
                        this.vy += j * ny;
                        ball.vx -= j * nx;
                        ball.vy -= j * ny;
                    }
                }
            }
        });

        // Bounce off bottom
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
            this.vy *= -this.bounce;
            this.vx *= this.friction;
        }

        // Bounce off walls
        if (this.x - this.radius < 0) {
            this.x = this.radius;
            this.vx *= -1;
        } else if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
            this.vx *= -1;
        }
        
        // Bounce off top
        if (this.y - this.radius < 0) {
            this.y = this.radius;
            this.vy *= -this.bounce;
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
    
    balls.forEach(ball => {
        ball.update(balls);
        ball.draw();
    });
    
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
