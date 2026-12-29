"use strict";

(() => {
  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const compassNeedle = document.querySelector("#compass-needle");
  const statusText = document.querySelector("#game-status");
  const distanceText = document.querySelector("#distance-value");
  const signalBars = document.querySelector("#signal-bars");
  const signalLevel = document.querySelector("#signal-level");
  const resetButton = document.querySelector("#reset-button");

  const WORLD = { width: 960, height: 540 };
  const ISLAND = { x: 480, y: 292, radiusX: 407, radiusY: 228 };
  const PLAYER_RADIUS = 10;
  const SPEED = 178;
  const keys = new Set();
  const player = { x: 435, y: 315 };
  const obstacles = [
    { x: 302, y: 207, radius: 22, type: "tree" },
    { x: 356, y: 172, radius: 18, type: "tree" },
    { x: 613, y: 186, radius: 21, type: "tree" },
    { x: 679, y: 229, radius: 19, type: "tree" },
    { x: 250, y: 342, radius: 20, type: "tree" },
    { x: 351, y: 394, radius: 17, type: "tree" },
    { x: 616, y: 370, radius: 20, type: "tree" },
    { x: 710, y: 346, radius: 18, type: "tree" },
    { x: 471, y: 175, radius: 14, type: "rock" },
    { x: 527, y: 407, radius: 16, type: "rock" },
    { x: 555, y: 263, radius: 13, type: "rock" },
    { x: 416, y: 278, radius: 12, type: "rock" },
  ];

  let treasure = { x: 700, y: 315 };
  let found = false;
  let previousTime = 0;
  let lastReadoutTime = 0;
  let animationFrame = 0;

  function isOnIsland(x, y, padding = PLAYER_RADIUS) {
    const dx = (x - ISLAND.x) / (ISLAND.radiusX - padding);
    const dy = (y - ISLAND.y) / (ISLAND.radiusY - padding);
    return dx * dx + dy * dy <= 1;
  }

  function canStandAt(x, y) {
    if (!isOnIsland(x, y)) return false;
    return obstacles.every((obstacle) => {
      const minimumDistance = obstacle.radius + PLAYER_RADIUS;
      return Math.hypot(x - obstacle.x, y - obstacle.y) >= minimumDistance;
    });
  }

  function placeTreasure() {
    let candidate;
    do {
      candidate = {
        x: ISLAND.x + (Math.random() * 2 - 1) * (ISLAND.radiusX - 42),
        y: ISLAND.y + (Math.random() * 2 - 1) * (ISLAND.radiusY - 42),
      };
    } while (
      !isOnIsland(candidate.x, candidate.y, 30) ||
      obstacles.some((obstacle) => Math.hypot(candidate.x - obstacle.x, candidate.y - obstacle.y) < obstacle.radius + 34) ||
      Math.hypot(candidate.x - player.x, candidate.y - player.y) < 150
    );
    treasure = candidate;
  }

  function startNewSearch() {
    player.x = 435;
    player.y = 315;
    found = false;
    keys.clear();
    placeTreasure();
    statusText.textContent = "Find your bearings, explorer.";
    resetButton.innerHTML = '<span aria-hidden="true">↻</span> Start a new search';
    updateReadout(performance.now());
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    context.setTransform(
      (bounds.width / WORLD.width) * pixelRatio,
      0,
      0,
      (bounds.height / WORLD.height) * pixelRatio,
      0,
      0,
    );
    draw();
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
  }

  function drawOcean(time) {
    const water = context.createLinearGradient(0, 0, WORLD.width, WORLD.height);
    water.addColorStop(0, "#b9d0c9");
    water.addColorStop(0.5, "#a9c5be");
    water.addColorStop(1, "#c0d5c8");
    context.fillStyle = water;
    context.fillRect(0, 0, WORLD.width, WORLD.height);

    context.save();
    context.globalAlpha = 0.17;
    context.strokeStyle = "#edf1df";
    context.lineWidth = 1.4;
    for (let row = 0; row < 12; row += 1) {
      for (let column = 0; column < 17; column += 1) {
        const x = 18 + column * 61 + (row % 2) * 26;
        const y = 16 + row * 47;
        const waveOffset = Math.sin(time * 0.0004 + row + column) * 3;
        context.beginPath();
        context.moveTo(x, y);
        context.bezierCurveTo(x + 8, y - 4 + waveOffset, x + 16, y + 4 + waveOffset, x + 23, y);
        context.stroke();
      }
    }
    context.restore();
  }

  function drawIsland() {
    context.save();
    context.translate(ISLAND.x, ISLAND.y);

    context.fillStyle = "rgb(60 89 74 / 16%)";
    context.beginPath();
    context.ellipse(4, 10, 438, 264, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#d7bf8f";
    context.beginPath();
    context.ellipse(0, 0, 432, 260, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#d9ca98";
    context.beginPath();
    context.ellipse(0, 0, 417, 246, 0, 0, Math.PI * 2);
    context.fill();

    const grass = context.createRadialGradient(-95, -90, 35, 0, 0, 470);
    grass.addColorStop(0, "#a9b88a");
    grass.addColorStop(0.65, "#94aa7d");
    grass.addColorStop(1, "#819a70");
    context.fillStyle = grass;
    context.beginPath();
    context.ellipse(0, 0, ISLAND.radiusX, ISLAND.radiusY, 0, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.beginPath();
    context.ellipse(0, 0, ISLAND.radiusX, ISLAND.radiusY, 0, 0, Math.PI * 2);
    context.clip();
    context.globalAlpha = 0.12;
    context.strokeStyle = "#f0e5bd";
    context.lineWidth = 1;
    for (let i = 0; i < 170; i += 1) {
      const x = ((i * 137.5) % 800) - 400;
      const y = ((i * 83.2) % 450) - 225;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 12 + (i % 11), y - 5 + (i % 7));
      context.stroke();
    }
    context.restore();

    context.strokeStyle = "rgb(231 216 171 / 76%)";
    context.lineWidth = 10;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(-365, 45);
    context.bezierCurveTo(-280, 5, -225, 80, -147, 22);
    context.bezierCurveTo(-70, -36, 10, 27, 84, 5);
    context.bezierCurveTo(185, -20, 225, -92, 346, -58);
    context.stroke();
    context.beginPath();
    context.moveTo(-118, 211);
    context.bezierCurveTo(-105, 142, -18, 137, -7, 71);
    context.bezierCurveTo(0, 30, -28, -13, -5, -92);
    context.stroke();

    context.setLineDash([4, 6]);
    context.strokeStyle = "rgb(113 132 91 / 38%)";
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(0, 0, ISLAND.radiusX - 12, ISLAND.radiusY - 12, 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.restore();
  }

  function drawTree(x, y, radius) {
    context.fillStyle = "rgb(58 67 48 / 19%)";
    context.beginPath();
    context.ellipse(x + 2, y + radius * 0.72, radius * 1.05, radius * 0.5, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#725d43";
    roundedRect(x - 3, y - 2, 6, radius + 8, 3);
    context.fill();

    const canopy = context.createRadialGradient(x - radius * 0.32, y - radius * 0.48, 2, x, y, radius * 1.3);
    canopy.addColorStop(0, "#7b9364");
    canopy.addColorStop(1, "#496c55");
    context.fillStyle = canopy;
    context.beginPath();
    context.arc(x, y - 5, radius, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "rgb(226 221 176 / 47%)";
    context.beginPath();
    context.arc(x - radius * 0.28, y - radius * 0.65, radius * 0.18, 0, Math.PI * 2);
    context.fill();
  }

  function drawRock(x, y, radius) {
    context.fillStyle = "rgb(60 67 55 / 15%)";
    context.beginPath();
    context.ellipse(x + 2, y + 4, radius * 1.1, radius * 0.72, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#858675";
    context.beginPath();
    context.ellipse(x, y, radius, radius * 0.72, -0.23, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#c0bba0";
    context.beginPath();
    context.ellipse(x - radius * 0.18, y - radius * 0.2, radius * 0.42, radius * 0.19, -0.24, 0, Math.PI * 2);
    context.fill();
  }

  function drawPlayer(time) {
    context.save();
    context.translate(player.x, player.y);
    context.rotate(Math.sin(time * 0.002) * 0.045);

    context.fillStyle = "rgb(45 56 48 / 22%)";
    context.beginPath();
    context.ellipse(2, 8, 14, 7, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#f3ead4";
    context.strokeStyle = "#385445";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(0, -13);
    context.lineTo(10, 8);
    context.lineTo(0, 5);
    context.lineTo(-10, 8);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#d77745";
    context.beginPath();
    context.moveTo(0, -9);
    context.lineTo(7, 5);
    context.lineTo(0, 3);
    context.closePath();
    context.fill();

    context.strokeStyle = "#f8f1dc";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, -8);
    context.lineTo(0, 2);
    context.stroke();
    context.restore();
  }

  function drawTreasure() {
    if (found) {
      context.save();
      context.translate(treasure.x, treasure.y);
      context.fillStyle = "rgb(231 176 91 / 21%)";
      context.beginPath();
      context.arc(0, 0, 26, 0, Math.PI * 2);
      context.fill();
      context.font = "24px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("✦", 0, 1);
      context.restore();
    }
  }

  function draw(time = 0) {
    if (!context) return;
    context.clearRect(0, 0, WORLD.width, WORLD.height);
    drawOcean(time);
    drawIsland();
    drawTreasure();
    obstacles.forEach((obstacle) => {
      if (obstacle.type === "tree") drawTree(obstacle.x, obstacle.y, obstacle.radius);
      else drawRock(obstacle.x, obstacle.y, obstacle.radius);
    });
    drawPlayer(time);
  }

  function updateReadout(time) {
    const dx = treasure.x - player.x;
    const dy = treasure.y - player.y;
    const distance = Math.hypot(dx, dy);
    const level = distance < 48 ? 4 : distance < 105 ? 3 : distance < 180 ? 2 : distance < 280 ? 1 : 0;
    const direction = Math.atan2(dx, -dy) * (180 / Math.PI);

    compassNeedle.style.transform = `rotate(${direction}deg)`;
    distanceText.innerHTML = `${Math.max(0, Math.round(distance / 4))} <span>m</span>`;
    signalBars.dataset.level = String(level);
    signalLevel.textContent = ["NONE", "FAINT", "LOW", "STRONG", "CLOSE"][level];

    if (!found) {
      if (distance < 24) {
        found = true;
        statusText.textContent = "You found the treasure!";
        resetButton.innerHTML = '<span aria-hidden="true">↻</span> Find another treasure';
      } else if (distance < 90) {
        statusText.textContent = "You’re almost on top of it!";
      } else if (distance < 180) {
        statusText.textContent = "The signal is getting stronger.";
      } else {
        statusText.textContent = "Follow the needle, explorer.";
      }
    }
    lastReadoutTime = time;
  }

  function update(delta, time) {
    if (found) return;
    let horizontal = 0;
    let vertical = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) horizontal -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) horizontal += 1;
    if (keys.has("ArrowUp") || keys.has("w")) vertical -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) vertical += 1;

    if (horizontal || vertical) {
      const length = Math.hypot(horizontal, vertical);
      const step = SPEED * delta / length;
      const nextX = player.x + horizontal * step;
      const nextY = player.y + vertical * step;
      if (canStandAt(nextX, player.y)) player.x = nextX;
      if (canStandAt(player.x, nextY)) player.y = nextY;
    }
    if (time - lastReadoutTime > 100) updateReadout(time);
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    update(delta, time);
    draw(time);
    animationFrame = window.requestAnimationFrame(frame);
  }

  const keyAliases = {
    ArrowUp: "ArrowUp",
    ArrowDown: "ArrowDown",
    ArrowLeft: "ArrowLeft",
    ArrowRight: "ArrowRight",
    w: "w",
    a: "a",
    s: "s",
    d: "d",
    W: "w",
    A: "a",
    S: "s",
    D: "d",
  };

  window.addEventListener("keydown", (event) => {
    const key = keyAliases[event.key];
    if (!key) return;
    event.preventDefault();
    keys.add(key);
  });

  window.addEventListener("keyup", (event) => {
    const key = keyAliases[event.key];
    if (key) keys.delete(key);
  });

  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", resizeCanvas);
  resetButton.addEventListener("click", startNewSearch);

  document.querySelectorAll("[data-direction]").forEach((button) => {
    const directionKeys = {
      up: "ArrowUp",
      down: "ArrowDown",
      left: "ArrowLeft",
      right: "ArrowRight",
    };
    const key = directionKeys[button.dataset.direction];

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      keys.add(key);
    });
    const release = () => keys.delete(key);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  placeTreasure();
  resizeCanvas();
  updateReadout(performance.now());
  animationFrame = window.requestAnimationFrame(frame);

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(animationFrame);
  }, { once: true });
})();
