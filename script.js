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

    update() {
        this.vy += this.gravity;
        this.y += this.vy;
        this.x += this.vx;

        // Bounce off bottom
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
            this.vy *= -this.bounce;
            this.vx *= this.friction;
        }

        // Bounce off walls
        if (this.x - this.radius < 0 || this.x + this.radius > canvas.width) {
            this.vx *= -1;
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
        ball.update();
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
