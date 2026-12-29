"use strict";

(() => {
  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const menuCanvas = document.querySelector("#menu-canvas");
  const menuContext = menuCanvas.getContext("2d");
  const mainMenu = document.querySelector("#main-menu");
  const gameScreen = document.querySelector("#game-screen");
  const playButton = document.querySelector("#play-button");
  const levelsButton = document.querySelector("#levels-button");
  const instructionsButton = document.querySelector("#instructions-button");
  const soundButton = document.querySelector("#sound-button");
  const soundState = document.querySelector("#sound-state");
  const exitButton = document.querySelector("#exit-button");
  const menuButton = document.querySelector("#menu-button");
  const menuDialog = document.querySelector("#menu-dialog");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogContent = document.querySelector("#dialog-content");
  const levelLabel = document.querySelector("#menu-level-label");
  const levelIndicator = document.querySelector("#level-indicator");
  const compassNeedle = document.querySelector("#compass-needle");
  const statusText = document.querySelector("#game-status");
  const distanceText = document.querySelector("#distance-value");
  const signalBars = document.querySelector("#signal-bars");
  const signalLevel = document.querySelector("#signal-level");
  const resetButton = document.querySelector("#reset-button");

  const WORLD = { width: 960, height: 540 };
  const MENU_WORLD = { width: 1200, height: 800 };
  const ISLAND = { x: 480, y: 292, radiusX: 407, radiusY: 228 };
  const PLAYER_RADIUS = 10;
  const SPEED = 178;
  const levels = [
    { name: "The Shallows", minDistance: 150, maxDistance: 245 },
    { name: "Open Waters", minDistance: 245, maxDistance: 350 },
    { name: "Deep Island", minDistance: 350, maxDistance: 470 },
  ];
  const keys = new Set();
  const player = { x: 435, y: 315 };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  let selectedLevel = 0;
  let soundEnabled = true;
  let audioContext = null;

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
    const { minDistance, maxDistance } = levels[selectedLevel];
    const candidates = [];
    for (let y = 45; y < WORLD.height - 20; y += 12) {
      for (let x = 45; x < WORLD.width - 20; x += 12) {
        const distance = Math.hypot(x - player.x, y - player.y);
        if (
          distance >= minDistance &&
          distance <= maxDistance &&
          isOnIsland(x, y, 30) &&
          obstacles.every((obstacle) => Math.hypot(x - obstacle.x, y - obstacle.y) >= obstacle.radius + 34)
        ) {
          candidates.push({ x, y });
        }
      }
    }

    if (candidates.length === 0) {
      throw new Error(`No safe treasure locations for level "${levels[selectedLevel].name}".`);
    }
    treasure = candidates[Math.floor(Math.random() * candidates.length)];
  }

  function startNewSearch() {
    player.x = 435;
    player.y = 315;
    found = false;
    keys.clear();
    placeTreasure();
    statusText.textContent = "Find your bearings, explorer.";
    resetButton.innerHTML = '<span aria-hidden="true">↻</span> Start a new search';
    levelIndicator.textContent = `${levels[selectedLevel].name.toUpperCase()} · EXPEDITION IN PROGRESS`;
    updateReadout(performance.now());
    playTone(520, 0.09);
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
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

  function resizeMenuCanvas() {
    const bounds = menuCanvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const pixelRatio = window.devicePixelRatio || 1;
    menuCanvas.width = Math.round(bounds.width * pixelRatio);
    menuCanvas.height = Math.round(bounds.height * pixelRatio);
    const scale = Math.max(bounds.width / MENU_WORLD.width, bounds.height / MENU_WORLD.height);
    const offsetX = (bounds.width - MENU_WORLD.width * scale) / 2;
    const offsetY = (bounds.height - MENU_WORLD.height * scale) / 2;
    menuContext.setTransform(
      scale * pixelRatio,
      0,
      0,
      scale * pixelRatio,
      offsetX * pixelRatio,
      offsetY * pixelRatio,
    );
    drawMenuScene(0);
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

  function drawMenuScene(time = 0) {
    const ctx = menuContext;
    ctx.clearRect(0, 0, MENU_WORLD.width, MENU_WORLD.height);

    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, "#152f43");
    sky.addColorStop(0.62, "#346879");
    sky.addColorStop(1, "#91a98e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, MENU_WORLD.width, MENU_WORLD.height);

    const sunset = ctx.createRadialGradient(970, 224, 12, 970, 224, 245);
    sunset.addColorStop(0, "rgb(255 222 158 / 53%)");
    sunset.addColorStop(1, "rgb(255 222 158 / 0%)");
    ctx.fillStyle = sunset;
    ctx.fillRect(690, 0, 510, 470);
    ctx.fillStyle = "#f4d79e";
    ctx.beginPath();
    ctx.arc(970, 224, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgb(247 231 189 / 55%)";
    for (let i = 0; i < 38; i += 1) {
      const x = (i * 193 + 77) % MENU_WORLD.width;
      const y = (i * 89 + 34) % 335;
      const radius = 0.6 + (i % 3) * 0.35;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawCloud(x, y, scale, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#e5e4d4";
      ctx.beginPath();
      ctx.ellipse(x, y, 66 * scale, 13 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 28 * scale, y - 8 * scale, 25 * scale, 18 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 3 * scale, y - 14 * scale, 32 * scale, 25 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 37 * scale, y - 7 * scale, 24 * scale, 18 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawCloud(330, 188, 0.8, 0.22);
    drawCloud(762, 138, 0.56, 0.28);
    drawCloud(1090, 315, 0.8, 0.23);

    const water = ctx.createLinearGradient(0, 354, 0, MENU_WORLD.height);
    water.addColorStop(0, "#477f83");
    water.addColorStop(0.42, "#275d69");
    water.addColorStop(1, "#163b4a");
    ctx.fillStyle = water;
    ctx.fillRect(0, 355, MENU_WORLD.width, MENU_WORLD.height - 355);

    ctx.fillStyle = "#345b62";
    ctx.beginPath();
    ctx.moveTo(0, 390);
    ctx.bezierCurveTo(150, 350, 250, 352, 380, 381);
    ctx.bezierCurveTo(500, 407, 589, 373, 690, 365);
    ctx.lineTo(690, 424);
    ctx.lineTo(0, 434);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.29;
    ctx.strokeStyle = "#d7dfc5";
    ctx.lineWidth = 1.2;
    for (let row = 0; row < 11; row += 1) {
      for (let column = 0; column < 20; column += 1) {
        const x = 20 + column * 68 + (row % 2) * 23;
        const y = 391 + row * 42;
        const wave = reducedMotion ? 0 : Math.sin(time * 0.00055 + row + column) * 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 13, y - 4 + wave, x + 28, y + 3 + wave, x + 42, y);
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.fillStyle = "#a58a61";
    ctx.beginPath();
    ctx.moveTo(-50, 666);
    ctx.bezierCurveTo(92, 520, 249, 477, 389, 493);
    ctx.bezierCurveTo(516, 510, 571, 429, 634, 388);
    ctx.lineTo(718, 248);
    ctx.lineTo(808, 394);
    ctx.bezierCurveTo(917, 363, 1073, 404, 1250, 538);
    ctx.lineTo(1260, 850);
    ctx.lineTo(-50, 850);
    ctx.closePath();
    ctx.fill();

    const islandGreen = ctx.createLinearGradient(0, 302, 0, 690);
    islandGreen.addColorStop(0, "#799468");
    islandGreen.addColorStop(0.48, "#547750");
    islandGreen.addColorStop(1, "#304e43");
    ctx.fillStyle = islandGreen;
    ctx.beginPath();
    ctx.moveTo(-40, 640);
    ctx.bezierCurveTo(93, 529, 243, 491, 390, 510);
    ctx.bezierCurveTo(523, 525, 570, 442, 642, 403);
    ctx.lineTo(718, 275);
    ctx.lineTo(793, 406);
    ctx.bezierCurveTo(914, 383, 1065, 427, 1233, 555);
    ctx.lineTo(1245, 825);
    ctx.lineTo(-40, 825);
    ctx.closePath();
    ctx.fill();

    const mountain = ctx.createLinearGradient(650, 245, 800, 435);
    mountain.addColorStop(0, "#879576");
    mountain.addColorStop(0.55, "#60795e");
    mountain.addColorStop(1, "#496850");
    ctx.fillStyle = mountain;
    ctx.beginPath();
    ctx.moveTo(561, 447);
    ctx.lineTo(718, 248);
    ctx.lineTo(808, 394);
    ctx.lineTo(752, 372);
    ctx.lineTo(721, 329);
    ctx.lineTo(685, 379);
    ctx.lineTo(636, 407);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgb(224 218 185 / 60%)";
    ctx.beginPath();
    ctx.moveTo(718, 248);
    ctx.lineTo(752, 305);
    ctx.lineTo(724, 294);
    ctx.lineTo(704, 316);
    ctx.lineTo(684, 293);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgb(223 204 156 / 72%)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(373, 500);
    ctx.bezierCurveTo(491, 475, 573, 483, 644, 417);
    ctx.bezierCurveTo(692, 369, 748, 385, 789, 423);
    ctx.stroke();

    function drawCanopy(x, y, radius) {
      ctx.fillStyle = "rgb(25 49 43 / 24%)";
      ctx.beginPath();
      ctx.ellipse(x + 4, y + radius * 0.58, radius * 1.25, radius * 0.47, 0, 0, Math.PI * 2);
      ctx.fill();
      const leaves = ctx.createRadialGradient(x - radius * 0.28, y - radius * 0.35, 2, x, y, radius);
      leaves.addColorStop(0, "#98a56f");
      leaves.addColorStop(1, "#355a48");
      ctx.fillStyle = leaves;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    [
      [470, 457, 30], [525, 439, 24], [579, 452, 27], [856, 437, 30],
      [927, 447, 24], [1015, 468, 33], [1082, 494, 26], [365, 496, 19],
    ].forEach(([x, y, radius]) => drawCanopy(x, y, radius));

    ctx.save();
    ctx.strokeStyle = "#614e3d";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(1085, 590);
    ctx.quadraticCurveTo(1116, 463, 1070, 352);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let frond = 0; frond < 7; frond += 1) {
      const angle = -Math.PI * 0.94 + frond * 0.29;
      const endX = 1070 + Math.cos(angle) * 112;
      const endY = 352 + Math.sin(angle) * 65;
      ctx.beginPath();
      ctx.moveTo(1070, 352);
      ctx.quadraticCurveTo(1070 + Math.cos(angle) * 56, 352 + Math.sin(angle) * 32 - 24, endX, endY);
      ctx.strokeStyle = frond % 2 ? "#587b54" : "#77915e";
      ctx.stroke();
      ctx.lineWidth = 2;
      for (let leaf = 1; leaf <= 5; leaf += 1) {
        const t = leaf / 6;
        const stemX = 1070 + (endX - 1070) * t;
        const stemY = 352 + (endY - 352) * t;
        ctx.beginPath();
        ctx.moveTo(stemX, stemY);
        ctx.lineTo(stemX - 13, stemY - 10);
        ctx.moveTo(stemX, stemY);
        ctx.lineTo(stemX + 12, stemY - 11);
        ctx.stroke();
      }
      ctx.lineWidth = 4;
    }
    ctx.restore();

    ctx.save();
    ctx.shadowColor = "rgb(242 192 105 / 75%)";
    ctx.shadowBlur = 26;
    ctx.fillStyle = "#efc878";
    ctx.beginPath();
    ctx.arc(914, 552, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#725137";
    ctx.fillRect(872, 565, 79, 48);
    ctx.fillStyle = "#a66e39";
    ctx.fillRect(872, 565, 79, 12);
    ctx.fillStyle = "#d9a14e";
    ctx.fillRect(908, 561, 8, 55);
    ctx.fillRect(872, 586, 79, 5);
    ctx.fillStyle = "#e3bd72";
    ctx.fillRect(905, 581, 14, 15);
    ctx.fillStyle = "#483e31";
    ctx.beginPath();
    ctx.arc(912, 587, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgb(230 207 150 / 48%)";
    for (let i = 0; i < 7; i += 1) {
      const x = 897 + i * 9;
      const y = 528 - (i % 2) * 13;
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 1.5, y - 1.5);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x + 1.5, y + 1.5);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x - 1.5, y + 1.5);
      ctx.lineTo(x - 5, y);
      ctx.lineTo(x - 1.5, y - 1.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  function openDialog(view) {
    const templates = {
      levels: { title: "Choose your chart", id: "levels-template" },
      instructions: { title: "How to play", id: "instructions-template" },
      exit: { title: "Leaving so soon?", id: "exit-template" },
    };
    const selection = templates[view];
    if (!selection) throw new Error(`Unknown menu dialog: ${view}`);

    const template = document.querySelector(`#${selection.id}`);
    dialogTitle.textContent = selection.title;
    dialogContent.replaceChildren(...Array.from(template.children, (child) => child.cloneNode(true)));
    menuDialog.showModal();

    if (view === "levels") {
      dialogContent.querySelectorAll("[data-level]").forEach((button) => {
        button.setAttribute("aria-pressed", String(Number(button.dataset.level) === selectedLevel));
      });
    }
  }

  function playTone(frequency, duration) {
    if (!soundEnabled || !window.AudioContext) return;
    if (!audioContext) audioContext = new window.AudioContext();
    if (audioContext.state === "suspended") {
      audioContext.resume().catch((error) => console.error("Could not resume game audio.", error));
    }

    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(0.045, now + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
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
        playTone(880, 0.24);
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
    if (mainMenu.hidden) {
      update(delta, time);
      draw(time);
    } else {
      drawMenuScene(time);
    }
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
    if (!key || gameScreen.hidden || menuDialog.open) return;
    event.preventDefault();
    keys.add(key);
  });

  window.addEventListener("keyup", (event) => {
    const key = keyAliases[event.key];
    if (key) keys.delete(key);
  });

  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", () => {
    resizeCanvas();
    resizeMenuCanvas();
  });
  resetButton.addEventListener("click", startNewSearch);

  playButton.addEventListener("click", () => {
    mainMenu.hidden = true;
    gameScreen.hidden = false;
    resizeCanvas();
    startNewSearch();
    menuButton.focus();
  });
  menuButton.addEventListener("click", () => {
    keys.clear();
    gameScreen.hidden = true;
    mainMenu.hidden = false;
    resizeMenuCanvas();
    playButton.focus();
  });
  document.querySelector("#game-home-link").addEventListener("click", (event) => {
    event.preventDefault();
    menuButton.click();
  });
  levelsButton.addEventListener("click", () => openDialog("levels"));
  instructionsButton.addEventListener("click", () => openDialog("instructions"));
  exitButton.addEventListener("click", () => openDialog("exit"));
  document.querySelector("#dialog-close").addEventListener("click", () => menuDialog.close());
  menuDialog.addEventListener("click", (event) => {
    if (event.target === menuDialog) menuDialog.close();
  });
  dialogContent.addEventListener("click", (event) => {
    const levelButton = event.target.closest("[data-level]");
    if (levelButton) {
      const nextLevel = Number(levelButton.dataset.level);
      if (!Number.isInteger(nextLevel) || !levels[nextLevel]) return;
      selectedLevel = nextLevel;
      levelLabel.textContent = levels[selectedLevel].name.toUpperCase();
      levelIndicator.textContent = `${levels[selectedLevel].name.toUpperCase()} · EXPEDITION IN PROGRESS`;
      dialogContent.querySelectorAll("[data-level]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === levelButton));
      });
      playTone(660, 0.08);
    }

    if (event.target.closest("#exit-dismiss")) menuDialog.close();
  });
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundState.textContent = soundEnabled ? "On" : "Off";
    if (soundEnabled) playTone(660, 0.08);
  });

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

  levelLabel.textContent = levels[selectedLevel].name.toUpperCase();
  resizeMenuCanvas();
  animationFrame = window.requestAnimationFrame(frame);

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(animationFrame);
  }, { once: true });
})();
