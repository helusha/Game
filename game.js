const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Paddle settings
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 80;
const PADDLE_SPEED = 6;

// Ball settings
const BALL_SIZE = 14;
const BALL_SPEED = 5;

// Score
let scoreLeft = 0;
let scoreRight = 0;

// Paddle objects
const leftPaddle = {
  x: 10,
  y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT
};

const rightPaddle = {
  x: WIDTH - PADDLE_WIDTH - 10,
  y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT
};

// Ball object
const ball = {
  x: WIDTH / 2 - BALL_SIZE / 2,
  y: HEIGHT / 2 - BALL_SIZE / 2,
  size: BALL_SIZE,
  dx: BALL_SPEED * (Math.random() > 0.5 ? 1 : -1),
  dy: BALL_SPEED * (Math.random() * 2 - 1)
};

let running = false;
let animationFrameId = null;

// Helper to reset ball
function resetBall(direction) {
  ball.x = WIDTH / 2 - BALL_SIZE / 2;
  ball.y = HEIGHT / 2 - BALL_SIZE / 2;
  ball.dx = BALL_SPEED * direction;
  ball.dy = BALL_SPEED * (Math.random() * 2 - 1);
}

// Helper to reset paddles and score
function resetGame() {
  scoreLeft = 0;
  scoreRight = 0;
  document.getElementById('score-left').textContent = scoreLeft;
  document.getElementById('score-right').textContent = scoreRight;
  leftPaddle.y = HEIGHT / 2 - PADDLE_HEIGHT / 2;
  rightPaddle.y = HEIGHT / 2 - PADDLE_HEIGHT / 2;
  resetBall(Math.random() > 0.5 ? 1 : -1);
}

// Mouse control for left paddle
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = e.clientY - rect.top;
  leftPaddle.y = mouseY - leftPaddle.height / 2;

  // Clamp within canvas
  if (leftPaddle.y < 0) leftPaddle.y = 0;
  if (leftPaddle.y + leftPaddle.height > HEIGHT)
    leftPaddle.y = HEIGHT - leftPaddle.height;
});

// Main game loop
function update() {
  // Move ball
  ball.x += ball.dx;
  ball.y += ball.dy;

  // Wall collision (top/bottom)
  if (ball.y <= 0 || ball.y + ball.size >= HEIGHT) {
    ball.dy = -ball.dy;
    ball.y = Math.max(0, Math.min(ball.y, HEIGHT - ball.size));
  }

  // Paddle collision (left)
  if (
    ball.x <= leftPaddle.x + leftPaddle.width &&
    ball.y + ball.size > leftPaddle.y &&
    ball.y < leftPaddle.y + leftPaddle.height
  ) {
    ball.dx = Math.abs(ball.dx);
    // Add some "spin" based on where it hit
    let hitPos = (ball.y + ball.size / 2) - (leftPaddle.y + leftPaddle.height / 2);
    ball.dy = hitPos * 0.2;
    ball.x = leftPaddle.x + leftPaddle.width;
  }

  // Paddle collision (right)
  if (
    ball.x + ball.size >= rightPaddle.x &&
    ball.y + ball.size > rightPaddle.y &&
    ball.y < rightPaddle.y + rightPaddle.height
  ) {
    ball.dx = -Math.abs(ball.dx);
    let hitPos = (ball.y + ball.size / 2) - (rightPaddle.y + rightPaddle.height / 2);
    ball.dy = hitPos * 0.2;
    ball.x = rightPaddle.x - ball.size;
  }

  // Score update
  if (ball.x < 0) {
    scoreRight++;
    document.getElementById('score-right').textContent = scoreRight;
    resetBall(1);
  }
  if (ball.x + ball.size > WIDTH) {
    scoreLeft++;
    document.getElementById('score-left').textContent = scoreLeft;
    resetBall(-1);
  }

  // AI for right paddle (simply follows the ball)
  if (rightPaddle.y + rightPaddle.height / 2 < ball.y + ball.size / 2 - 6) {
    rightPaddle.y += PADDLE_SPEED;
  } else if (rightPaddle.y + rightPaddle.height / 2 > ball.y + ball.size / 2 + 6) {
    rightPaddle.y -= PADDLE_SPEED;
  }
  // Clamp right paddle
  if (rightPaddle.y < 0) rightPaddle.y = 0;
  if (rightPaddle.y + rightPaddle.height > HEIGHT)
    rightPaddle.y = HEIGHT - rightPaddle.height;
}

// Render everything
function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Draw center line
  ctx.strokeStyle = "#fff";
  ctx.setLineDash([10, 16]);
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, 0);
  ctx.lineTo(WIDTH / 2, HEIGHT);
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw paddles
  ctx.fillStyle = "#fff";
  ctx.fillRect(leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height);
  ctx.fillRect(rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height);

  // Draw ball
  ctx.fillStyle = "#0f0";
  ctx.fillRect(ball.x, ball.y, ball.size, ball.size);
}

// Main loop
function loop() {
  if (running) {
    update();
    draw();
    animationFrameId = requestAnimationFrame(loop);
  }
}

// Button event listeners
document.getElementById('start-btn').addEventListener('click', () => {
  if (!running) {
    running = true;
    loop();
  }
});
document.getElementById('pause-btn').addEventListener('click', () => {
  running = false;
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
});
document.getElementById('reset-btn').addEventListener('click', () => {
  running = false;
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  resetGame();
  draw();
});

// Initial render
draw();
