const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const STAR = [
  "...r...",
  "...r...",
  ".r.r.r.",
  "rrrrrrr",
  ".r.r.r.",
  "...r...",
  "...r...",
];

const STAR_COLORS = { ".": "transparent", r: "#e44545" };

function paintStar(target) {
  target.replaceChildren();
  target.style.gridTemplateColumns = "repeat(7, 2px)";
  target.style.gridTemplateRows = "repeat(7, 2px)";
  STAR.forEach((row) => {
    [...row].forEach((cell) => {
      const pixel = document.createElement("i");
      pixel.style.background = STAR_COLORS[cell];
      if (cell === "r") pixel.classList.add("twinkle");
      target.appendChild(pixel);
    });
  });
}

document.querySelectorAll(".pixel-star").forEach(paintStar);

document.querySelectorAll(".stem").forEach((stem) => {
  ["tl", "tr", "bl", "br"].forEach((pos) => {
    const fillet = document.createElement("i");
    fillet.className = `fillet ${pos}`;
    stem.appendChild(fillet);
  });
});

const snow = document.getElementById("snow");
if (snow && !reduceMotion) {
  const colors = ["red", "green", "white", "green", "red"];
  const count = window.innerWidth < 720 ? 14 : 20;

  for (let i = 0; i < count; i += 1) {
    const flake = document.createElement("span");
    flake.className = `flake ${colors[i % colors.length]}`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${10 + Math.random() * 8}s`;
    flake.style.animationDelay = `${Math.random() * -12}s`;
    flake.style.opacity = `${0.28 + Math.random() * 0.4}`;
    snow.appendChild(flake);
  }
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + amount);
  const g = Math.min(255, ((n >> 8) & 255) + amount);
  const b = Math.min(255, (n & 255) + amount);
  return `rgb(${r}, ${g}, ${b})`;
}

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.width;
  const height = canvas.clientHeight || canvas.height;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

const disc = document.getElementById("nfc-disc");
if (disc) {
  function drawDisc(time) {
    const { ctx, width, height } = fitCanvas(disc);
    const cell = 3;
    const cols = Math.floor(width / cell);
    const rows = Math.floor(height / cell);
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const pulse = reduceMotion ? 0 : (Math.sin(time / 700) + 1) / 2;
    const center = shade("#e44545", Math.round(pulse * 18));

    ctx.clearRect(0, 0, width, height);

    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        let base = null;
        if (dist < 2.4) base = center;
        else if (dist < 6.2) base = "#1f8a45";
        else if (dist < 10.2) base = "#0b0d0c";
        else if (dist < 14.2) base = "#1f8a45";
        else if (dist < 18.4) base = "#0b0d0c";
        else if (dist < 22.2) base = "#14532d";
        if (!base) continue;

        ctx.fillStyle = base;
        ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
      }
    }

    if (!reduceMotion) requestAnimationFrame(drawDisc);
  }

  drawDisc(0);
}

const tree = document.getElementById("pixel-tree");
if (tree) {
  let sparkle = 0;

  const TIERS = [
    { top: 5, bottom: 18, width: 9 },
    { top: 15, bottom: 32, width: 16 },
    { top: 28, bottom: 48, width: 24 },
  ];
  const ORNAMENTS = [
    [0, 9, "y"],
    [-3, 13, "r"],
    [4, 16, "y"],
    [-7, 22, "r"],
    [2, 24, "y"],
    [8, 27, "r"],
    [-12, 34, "y"],
    [-4, 36, "r"],
    [5, 38, "y"],
    [13, 41, "r"],
    [-8, 44, "y"],
    [3, 45, "r"],
  ];

  function treeColor(x, y, half) {
    const edge = Math.abs(x) / Math.max(half, 1);
    if (y >= 48) return x < 0 ? "#6f4526" : "#8a5a32";
    if (edge > 0.82) return "#14532d";
    if (x < -half * 0.28) return "#3dcc6a";
    if (x > half * 0.35) return "#1a7a3c";
    return "#2eae58";
  }

  function inTier(x, y, tier) {
    if (y < tier.top || y > tier.bottom) return false;
    const t = (y - tier.top) / Math.max(tier.bottom - tier.top, 1);
    const half = Math.max(1, Math.round(1 + t * (tier.width - 1)));
    return Math.abs(x) <= half ? half : 0;
  }

  function drawTree(time) {
    const { ctx, width, height } = fitCanvas(tree);
    const cell = 3;
    const cols = Math.floor(width / cell);
    const rows = Math.floor(height / cell);
    const cx = Math.floor(cols / 2);
    const oy = Math.max(0, Math.floor((rows - 56) / 2));
    const twinkle = reduceMotion ? 1 : 0.55 + 0.45 * ((Math.sin(time / 420) + 1) / 2);

    ctx.clearRect(0, 0, width, height);

    for (let y = 0; y < 56; y += 1) {
      for (let x = -26; x <= 26; x += 1) {
        const px = cx + x;
        const py = oy + y;
        if (px < 0 || py < 0 || px >= cols || py >= rows) continue;

        let color = null;
        let light = false;

        if (y <= 3 && Math.abs(x) <= (y === 0 || y === 3 ? 0 : 1)) {
          color = "#e2c15a";
          light = true;
        } else if (y === 2 && Math.abs(x) <= 2) {
          color = "#e2c15a";
          light = true;
        } else if (y >= 48 && y <= 53 && Math.abs(x) <= 3) {
          color = treeColor(x, y, 3);
        } else if (y === 54 && Math.abs(x) <= 6) {
          color = Math.abs(x) > 4 ? "#b83232" : "#e44545";
        } else {
          let half = 0;
          for (const tier of TIERS) {
            half = Math.max(half, inTier(x, y, tier) || 0);
          }
          if (half) {
            const ornament = ORNAMENTS.find(([oxx, oyy]) => oxx === x && oyy === y);
            if (ornament) {
              color = ornament[2] === "r" ? "#e44545" : "#e2c15a";
              light = true;
            } else {
              color = treeColor(x, y, half);
              const underside = TIERS.some((tier) => y === tier.bottom && Math.abs(x) <= (inTier(x, y, tier) || 0));
              if (underside) color = "#14532d";
            }
          }
        }

        if (!color) continue;
        ctx.globalAlpha = light ? Math.min(1, twinkle + sparkle) : 1;
        ctx.fillStyle = color;
        ctx.fillRect(px * cell, py * cell, cell - 1, cell - 1);
        ctx.globalAlpha = 1;
      }
    }

    sparkle *= 0.9;
    if (!reduceMotion) requestAnimationFrame(drawTree);
  }

  tree.addEventListener("pointerdown", () => {
    sparkle = 0.6;
  });
  tree.addEventListener("pointerenter", () => {
    sparkle = 0.35;
  });

  drawTree(0);
}

const PALETTE = ["#3dcc6a", "#1f8a45", "#e44545", "#e2c15a", "#d7ddd8"];

function createField(canvas) {
  const mode = canvas.dataset.mode;
  let cols = 0;
  let rows = 0;
  let grid = [];
  let particles = [];
  let tick = 0;
  let pointer = null;
  let hover = false;
  const cell = 3;

  function resize() {
    const fitted = fitCanvas(canvas);
    cols = Math.floor(fitted.width / cell);
    rows = Math.floor(fitted.height / cell);
    return fitted;
  }

  function seedLife() {
    grid = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => (Math.random() > 0.8 ? 1 : 0))
    );
  }

  function seedParticles(count) {
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.floor(Math.random() * cols),
      y: Math.floor(Math.random() * rows),
      c: PALETTE[i % PALETTE.length],
      a: Math.random() * Math.PI * 2,
    }));
  }

  function setup() {
    resize();
    if (mode === "life") seedLife();
    if (mode === "orbit" || mode === "fall" || mode === "breathe") {
      seedParticles(mode === "breathe" ? 16 : 11);
    }
  }

  function stepLife() {
    const next = grid.map((row) => row.slice());
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        let n = 0;
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let ox = -1; ox <= 1; ox += 1) {
            if (!ox && !oy) continue;
            const ny = (y + oy + rows) % rows;
            const nx = (x + ox + cols) % cols;
            n += grid[ny][nx];
          }
        }
        next[y][x] = grid[y][x] ? (n === 2 || n === 3 ? 1 : 0) : n === 3 ? 1 : 0;
      }
    }
    grid = next;
    if (!grid.length || grid.flat().every((v) => !v)) seedLife();
  }

  function drawCell(ctx, x, y, color, alpha = 1) {
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
    ctx.globalAlpha = 1;
  }

  function draw() {
    const { ctx, width, height } = fitCanvas(canvas);
    cols = Math.floor(width / cell);
    rows = Math.floor(height / cell);
    ctx.clearRect(0, 0, width, height);

    if (mode === "life") {
      if (grid.length !== rows || (grid[0] && grid[0].length !== cols)) seedLife();
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          if (grid[y] && grid[y][x]) {
            drawCell(ctx, x, y, (x + y) % 5 === 0 ? "#e44545" : "#3dcc6a", 0.92);
          }
        }
      }
    }

    if (mode === "scan") {
      const col = pointer ? pointer.x : tick % Math.max(cols, 1);
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const dist = Math.abs(x - col);
          if (dist < 5) {
            drawCell(ctx, x, y, dist === 0 ? "#e44545" : "#3dcc6a", 1 - dist * 0.18);
          } else if ((x + y + tick) % 13 === 0) {
            drawCell(ctx, x, y, "#245c38", 0.32);
          }
        }
      }
    }

    if (mode === "orbit") {
      const cx = pointer ? pointer.x : (cols - 1) / 2;
      const cy = pointer ? pointer.y : (rows - 1) / 2;
      particles.forEach((p, i) => {
        p.a += 0.04 + i * 0.003;
        const rx = 6 + (i % 4) * 4;
        const ry = 2 + (i % 3);
        p.x = Math.round(cx + Math.cos(p.a) * rx);
        p.y = Math.round(cy + Math.sin(p.a) * ry);
        drawCell(ctx, p.x, p.y, p.c);
      });
    }

    if (mode === "fall") {
      particles.forEach((p) => {
        drawCell(ctx, p.x, p.y, p.c, 0.95);
        drawCell(ctx, p.x, p.y + 1, p.c, 0.28);
      });
    }

    if (mode === "breathe") {
      const pulse = (Math.sin(tick / (hover ? 6 : 11)) + 1) / 2;
      particles.forEach((p, i) => {
        drawCell(ctx, p.x, p.y, p.c, 0.55 + pulse * 0.45);
        if (i % 2 === 0) drawCell(ctx, p.x + 1, p.y, p.c, 0.3 + pulse * 0.4);
      });
    }
  }

  function update() {
    tick += 1;
    if (mode === "life" && tick % 8 === 0) stepLife();
    if (mode === "fall" && tick % 6 === 0) {
      particles.forEach((p) => {
        p.y += 1;
        if (p.y >= rows) {
          p.y = 0;
          p.x = Math.floor(Math.random() * Math.max(cols, 1));
        }
      });
    }
    draw();
    if (!reduceMotion) requestAnimationFrame(update);
  }

  function setPointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer = {
      x: Math.floor((event.clientX - rect.left) / cell),
      y: Math.floor((event.clientY - rect.top) / cell),
    };
  }

  canvas.addEventListener("pointermove", (event) => {
    hover = true;
    setPointer(event);
    if (mode === "life" && pointer && grid[pointer.y]) {
      grid[pointer.y][pointer.x] = 1;
    }
  });
  canvas.addEventListener("pointerleave", () => {
    hover = false;
    pointer = null;
  });
  canvas.addEventListener("pointerdown", (event) => {
    setPointer(event);
    if (mode === "life") seedLife();
    if (mode === "fall") {
      particles.push({
        x: pointer.x,
        y: 0,
        c: PALETTE[particles.length % PALETTE.length],
        a: 0,
      });
    }
  });

  setup();
  draw();
  if (!reduceMotion) requestAnimationFrame(update);
}

document.querySelectorAll(".pixel-field").forEach(createField);
