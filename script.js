// 🎮 Cyber Runner Game — by ChatGPT (Neon Edition)

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 400;

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const scoreDisplay = document.getElementById("score");
const bestDisplay = document.getElementById("best");

let player, obstacles, particles, running, paused, score, bestScore;
let neonColors = ["#0ff", "#f0f", "#ff0", "#0f0", "#f80"];
let bgShift = 0;

// 🎵 أصوات بسيطة
const jumpSound = new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg");
const hitSound = new Audio("https://actions.google.com/sounds/v1/impacts/crash.ogg");

//---------------- Player ----------------//
class Player {
  constructor() {
    this.x = 100;
    this.y = canvas.height - 80;
    this.w = 40;
    this.h = 60;
    this.color = "#0ff";
    this.velY = 0;
    this.jumpForce = 15;
    this.gravity = 0.8;
    this.grounded = true;
  }

  draw() {
    ctx.save();
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 15;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.restore();
  }

  move() {
    this.velY += this.gravity;
    this.y += this.velY;

    if (this.y + this.h >= canvas.height - 20) {
      this.y = canvas.height - 20 - this.h;
      this.velY = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }
  }

  jump() {
    if (this.grounded) {
      this.velY = -this.jumpForce;
      this.grounded = false;
      jumpSound.play();
      createParticles(this.x + this.w / 2, this.y + this.h);
    }
  }
}

//---------------- Obstacle ----------------//
class Obstacle {
  constructor() {
    this.w = Math.random() * 30 + 20;
    this.h = Math.random() * 40 + 40;
    this.x = canvas.width;
    this.y = canvas.height - this.h - 20;
    this.color = neonColors[Math.floor(Math.random() * neonColors.length)];
    this.speed = 6 + score / 200;
  }

  draw() {
    ctx.save();
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 15;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.restore();
  }

  update() {
    this.x -= this.speed;
  }
}

//---------------- Particles ----------------//
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 6;
    this.color = color;
    this.alpha = 1;
    this.velX = (Math.random() - 0.5) * 4;
    this.velY = -Math.random() * 3;
  }

  update() {
    this.x += this.velX;
    this.y += this.velY;
    this.alpha -= 0.03;
  }

  draw() {
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

//---------------- Utils ----------------//
function createParticles(x, y) {
  for (let i = 0; i < 10; i++) {
    particles.push(new Particle(x, y, "#0ff"));
  }
}

function resetGame() {
  player = new Player();
  obstacles = [];
  particles = [];
  running = false;
  paused = false;
  score = 0;
  bestScore = localStorage.getItem("cyberBest") || 0;
  scoreDisplay.textContent = score;
  bestDisplay.textContent = bestScore;
}

function startGame() {
  if (!running) {
    running = true;
    animate();
  }
}

function pauseGame() {
  paused = !paused;
  if (paused) return;
  animate();
}

//---------------- Main Loop ----------------//
function animate() {
  if (!running || paused) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // خلفية متحركة
  bgShift += 0.5;
  let grd = ctx.createLinearGradient(bgShift, 0, canvas.width + bgShift, canvas.height);
  grd.addColorStop(0, "#001");
  grd.addColorStop(1, "#020f1f");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  player.move();
  player.draw();

  // تحديث العوائق
  if (Math.random() < 0.02) obstacles.push(new Obstacle());
  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].update();
    obstacles[i].draw();

    if (obstacles[i].x + obstacles[i].w < 0) obstacles.splice(i, 1);

    // تصادم
    if (
      player.x < obstacles[i].x + obstacles[i].w &&
      player.x + player.w > obstacles[i].x &&
      player.y < obstacles[i].y + obstacles[i].h &&
      player.y + player.h > obstacles[i].y
    ) {
      hitSound.play();
      running = false;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("cyberBest", bestScore);
      }
      alert("💥 Game Over!\nScore: " + score);
    }
  }

  // الجزيئات
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    if (particles[i].alpha <= 0) particles.splice(i, 1);
  }

  // النقاط
  score++;
  scoreDisplay.textContent = score;
  bestDisplay.textContent = bestScore;

  requestAnimationFrame(animate);
}

//---------------- Events ----------------//
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") player.jump();
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
resetBtn.addEventListener("click", resetGame);

resetGame();
