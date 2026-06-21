const MEME_IMAGES = [
  'meme/1.png', 'meme/2.png', 'meme/3.png', 'meme/4.png', 'meme/5.png',
  'meme/6.png', 'meme/7.png', 'meme/8.png', 'meme/9.png'
];

const CA = '6jbx2PGZfXNaXxXSLzsUse5xQet3E5qnJqpMRso6pump';
const MASCOT = 'logo.jpg';

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initCopyCa();
  initGallery();
  initLightbox();
  initGameTabs();
  initClicker();
  initJump();
  initCatch();
  initMemory();
});

function initNav() {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  toggle.addEventListener('click', () => nav.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

function initCopyCa() {
  const btn = document.getElementById('copyCa');
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(CA);
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
    } catch {
      btn.textContent = 'Failed';
      setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
    }
  });
}

function initGallery() {
  const grid = document.getElementById('galleryGrid');
  MEME_IMAGES.forEach((src, i) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.innerHTML = `<img src="${src}" alt="Jetchua meme ${i + 1}" loading="lazy">`;
    item.addEventListener('click', () => window.openLightbox(src));
    grid.appendChild(item);
  });
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const close = document.getElementById('lightboxClose');

  close.addEventListener('click', () => lightbox.hidden = true);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') lightbox.hidden = true;
  });

  window.openLightbox = (src) => {
    img.src = src;
    lightbox.hidden = false;
  };
}

function initGameTabs() {
  document.querySelectorAll('.game-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.game-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.game-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`game-${tab.dataset.game}`).classList.add('active');
    });
  });
}

/* ── Fluff Clicker ── */
function initClicker() {
  const target = document.getElementById('clickerTarget');
  const scoreEl = document.getElementById('clickerScore');
  const timeEl = document.getElementById('clickerTime');
  const startBtn = document.getElementById('clickerStart');
  const arena = document.getElementById('clickerArena');
  let score = 0;
  let timeLeft = 10;
  let timer = null;
  let playing = false;

  startBtn.addEventListener('click', () => {
    if (playing) return;
    playing = true;
    score = 0;
    timeLeft = 10;
    scoreEl.textContent = '0';
    timeEl.textContent = '10';
    target.classList.remove('hidden');
    startBtn.textContent = 'Go!';
    startBtn.disabled = true;

    timer = setInterval(() => {
      timeLeft--;
      timeEl.textContent = timeLeft;
      if (timeLeft <= 0) endGame();
    }, 1000);
  });

  target.addEventListener('click', (e) => {
    if (!playing) return;
    score++;
    scoreEl.textContent = score;
    spawnPop(e.clientX, e.clientY);
    moveTarget();
  });

  function moveTarget() {
    const rect = arena.getBoundingClientRect();
    const size = 140;
    const x = Math.random() * (rect.width - size);
    const y = Math.random() * (rect.height - size);
    target.style.position = 'absolute';
    target.style.left = `${x}px`;
    target.style.top = `${y}px`;
  }

  function spawnPop(x, y) {
    const pop = document.createElement('span');
    pop.className = 'clicker-pop';
    pop.textContent = '+1';
    const rect = arena.getBoundingClientRect();
    pop.style.left = `${x - rect.left}px`;
    pop.style.top = `${y - rect.top}px`;
    arena.appendChild(pop);
    setTimeout(() => pop.remove(), 600);
  }

  function endGame() {
    clearInterval(timer);
    playing = false;
    target.classList.add('hidden');
    startBtn.textContent = 'Play Again';
    startBtn.disabled = false;
    spawnPop(
      arena.getBoundingClientRect().left + arena.offsetWidth / 2,
      arena.getBoundingClientRect().top + arena.offsetHeight / 2
    );
    const final = document.createElement('p');
    final.className = 'clicker-pop';
    final.textContent = `Final: ${score}!`;
    final.style.left = '50%';
    final.style.top = '50%';
    final.style.transform = 'translate(-50%, -50%)';
    final.style.fontSize = '2rem';
    arena.appendChild(final);
    setTimeout(() => final.remove(), 2000);
  }
}

/* ── Jetchua Jump ── */
function initJump() {
  const canvas = document.getElementById('jumpCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('jumpScore');
  const bestEl = document.getElementById('jumpBest');
  const startBtn = document.getElementById('jumpStart');
  let best = parseInt(localStorage.getItem('jetchuaJumpBest') || '0', 10);
  bestEl.textContent = best;

  const mascotImg = new Image();
  mascotImg.src = MASCOT;

  let running = false;
  let frame = 0;
  let score = 0;
  let animId = null;

  const player = { x: 80, y: 0, w: 50, h: 50, vy: 0, grounded: true };
  const GRAVITY = 0.55;
  const JUMP = -10;
  const GROUND = canvas.height - 40;
  let obstacles = [];
  let speed = 5;

  function reset() {
    player.y = GROUND - player.h;
    player.vy = 0;
    player.grounded = true;
    obstacles = [];
    score = 0;
    frame = 0;
    speed = 5;
    scoreEl.textContent = '0';
  }

  function spawnObstacle() {
    obstacles.push({ x: canvas.width + 20, w: 24, h: 40 + Math.random() * 30 });
  }

  function draw() {
    ctx.fillStyle = '#143d22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1e5c33';
    ctx.fillRect(0, GROUND, canvas.width, canvas.height - GROUND);

    ctx.fillStyle = '#d4a017';
    ctx.fillRect(0, GROUND, canvas.width, 4);

    player.vy += GRAVITY;
    player.y += player.vy;
    if (player.y >= GROUND - player.h) {
      player.y = GROUND - player.h;
      player.vy = 0;
      player.grounded = true;
    }

    if (mascotImg.complete) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(player.x + player.w / 2, player.y + player.h / 2, player.w / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(mascotImg, player.x, player.y, player.w, player.h);
      ctx.restore();
      ctx.strokeStyle = '#f5c842';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x + player.w / 2, player.y + player.h / 2, player.w / 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    obstacles.forEach(obs => {
      ctx.fillStyle = '#0a1f0f';
      ctx.fillRect(obs.x, GROUND - obs.h, obs.w, obs.h);
      ctx.fillStyle = '#2d5a27';
      ctx.beginPath();
      ctx.arc(obs.x + obs.w / 2, GROUND - obs.h, obs.w, 0, Math.PI);
      ctx.fill();
    });

    frame++;
    if (frame % 90 === 0) spawnObstacle();
    if (frame % 300 === 0) speed += 0.5;

    obstacles.forEach(obs => { obs.x -= speed; });
    obstacles = obstacles.filter(o => o.x + o.w > 0);

    obstacles.forEach(obs => {
      if (
        player.x + player.w - 10 > obs.x &&
        player.x + 10 < obs.x + obs.w &&
        player.y + player.h > GROUND - obs.h
      ) {
        gameOver();
      }
    });

    score = Math.floor(frame / 10);
    scoreEl.textContent = score;

    if (running) animId = requestAnimationFrame(draw);
  }

  function jump() {
    if (!running) return;
    if (player.grounded) {
      player.vy = JUMP;
      player.grounded = false;
    }
  }

  function gameOver() {
    running = false;
    cancelAnimationFrame(animId);
    if (score > best) {
      best = score;
      localStorage.setItem('jetchuaJumpBest', best);
      bestEl.textContent = best;
    }
    startBtn.textContent = 'Play Again';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f5c842';
    ctx.font = 'bold 28px Bangers, cursive';
    ctx.textAlign = 'center';
    ctx.fillText(`Game Over! Score: ${score}`, canvas.width / 2, canvas.height / 2);
  }

  startBtn.addEventListener('click', () => {
    reset();
    running = true;
    startBtn.textContent = 'Playing...';
    draw();
  });

  canvas.addEventListener('click', jump);
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && document.getElementById('game-jump').classList.contains('active')) {
      e.preventDefault();
      if (!running) {
        reset();
        running = true;
        startBtn.textContent = 'Playing...';
        draw();
      } else {
        jump();
      }
    }
  });
}

/* ── Treat Catch ── */
function initCatch() {
  const canvas = document.getElementById('catchCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('catchScore');
  const livesEl = document.getElementById('catchLives');
  const startBtn = document.getElementById('catchStart');

  const mascotImg = new Image();
  mascotImg.src = MASCOT;

  let running = false;
  let animId = null;
  let score = 0;
  let lives = 3;
  let items = [];
  let player = { x: canvas.width / 2 - 35, w: 70, h: 70 };
  let keys = { left: false, right: false };
  let spawnTimer = 0;

  function reset() {
    score = 0;
    lives = 3;
    items = [];
    player.x = canvas.width / 2 - 35;
    scoreEl.textContent = '0';
    livesEl.textContent = '3';
  }

  function spawnItem() {
    const isBomb = Math.random() < 0.25;
    items.push({
      x: Math.random() * (canvas.width - 30),
      y: -30,
      w: 30,
      h: 30,
      speed: 2 + Math.random() * 2,
      type: isBomb ? 'bomb' : 'treat',
      emoji: isBomb ? '💣' : '🦴'
    });
  }

  function draw() {
    ctx.fillStyle = '#143d22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (keys.left) player.x = Math.max(0, player.x - 6);
    if (keys.right) player.x = Math.min(canvas.width - player.w, player.x + 6);

    if (mascotImg.complete) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(player.x + player.w / 2, canvas.height - 50, player.w / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(mascotImg, player.x, canvas.height - 85, player.w, player.h);
      ctx.restore();
    }

    spawnTimer++;
    if (spawnTimer % 45 === 0) spawnItem();

    items.forEach(item => {
      item.y += item.speed;
      ctx.font = '24px serif';
      ctx.fillText(item.emoji, item.x, item.y + 24);

      if (
        item.y + item.h > canvas.height - 85 &&
        item.y < canvas.height - 15 &&
        item.x + item.w > player.x &&
        item.x < player.x + player.w
      ) {
        item.caught = true;
        if (item.type === 'treat') {
          score++;
          scoreEl.textContent = score;
        } else {
          lives--;
          livesEl.textContent = lives;
          if (lives <= 0) {
            gameOver();
            return;
          }
        }
      }
    });

    items = items.filter(i => !i.caught && i.y < canvas.height + 30);

    if (running) animId = requestAnimationFrame(draw);
  }

  function gameOver() {
    running = false;
    cancelAnimationFrame(animId);
    startBtn.textContent = 'Play Again';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f5c842';
    ctx.font = 'bold 28px Bangers, cursive';
    ctx.textAlign = 'center';
    ctx.fillText(`Game Over! Score: ${score}`, canvas.width / 2, canvas.height / 2);
  }

  startBtn.addEventListener('click', () => {
    reset();
    running = true;
    startBtn.textContent = 'Playing...';
    draw();
  });

  document.addEventListener('keydown', (e) => {
    if (!document.getElementById('game-catch').classList.contains('active')) return;
    if (e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'ArrowRight') keys.right = true;
  });
  document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
  });

  let dragX = null;
  canvas.addEventListener('mousemove', (e) => {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    player.x = (e.clientX - rect.left) * scale - player.w / 2;
    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  });

  canvas.addEventListener('touchmove', (e) => {
    if (!running) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    player.x = (e.touches[0].clientX - rect.left) * scale - player.w / 2;
    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  }, { passive: false });
}

/* ── Memory Match ── */
function initMemory() {
  const grid = document.getElementById('memoryGrid');
  const movesEl = document.getElementById('memoryMoves');
  const pairsEl = document.getElementById('memoryPairs');
  const startBtn = document.getElementById('memoryStart');

  let cards = [];
  let flipped = [];
  let matched = 0;
  let moves = 0;
  let lock = false;

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildGame() {
    grid.innerHTML = '';
    flipped = [];
    matched = 0;
    moves = 0;
    lock = false;
    movesEl.textContent = '0';
    pairsEl.textContent = '0';

    const pool = MEME_IMAGES.slice(0, 6);
    cards = shuffle([...pool, ...pool]);

    cards.forEach((src, i) => {
      const btn = document.createElement('button');
      btn.className = 'memory-card';
      btn.innerHTML = `
        <div class="memory-card-inner">
          <div class="memory-front">?</div>
          <div class="memory-back"><img src="${src}" alt=""></div>
        </div>`;
      btn.addEventListener('click', () => flipCard(btn, src, i));
      grid.appendChild(btn);
    });
  }

  function flipCard(btn, src, idx) {
    if (lock || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;

    btn.classList.add('flipped');
    flipped.push({ btn, src, idx });

    if (flipped.length === 2) {
      moves++;
      movesEl.textContent = moves;
      lock = true;
      const [a, b] = flipped;
      if (a.src === b.src) {
        a.btn.classList.add('matched');
        b.btn.classList.add('matched');
        matched++;
        pairsEl.textContent = matched;
        flipped = [];
        lock = false;
        if (matched === 6) {
          setTimeout(() => {
            alert(`You win in ${moves} moves! 🐾`);
          }, 400);
        }
      } else {
        setTimeout(() => {
          a.btn.classList.remove('flipped');
          b.btn.classList.remove('flipped');
          flipped = [];
          lock = false;
        }, 800);
      }
    }
  }

  startBtn.addEventListener('click', buildGame);
  buildGame();
}
