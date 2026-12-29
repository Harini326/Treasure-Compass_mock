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
  const compassDial = document.querySelector(".compass");
  const compassNeedle = document.querySelector("#compass-needle");
  const secondaryCompassNeedle = document.querySelector("#compass-needle-secondary");
  const bearingText = document.querySelector("#bearing-value");
  const statusText = document.querySelector("#game-status");
  const distanceText = document.querySelector("#distance-value");
  const distanceLabel = document.querySelector("#distance-label");
  const dualTargetReadout = document.querySelector("#dual-target-readout");
  const targetReadoutRows = Array.from(document.querySelectorAll("[data-target-reading]"));
  const signalBars = document.querySelector("#signal-bars");
  const signalLevel = document.querySelector("#signal-level");
  const scoreValue = document.querySelector("#score-value");
  const scoreAward = document.querySelector("#score-award");
  const timerValue = document.querySelector("#timer-value");
  const objectiveText = document.querySelector("#objective-text");
  const puzzleInteractButton = document.querySelector("#puzzle-interact-button");
  const accuracySlider = document.querySelector("#accuracy-slider");
  const accuracyValue = document.querySelector("#accuracy-value");
  const clueProgress = document.querySelector("#clue-progress");
  const navigationHint = document.querySelector("#map-interaction-hint");
  const resetButton = document.querySelector("#reset-button");

  const WORLD = { width: 960, height: 540 };
  const MENU_WORLD = { width: 1200, height: 800 };
  const PATH_GRID = 12;
  const PATH_COLUMNS = Math.floor(WORLD.width / PATH_GRID);
  const PATH_ROWS = Math.floor(WORLD.height / PATH_GRID);
  const PATH_DIRECTIONS = [
    [-1, -1], [0, -1], [1, -1],
    [-1, 0], [1, 0],
    [-1, 1], [0, 1], [1, 1],
  ];
  const BEARING_LABELS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const CLUE_DIRECTIONS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  const PRECISE_BEARING_LABELS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const PRECISE_CLUE_DIRECTIONS = [
    "north", "north-north-east", "north-east", "east-north-east",
    "east", "east-south-east", "south-east", "south-south-east",
    "south", "south-south-west", "south-west", "west-south-west",
    "west", "west-north-west", "north-west", "north-north-west",
  ];
  const ISLAND = { x: 480, y: 292, radiusX: 407, radiusY: 228 };
  const FINAL_PUZZLE_CHAMBER = { x: 520, y: 360 };
  const FINAL_RUNE_SEQUENCE = ["sun", "tide", "root"];
  const FINAL_PUZZLE_REWARD = 300;
  const FINAL_PUZZLE_RANGE = 52;
  const PLAYER_RADIUS = 12;
  const MIN_TARGET_SEPARATION = 120;
  const SPEED = 178;
  const ACCELERATION = 1040;
  const FRICTION = 1420;
  const LEVEL_TWO_UNLOCK_KEY = "treasure-compass.open-waters-unlocked";
  const LEVEL_THREE_UNLOCK_KEY = "treasure-compass.deep-island-unlocked";
  const FINAL_VICTORY_KEY = "treasure-compass.final-victory";
  const TOTAL_SCORE_KEY = "treasure-compass.total-score";
  const SELECTED_LEVEL_KEY = "treasure-compass.selected-level";
  const PROGRESS_VERSION_KEY = "treasure-compass.progress-version";
  const PROGRESS_VERSION = "2";
  const levels = [
    { name: "The Shallows", minDistance: 150, maxDistance: 245, treasureCount: 1, cluesPerTreasure: 2, clueCount: 2, timeLimitSeconds: 5 * 60 },
    { name: "Open Waters", minDistance: 245, maxDistance: 390, treasureCount: 2, cluesPerTreasure: 2, clueCount: 4, timeLimitSeconds: 6 * 60, timeBonusPerMinute: 25 },
    { name: "Deep Island", minDistance: 350, maxDistance: 470, treasureCount: 2, cluesPerTreasure: 3, clueCount: 6, timeLimitSeconds: null },
  ];
  const keys = new Set();
  const player = { x: 435, y: 315, vx: 0, vy: 0, facing: 0, stepPhase: 0, moving: false };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let compassAccuracy = Number(accuracySlider.value) / 100;
  const obstacles = [
    { x: 302, y: 207, radius: 22, type: "tree", beginner: true },
    { x: 356, y: 172, radius: 18, type: "tree", beginner: true },
    { x: 388, y: 213, radius: 15, type: "tree", beginner: true },
    { x: 278, y: 257, radius: 19, type: "tree" },
    { x: 324, y: 237, radius: 16, type: "tree" },
    { x: 613, y: 186, radius: 21, type: "tree", beginner: true },
    { x: 679, y: 229, radius: 19, type: "tree" },
    { x: 644, y: 151, radius: 18, type: "tree", beginner: true },
    { x: 721, y: 189, radius: 17, type: "tree" },
    { x: 749, y: 252, radius: 21, type: "tree" },
    { x: 180, y: 345, radius: 18, type: "tree" },
    { x: 351, y: 394, radius: 17, type: "tree" },
    { x: 286, y: 405, radius: 17, type: "tree" },
    { x: 391, y: 419, radius: 19, type: "tree" },
    { x: 616, y: 370, radius: 20, type: "tree", beginner: true },
    { x: 710, y: 346, radius: 18, type: "tree", beginner: true },
    { x: 665, y: 414, radius: 18, type: "tree" },
    { x: 749, y: 389, radius: 21, type: "tree" },
    { x: 471, y: 175, radius: 14, type: "rock" },
    { x: 527, y: 407, radius: 16, type: "rock", beginner: true },
    { x: 555, y: 263, radius: 13, type: "rock" },
    { x: 416, y: 278, radius: 12, type: "rock" },
    { x: 204, y: 274, radius: 17, type: "rock" },
    { x: 448, y: 440, radius: 13, type: "rock", beginner: true },
    { x: 772, y: 305, radius: 18, type: "rock" },
    { x: 585, y: 430, radius: 15, type: "rock" },
    { x: 515, y: 198, radius: 31, type: "ruins", beginner: true },
    { x: 693, y: 286, radius: 23, type: "ruins" },
    { x: 515, y: 198, radius: 10, type: "cache", beginner: true },
    { x: 693, y: 286, radius: 9, type: "cache" },
  ];
  const openWatersObstacles = [
    { x: 160, y: 185, radius: 19, type: "tree" },
    { x: 204, y: 145, radius: 21, type: "tree" },
    { x: 258, y: 168, radius: 18, type: "tree" },
    { x: 324, y: 126, radius: 21, type: "tree" },
    { x: 384, y: 144, radius: 17, type: "tree" },
    { x: 442, y: 111, radius: 19, type: "tree" },
    { x: 505, y: 129, radius: 22, type: "tree" },
    { x: 660, y: 104, radius: 21, type: "tree" },
    { x: 780, y: 185, radius: 20, type: "tree" },
    { x: 166, y: 373, radius: 23, type: "tree" },
    { x: 203, y: 420, radius: 21, type: "tree" },
    { x: 250, y: 466, radius: 22, type: "tree" },
    { x: 312, y: 472, radius: 19, type: "tree" },
    { x: 367, y: 458, radius: 20, type: "tree" },
    { x: 650, y: 461, radius: 22, type: "tree" },
    { x: 711, y: 450, radius: 24, type: "tree" },
    { x: 782, y: 420, radius: 22, type: "tree" },
    { x: 824, y: 365, radius: 18, type: "tree" },
    { x: 325, y: 270, radius: 14, type: "tree" },
    { x: 425, y: 237, radius: 14, type: "tree" },
    { x: 593, y: 232, radius: 17, type: "tree" },
    { x: 638, y: 250, radius: 18, type: "tree" },
    { x: 650, y: 200, radius: 15, type: "tree" },
    { x: 526, y: 461, radius: 17, type: "tree" },
    { x: 235, y: 224, radius: 29, type: "temple" },
    { x: 696, y: 147, radius: 27, type: "temple" },
    { x: 250, y: 294, radius: 22, type: "hazard" },
    { x: 528, y: 354, radius: 24, type: "hazard" },
    { x: 716, y: 331, radius: 24, type: "hazard" },
  ];
  const deepIslandObstacles = [
    { x: 445, y: 122, radius: 23, type: "temple" },
    { x: 625, y: 250, radius: 23, type: "temple" },
    { ...FINAL_PUZZLE_CHAMBER, radius: 18, type: "chamber" },
    { x: 250, y: 112, radius: 11, type: "waterfall" },
    { x: 250, y: 132, radius: 11, type: "waterfall" },
    { x: 250, y: 152, radius: 11, type: "waterfall" },
    { x: 250, y: 172, radius: 11, type: "waterfall" },
    { x: 250, y: 192, radius: 11, type: "waterfall" },
  ];
  const movingHazardRoutes = [
    { type: "enemy", radius: 12, from: { x: 300, y: 350 }, to: { x: 350, y: 350 }, period: 3500 },
    { type: "enemy", radius: 12, from: { x: 590, y: 310 }, to: { x: 650, y: 310 }, period: 4200, offset: 0.37 },
    { type: "enemy", radius: 12, from: { x: 375, y: 365 }, to: { x: 420, y: 365 }, period: 2900, offset: 0.63 },
    { type: "trap", radius: 14, from: { x: 450, y: 265 }, to: { x: 500, y: 265 }, period: 2500, offset: 0.52 },
    { type: "trap", radius: 14, from: { x: 500, y: 310 }, to: { x: 545, y: 310 }, period: 3000, offset: 0.21 },
    { type: "vent", radius: 14, x: 455, y: 390, period: 5200, offset: 0.16 },
  ];
  const clues = [
    { x: 370, y: 319, radius: 9, targetIndex: 0, clueNumber: 1, requires: [], collected: false },
    { x: 579, y: 307, radius: 9, targetIndex: 0, clueNumber: 2, requires: [0, 2], collected: false },
    { x: 310, y: 300, radius: 9, targetIndex: 1, clueNumber: 1, requires: [], collected: false },
    { x: 635, y: 330, radius: 9, targetIndex: 1, clueNumber: 2, requires: [0, 2], collected: false },
    {
      x: 342, y: 360, radius: 9, targetIndex: 0, clueNumber: 3, requires: [1, 3],
      puzzleHint: "The sun rune must be set before the tide rune.", collected: false,
    },
    {
      x: 690, y: 380, radius: 9, targetIndex: 1, clueNumber: 3, requires: [1, 3],
      puzzleHint: "The root rune comes after the tide.", collected: false,
    },
  ];

  let treasures = [{ x: 700, y: 315, found: false, revealed: false }];
  let found = false;
  let previousTime = 0;
  let lastReadoutTime = 0;
  let animationFrame = 0;
  let selectedLevel = 0;
  let activeObstacles = obstacles.filter((obstacle) => obstacle.beginner);
  let activeDynamicObstacles = [];
  let hazardNoticeUntil = 0;
  let hazardNoticeText = "";
  let lastHazardContactTime = -Infinity;
  let hazardSlowUntil = 0;
  let levelTwoUnlocked = false;
  let levelThreeUnlocked = false;
  let finalVictoryAchieved = false;
  let soundEnabled = true;
  let audioContext = null;
  let rewardPoints = 0;
  let searchAwardPoints = 0;
  let timeBonusPoints = 0;
  let discoveryTime = 0;
  let discoveryPosition = { x: 700, y: 315 };
  let discoveryTargetIndex = 0;
  let revealNoticeUntil = 0;
  let revealNoticeText = "";
  let revealNoticeTargetIndex = -1;
  let finalPuzzleSolved = false;
  let finalPuzzleProgress = 0;
  let finalPuzzleNoticeUntil = 0;
  let finalPuzzleNoticeText = "";
  let finalPuzzleControlVisible = false;
  let lost = false;
  let timerStartedAt = 0;
  let displayedElapsedSeconds = 0;
  let cluesFound = 0;
  let targetCluesFound = [0, 0];
  let clueMessage = "";
  let clueNoticeUntil = 0;
  let mousePath = [];
  let mouseDestination = null;

  try {
    levelTwoUnlocked = window.localStorage.getItem(LEVEL_TWO_UNLOCK_KEY) === "true";
    finalVictoryAchieved = window.localStorage.getItem(FINAL_VICTORY_KEY) === "true";
    const savedLevelThree = window.localStorage.getItem(LEVEL_THREE_UNLOCK_KEY) === "true";
    const savedProgressVersion = window.localStorage.getItem(PROGRESS_VERSION_KEY);
    const legacyProgress = savedProgressVersion !== PROGRESS_VERSION;
    levelThreeUnlocked = savedLevelThree || finalVictoryAchieved || (legacyProgress && levelTwoUnlocked);
    if (levelThreeUnlocked) levelTwoUnlocked = true;
    if (legacyProgress) {
      window.localStorage.setItem(PROGRESS_VERSION_KEY, PROGRESS_VERSION);
      if (levelThreeUnlocked) window.localStorage.setItem(LEVEL_THREE_UNLOCK_KEY, "true");
    }
    const savedScore = window.localStorage.getItem(TOTAL_SCORE_KEY);
    if (savedScore !== null) {
      const parsedScore = Number(savedScore);
      if (Number.isSafeInteger(parsedScore) && parsedScore >= 0) {
        rewardPoints = parsedScore;
      } else {
        console.error("Saved expedition score is invalid and was ignored.");
      }
    }
    const savedLevel = window.localStorage.getItem(SELECTED_LEVEL_KEY);
    if (savedLevel !== null) {
      const parsedLevel = Number(savedLevel);
      if (Number.isInteger(parsedLevel) && parsedLevel >= 0 && parsedLevel < levels.length) {
        selectedLevel = isLevelUnlocked(parsedLevel) ? parsedLevel : 0;
      } else {
        console.error("Saved level selection is invalid and was ignored.");
      }
    }
  } catch (error) {
    console.error("Could not load saved expedition progress.", error);
  }
  scoreValue.textContent = rewardPoints.toLocaleString();
  levelLabel.textContent = levels[selectedLevel].name.toUpperCase();

  function isOnIsland(x, y, padding = PLAYER_RADIUS) {
    const dx = (x - ISLAND.x) / (ISLAND.radiusX - padding);
    const dy = (y - ISLAND.y) / (ISLAND.radiusY - padding);
    return dx * dx + dy * dy <= 1;
  }

  function canStandAt(x, y) {
    return isOnIsland(x, y) && !getBlockingObstacleAt(x, y);
  }

  function getBlockingObstacleAt(x, y) {
    return activeObstacles.find((obstacle) =>
      obstacle.active !== false &&
      Math.hypot(x - obstacle.x, y - obstacle.y) < obstacle.radius + PLAYER_RADIUS,
    );
  }

  function updateDynamicObstacles(time) {
    activeDynamicObstacles.forEach((obstacle) => {
      const route = obstacle.route;
      if (obstacle.type === "vent") {
        const phase = ((time / route.period + route.offset) % 1 + 1) % 1;
        obstacle.active = reducedMotion || (phase > 0.24 && phase < 0.62);
        obstacle.phase = phase;
        return;
      }

      if (reducedMotion) {
        obstacle.x = (route.from.x + route.to.x) / 2;
        obstacle.y = (route.from.y + route.to.y) / 2;
        obstacle.heading = 1;
        obstacle.phase = 0.5;
        return;
      }
      const cycle = ((time / route.period + (route.offset || 0)) % 2 + 2) % 2;
      const progress = cycle <= 1 ? cycle : 2 - cycle;
      const previousX = obstacle.x;
      obstacle.x = route.from.x + (route.to.x - route.from.x) * progress;
      obstacle.y = route.from.y + (route.to.y - route.from.y) * progress;
      obstacle.heading = obstacle.x >= previousX ? 1 : -1;
      obstacle.phase = progress;
    });
  }

  function reportHazardContact(obstacle, time) {
    if (!obstacle || !activeDynamicObstacles.includes(obstacle)) return;
    if (time - lastHazardContactTime < 900) return;
    lastHazardContactTime = time;
    hazardSlowUntil = Math.max(
      hazardSlowUntil,
      time + (obstacle.type === "trap" ? 1300 : obstacle.type === "enemy" ? 950 : 700),
    );
    clearMouseCourse();
    hazardNoticeUntil = time + 1200;
    hazardNoticeText = obstacle.type === "enemy"
      ? "A fast sentinel knocks you off balance. Your next move is slower."
      : obstacle.type === "trap"
        ? "Spike trap hit. You're staggered; wait or find another route."
        : "Steam vent active. Keep clear until it cools.";
    navigationHint.textContent = obstacle.type === "enemy"
      ? "FAST SENTINEL · ROUTE BLOCKED · RECHART"
      : obstacle.type === "trap"
        ? "SPIKE TRAP · STAGGERED · RECHART"
        : "STEAM VENT ACTIVE · KEEP CLEAR";
    statusText.textContent = hazardNoticeText;
    playTone(196, 0.16, "triangle", 0.03);
  }

  function resolveDynamicCollision(time) {
    const obstacle = activeDynamicObstacles.find((hazard) =>
      hazard.active !== false &&
      Math.hypot(player.x - hazard.x, player.y - hazard.y) < hazard.radius + PLAYER_RADIUS,
    );
    if (!obstacle) return;

    reportHazardContact(obstacle, time);
    player.vx = 0;
    player.vy = 0;
    player.moving = false;

    const dx = player.x - obstacle.x;
    const dy = player.y - obstacle.y;
    const angle = Math.atan2(dy, dx);
    const pushDistance = obstacle.radius + PLAYER_RADIUS + 1;
    for (let direction = 0; direction < 8; direction += 1) {
      const candidateAngle = angle + direction * Math.PI / 4;
      const candidateX = obstacle.x + Math.cos(candidateAngle) * pushDistance;
      const candidateY = obstacle.y + Math.sin(candidateAngle) * pushDistance;
      if (!canStandAt(candidateX, candidateY)) continue;
      player.x = candidateX;
      player.y = candidateY;
      return;
    }
  }

  function approach(value, target, amount) {
    if (value < target) return Math.min(value + amount, target);
    return Math.max(value - amount, target);
  }

  function pathNode(id) {
    const column = id % PATH_COLUMNS;
    const row = Math.floor(id / PATH_COLUMNS);
    return {
      id,
      column,
      row,
      x: (column + 0.5) * PATH_GRID,
      y: (row + 0.5) * PATH_GRID,
    };
  }

  function hasClearPath(start, end) {
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    const steps = Math.ceil(distance / (PLAYER_RADIUS * 0.65));
    for (let step = 1; step < steps; step += 1) {
      const fraction = step / steps;
      const x = start.x + (end.x - start.x) * fraction;
      const y = start.y + (end.y - start.y) * fraction;
      if (!canStandAt(x, y)) return false;
    }
    return true;
  }

  function nearestWalkableNode(x, y, maxDistance, segmentStart = null) {
    const destination = { x, y };
    let nearest = null;
    let nearestDistance = maxDistance;
    const nodeCount = PATH_COLUMNS * PATH_ROWS;
    for (let id = 0; id < nodeCount; id += 1) {
      const node = pathNode(id);
      const distance = Math.hypot(node.x - x, node.y - y);
      if (distance >= nearestDistance || !canStandAt(node.x, node.y)) continue;
      if (segmentStart && !hasClearPath(segmentStart, node)) continue;
      nearest = node;
      nearestDistance = distance;
    }
    return nearest;
  }

  function findMousePath(destination) {
    const start = nearestWalkableNode(player.x, player.y, 100, player);
    const end = nearestWalkableNode(destination.x, destination.y, 120);
    if (!start || !end) return null;

    const totalNodes = PATH_COLUMNS * PATH_ROWS;
    const parents = new Int32Array(totalNodes);
    parents.fill(-1);
    const queue = new Int32Array(totalNodes);
    let head = 0;
    let tail = 0;
    queue[tail++] = start.id;
    parents[start.id] = start.id;

    while (head < tail && parents[end.id] === -1) {
      const current = pathNode(queue[head++]);
      for (const [stepX, stepY] of PATH_DIRECTIONS) {
        const column = current.column + stepX;
        const row = current.row + stepY;
        if (column < 0 || column >= PATH_COLUMNS || row < 0 || row >= PATH_ROWS) continue;
        const nextId = row * PATH_COLUMNS + column;
        if (parents[nextId] !== -1) continue;
        const next = pathNode(nextId);
        if (!canStandAt(next.x, next.y)) continue;
        if (
          stepX !== 0 &&
          stepY !== 0 &&
          (!canStandAt(current.x + stepX * PATH_GRID, current.y) ||
            !canStandAt(current.x, current.y + stepY * PATH_GRID))
        ) {
          continue;
        }
        parents[nextId] = current.id;
        queue[tail++] = nextId;
      }
    }

    if (parents[end.id] === -1) return null;
    const route = [];
    for (let id = end.id; id !== start.id; id = parents[id]) route.push(pathNode(id));
    route.push(start);
    route.reverse();

    const simplified = [route[0]];
    let anchor = 0;
    while (anchor < route.length - 1) {
      let next = route.length - 1;
      while (next > anchor + 1 && !hasClearPath(route[anchor], route[next])) next -= 1;
      simplified.push(route[next]);
      anchor = next;
    }

    const finalNode = simplified[simplified.length - 1];
    if (canStandAt(destination.x, destination.y) && hasClearPath(finalNode, destination)) {
      simplified.push(destination);
    }
    return simplified;
  }

  function defaultNavigationHint() {
    if (selectedLevel === 1) return "CLICK TO MOVE · AVOID BOGS, TRAPS & PATROLS";
    if (selectedLevel > 1) return "CLICK TO MOVE · AVOID PATROLS & TRAPS";
    return cluesFound < levels[selectedLevel].clueCount
      ? "COLLECT CLUES · CLICK TO MOVE"
      : "FOLLOW THE COMPASS · CLICK TO MOVE";
  }

  function activeClues() {
    return clues.slice(0, levels[selectedLevel].clueCount);
  }

  function isClueAvailable(clue) {
    return selectedLevel === 0 || clue.requires.every((clueIndex) => clues[clueIndex].collected);
  }

  function isClueVisible(clue) {
    return isClueAvailable(clue) &&
      (selectedLevel !== 0 || Math.hypot(player.x - clue.x, player.y - clue.y) <= 50);
  }

  function clearMouseCourse(message = defaultNavigationHint()) {
    mousePath = [];
    mouseDestination = null;
    navigationHint.textContent = message;
  }

  function effectiveCompassAccuracy(targetIndex = 0) {
    return Math.min(1, compassAccuracy + targetCluesFound[targetIndex] * 0.1);
  }

  function updateClueHud() {
    const level = levels[selectedLevel];
    const effectiveAccuracies = Array.from(
      { length: level.treasureCount },
      (_, targetIndex) => Math.round(effectiveCompassAccuracy(targetIndex) * 100),
    );
    accuracyValue.textContent = level.treasureCount > 1
      ? `${effectiveAccuracies[0]}% / ${effectiveAccuracies[1]}%`
      : `${effectiveAccuracies[0]}%`;
    accuracySlider.setAttribute(
      "aria-valuetext",
      level.treasureCount > 1
        ? `${accuracySlider.value}% selected; target A ${effectiveAccuracies[0]}%, target B ${effectiveAccuracies[1]}% effective`
        : `${accuracySlider.value}% selected, ${effectiveAccuracies[0]}% effective`,
    );
    clueProgress.textContent = `ANCIENT CLUES ${cluesFound} / ${level.clueCount}`;
  }

  function canOpenFinalPuzzle() {
    return selectedLevel === 2 &&
      cluesFound === levels[2].clueCount &&
      !finalPuzzleSolved &&
      !found &&
      !lost &&
      Math.hypot(player.x - FINAL_PUZZLE_CHAMBER.x, player.y - FINAL_PUZZLE_CHAMBER.y) <= FINAL_PUZZLE_RANGE;
  }

  function updateFinalPuzzleControl() {
    const available = canOpenFinalPuzzle();
    puzzleInteractButton.hidden = !available;
    puzzleInteractButton.disabled = !available;
    puzzleInteractButton.textContent = finalPuzzleProgress
      ? `Continue rune lock · ${finalPuzzleProgress}/${FINAL_RUNE_SEQUENCE.length}`
      : "Open the final rune lock";
    if (available && !finalPuzzleControlVisible) {
      navigationHint.textContent = "SEALED CHAMBER NEARBY · PRESS E OR OPEN THE RUNE LOCK";
    } else if (!available && finalPuzzleControlVisible) {
      navigationHint.textContent = defaultNavigationHint();
    }
    finalPuzzleControlVisible = available;
  }

  function updateObjectiveHud() {
    if (lost) {
      objectiveText.textContent = "TIME UP · Restart to try again";
    } else     if (found) {
      objectiveText.textContent = levels[selectedLevel].treasureCount > 1
        ? "EXPEDITION COMPLETE · BOTH TREASURES RECOVERED"
        : "EXPEDITION COMPLETE · TREASURE RECOVERED";
    } else if (selectedLevel === 0) {
      const objectives = [
        "STEP 1 · Main trail to hidden clue one",
        "STEP 2 · Main trail to hidden clue two",
        "FINAL · Follow compass bearing to treasure",
      ];
      objectiveText.textContent = objectives[cluesFound];
    } else if (selectedLevel === 2 && !finalPuzzleSolved) {
      const recovered = treasures.filter((treasure) => treasure.found).length;
      const puzzleStage = cluesFound < levels[2].clueCount
        ? `CLUES ${cluesFound}/${levels[2].clueCount}`
        : `RUNE LOCK ${finalPuzzleProgress}/${FINAL_RUNE_SEQUENCE.length}`;
      objectiveText.textContent = `${puzzleStage} · TARGETS ${recovered}/${levels[2].treasureCount}`;
    } else if (levels[selectedLevel].treasureCount > 1) {
      const recovered = treasures.filter((treasure) => treasure.found).length;
      const cluesPerTreasure = levels[selectedLevel].cluesPerTreasure;
      objectiveText.textContent = `TARGETS ${recovered}/2 · A ${targetCluesFound[0]}/${cluesPerTreasure} · B ${targetCluesFound[1]}/${cluesPerTreasure}`;
    } else if (cluesFound < levels[selectedLevel].clueCount) {
      objectiveText.textContent = `COLLECT CLUES · ${cluesFound}/${levels[selectedLevel].clueCount}`;
    } else {
      objectiveText.textContent = "FOLLOW COMPASS · FIND THE TREASURE";
    }
  }

  function formatElapsedTime(elapsedSeconds) {
    const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
    const seconds = String(elapsedSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function renderTimer(elapsedSeconds) {
    timerValue.textContent = formatElapsedTime(elapsedSeconds);
    const timeLimitSeconds = levels[selectedLevel].timeLimitSeconds;
    timerValue.classList.toggle(
      "is-urgent",
      timeLimitSeconds !== null && elapsedSeconds >= timeLimitSeconds - 60,
    );
  }

  function updateTimer(time) {
    if (found || lost || !timerStartedAt) return;
    const elapsedSeconds = Math.max(0, Math.floor((time - timerStartedAt) / 1000));
    const timeLimitSeconds = levels[selectedLevel].timeLimitSeconds;
    if (timeLimitSeconds !== null && elapsedSeconds >= timeLimitSeconds) {
      displayedElapsedSeconds = timeLimitSeconds;
      renderTimer(displayedElapsedSeconds);
      loseSearch();
      return;
    }
    if (elapsedSeconds === displayedElapsedSeconds) return;
    displayedElapsedSeconds = elapsedSeconds;
    renderTimer(elapsedSeconds);
  }

  function loseSearch() {
    if (found || lost) return;
    lost = true;
    const levelName = levels[selectedLevel].name;
    player.vx = 0;
    player.vy = 0;
    player.moving = false;
    keys.clear();
    clearMouseCourse(`TIME UP · RESTART ${levelName.toUpperCase()}`);
    statusText.textContent = `Time is up. Restart ${levelName} and try again.`;
    levelIndicator.textContent = `${levelName.toUpperCase()} · TIME EXPIRED`;
    resetButton.innerHTML = `<span aria-hidden="true">↻</span> Restart ${levelName}`;
    playTone(247, 0.18, "triangle", 0.03);
    playTone(185, 0.24, "sine", 0.025);
    updateObjectiveHud();
    openDialog("timeUp");
  }

  function getSearchEstimate(targetIndex) {
    const cluesForTarget = targetCluesFound[targetIndex];
    if (cluesForTarget === 0) return null;
    const treasure = treasures[targetIndex];
    const offsets = levels[selectedLevel].cluesPerTreasure === 2 ? [0, 34, 5] : [0, 52, 25, 7];
    const radii = levels[selectedLevel].cluesPerTreasure === 2 ? [0, 74, 23] : [0, 100, 56, 27];
    const towardCenter = Math.atan2(ISLAND.y - treasure.y, ISLAND.x - treasure.x) + 0.32;
    return {
      x: Math.max(12, Math.min(WORLD.width - 12, treasure.x + Math.cos(towardCenter) * offsets[cluesForTarget])),
      y: Math.max(12, Math.min(WORLD.height - 12, treasure.y + Math.sin(towardCenter) * offsets[cluesForTarget])),
      radius: radii[cluesForTarget],
    };
  }

  function drawTreasureSearchArea(time) {
    for (let targetIndex = 0; targetIndex < treasures.length; targetIndex += 1) {
      const estimate = getSearchEstimate(targetIndex);
      if (!estimate || treasures[targetIndex].found) continue;
      const pulse = reducedMotion ? 0 : Math.sin(time * 0.0025 + targetIndex) * 2;
      const centerColor = targetIndex === 0 ? "rgb(238 196 108 / 20%)" : "rgb(104 183 177 / 22%)";
      const edgeColor = targetIndex === 0 ? "rgb(238 196 108 / 10%)" : "rgb(104 183 177 / 11%)";
      const lineColor = targetIndex === 0 ? "rgb(185 112 63 / 78%)" : "rgb(52 124 126 / 82%)";
      context.save();
      context.globalAlpha = 0.72;
      const area = context.createRadialGradient(estimate.x, estimate.y, 2, estimate.x, estimate.y, estimate.radius + pulse);
      area.addColorStop(0, centerColor);
      area.addColorStop(0.75, edgeColor);
      area.addColorStop(1, targetIndex === 0 ? "rgb(238 196 108 / 0%)" : "rgb(104 183 177 / 0%)");
      context.fillStyle = area;
      context.beginPath();
      context.arc(estimate.x, estimate.y, estimate.radius + pulse, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = lineColor;
      context.lineWidth = 1.4;
      context.setLineDash([5, 5]);
      context.lineDashOffset = reducedMotion ? 0 : -time * 0.009;
      context.beginPath();
      context.arc(estimate.x, estimate.y, estimate.radius + pulse, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.strokeStyle = "rgb(255 244 211 / 82%)";
      context.lineWidth = 1;
      for (let tick = 0; tick < 4; tick += 1) {
        const angle = tick * Math.PI / 2;
        const innerRadius = estimate.radius - 5;
        const outerRadius = estimate.radius + 4;
        context.beginPath();
        context.moveTo(estimate.x + Math.cos(angle) * innerRadius, estimate.y + Math.sin(angle) * innerRadius);
        context.lineTo(estimate.x + Math.cos(angle) * outerRadius, estimate.y + Math.sin(angle) * outerRadius);
        context.stroke();
      }
      context.restore();
    }
  }

  function drawClue(clue, time) {
    const bob = reducedMotion ? 0 : Math.sin(time * 0.002 + clue.x) * 1.3;
    const pulse = reducedMotion ? 0 : Math.sin(time * 0.003 + clue.y) * 2;
    const secondaryTarget = levels[selectedLevel].treasureCount > 1 && clue.targetIndex === 1;
    context.save();
    context.translate(clue.x, clue.y + bob);

    const glow = context.createRadialGradient(0, 0, 1, 0, 0, 24 + pulse);
    glow.addColorStop(0, secondaryTarget ? "rgb(134 219 211 / 43%)" : "rgb(255 233 163 / 43%)");
    glow.addColorStop(1, secondaryTarget ? "rgb(134 219 211 / 0%)" : "rgb(255 233 163 / 0%)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(0, 0, 24 + pulse, 0, Math.PI * 2);
    context.fill();

    context.rotate(-0.14);
    context.fillStyle = "rgb(58 53 39 / 22%)";
    context.beginPath();
    context.ellipse(1, 8, 11, 4, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ad8750";
    context.beginPath();
    context.roundRect(-8, -8, 16, 17, 3);
    context.fill();
    context.fillStyle = "#efe0b8";
    context.beginPath();
    context.roundRect(-6, -7, 12, 14, 2);
    context.fill();
    context.strokeStyle = "#9d7442";
    context.lineWidth = 0.8;
    context.beginPath();
    context.moveTo(-3.5, -3);
    context.lineTo(3.5, -3);
    context.moveTo(-3.5, 0);
    context.lineTo(3.5, 0);
    context.moveTo(-3.5, 3);
    context.lineTo(1, 3);
    context.stroke();
    context.fillStyle = "#bd6a42";
    context.beginPath();
    context.arc(0, 5.5, 1.7, 0, Math.PI * 2);
    context.fill();

    context.restore();
  }

  function drawClueNetwork(time) {
    if (selectedLevel === 0) return;
    activeClues().forEach((clue) => {
      if (clue.collected || !isClueAvailable(clue) || clue.requires.length === 0) return;
      clue.requires.forEach((sourceIndex) => {
        const source = clues[sourceIndex];
        const midpointX = (source.x + clue.x) / 2;
        const midpointY = (source.y + clue.y) / 2;
        context.save();
        context.globalAlpha = reducedMotion ? 0.32 : 0.24 + (Math.sin(time * 0.004) + 1) * 0.1;
        context.strokeStyle = clue.targetIndex === 0
          ? "rgb(238 196 108 / 82%)"
          : "rgb(104 183 177 / 86%)";
        context.lineWidth = 1.7;
        context.setLineDash([3, 6]);
        context.lineDashOffset = reducedMotion ? 0 : -time * 0.012;
        context.beginPath();
        context.moveTo(source.x, source.y);
        context.quadraticCurveTo(midpointX, midpointY - 10, clue.x, clue.y);
        context.stroke();
        context.restore();
      });
    });
  }

  function collectNearbyClues(time) {
    let collected = false;
    let lastCollectedTarget = 0;
    let lastCollectedClue = null;
    const collectibleClues = activeClues().filter((clue) => !clue.collected && isClueVisible(clue));
    collectibleClues.forEach((clue) => {
      if (clue.collected || Math.hypot(player.x - clue.x, player.y - clue.y) > PLAYER_RADIUS + clue.radius + 3) return;
      clue.collected = true;
      cluesFound += 1;
      targetCluesFound[clue.targetIndex] += 1;
      lastCollectedTarget = clue.targetIndex;
      lastCollectedClue = clue;
      collected = true;
    });
    if (!collected) return false;

    if (selectedLevel === 0) {
      clueMessage = cluesFound === 1
        ? "Step one complete. Follow the main trail to uncover the second clue."
        : "Step two complete. Your compass points to the treasure search area.";
    } else {
      const targetLabel = lastCollectedTarget === 0 ? "A" : "B";
      const clueIndex = clues.indexOf(lastCollectedClue);
      const linkedClues = activeClues().filter((clue) =>
        !clue.collected && clue.requires.includes(clueIndex) && isClueAvailable(clue),
      );
      const linkMessage = linkedClues.length > 1
        ? " The shared trail reveals the next clues for both targets."
        : linkedClues.length === 1
          ? ` The link reveals Target ${linkedClues[0].targetIndex === 0 ? "A" : "B"} clue ${linkedClues[0].clueNumber}.`
        : "";
      const puzzleHint = lastCollectedClue.puzzleHint
        ? ` Chamber fragment: ${lastCollectedClue.puzzleHint}`
        : "";
      clueMessage =
        `Target ${targetLabel} clue ${lastCollectedClue.clueNumber} found. Its bearing sharpens and search area narrows.` +
        `${linkMessage}${puzzleHint}`;
      navigationHint.textContent =
        `CLUE FOUND · ${cluesFound} OF ${levels[selectedLevel].clueCount}${linkedClues.length ? " · LINK REVEALED" : ""}`;
    }
    clueNoticeUntil = time + 2800;
    updateClueHud();
    updateObjectiveHud();
    if (selectedLevel === 0) {
      navigationHint.textContent = `CLUE FOUND · ${cluesFound} OF ${levels[selectedLevel].clueCount}`;
    }
    playTone(720 + cluesFound * 90, 0.18);
    if (selectedLevel === 1) playTone(1080 + cluesFound * 60, 0.12, "triangle", 0.022);
    updateReadout(time);
    return true;
  }

  function setMouseCourse(x, y) {
    keys.clear();
    if (!isOnIsland(x, y)) {
      clearMouseCourse("CHOOSE A SPOT ON THE ISLAND");
      return;
    }

    const route = findMousePath({ x, y });
    if (!route) {
      clearMouseCourse("NO CLEAR ROUTE — CLICK ANOTHER SPOT");
      return;
    }
    mousePath = route;
    mouseDestination = route[route.length - 1];
    navigationHint.textContent = "COURSE CHARTED · FOLLOW THE GOLD TRAIL";
  }

  function drawMouseCourse(time) {
    if (mousePath.length === 0) {
      if (!mouseDestination) return;
      context.save();
      context.strokeStyle = "rgb(238 196 108 / 80%)";
      context.lineWidth = 1.7;
      context.beginPath();
      context.arc(mouseDestination.x, mouseDestination.y, 7, 0, Math.PI * 2);
      context.stroke();
      context.restore();
      return;
    }

    context.save();
    context.beginPath();
    context.moveTo(player.x, player.y);
    mousePath.forEach((point) => context.lineTo(point.x, point.y));
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "rgb(255 244 211 / 65%)";
    context.lineWidth = 5;
    context.stroke();
    context.strokeStyle = "#c77842";
    context.lineWidth = 2;
    context.setLineDash([5, 5]);
    context.lineDashOffset = reducedMotion ? 0 : -time * 0.012;
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = "#fff0b9";
    context.beginPath();
    context.arc(mouseDestination.x, mouseDestination.y, 7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#a96843";
    context.beginPath();
    context.arc(mouseDestination.x, mouseDestination.y, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function placeTreasures() {
    const { minDistance, maxDistance, treasureCount } = levels[selectedLevel];
    const candidates = [];
    for (let y = 45; y < WORLD.height - 20; y += 12) {
      for (let x = 45; x < WORLD.width - 20; x += 12) {
        const distance = Math.hypot(x - player.x, y - player.y);
        if (
          distance >= minDistance &&
          distance <= maxDistance &&
          isOnIsland(x, y, 30) &&
          activeObstacles.every((obstacle) => Math.hypot(x - obstacle.x, y - obstacle.y) >= obstacle.radius + PLAYER_RADIUS + 8) &&
          activeClues().every((clue) => Math.hypot(x - clue.x, y - clue.y) >= clue.radius + PLAYER_RADIUS + 24)
        ) {
          candidates.push({ x, y });
        }
      }
    }

    if (candidates.length === 0) {
      throw new Error(`No safe treasure locations for level "${levels[selectedLevel].name}".`);
    }
    for (let index = candidates.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]];
    }

    const reachableCandidates = [];
    for (const candidate of candidates) {
      if (!findMousePath(candidate)) continue;
      if (treasureCount === 1) {
        treasures = [{ ...candidate, found: false, revealed: false }];
        return;
      }
      const separatedCandidate = reachableCandidates.find((placed) =>
        Math.hypot(candidate.x - placed.x, candidate.y - placed.y) >= MIN_TARGET_SEPARATION,
      );
      if (separatedCandidate) {
        treasures = [
          { ...separatedCandidate, found: false, revealed: false },
          { ...candidate, found: false, revealed: false },
        ];
        return;
      }
      reachableCandidates.push(candidate);
    }
    throw new Error(
      `Could not place separated reachable treasures for level "${levels[selectedLevel].name}" ` +
      `(${reachableCandidates.length} reachable positions among ${candidates.length} safe positions).`,
    );
  }

  function startNewSearch() {
    const levelObstacles = selectedLevel === 0
      ? obstacles.filter((obstacle) => obstacle.beginner)
      : selectedLevel === 1
        ? [...obstacles, ...openWatersObstacles]
        : [...obstacles, ...deepIslandObstacles];
    activeDynamicObstacles = selectedLevel === 0
      ? []
      : movingHazardRoutes.map((route) => ({
        ...(route.from || { x: route.x, y: route.y }),
        radius: route.radius,
        type: route.type,
        route,
        active: true,
        phase: 0,
      }));
    activeObstacles = [...levelObstacles, ...activeDynamicObstacles];
    player.x = 435;
    player.y = 315;
    player.vx = 0;
    player.vy = 0;
    player.facing = 0;
    player.stepPhase = 0;
    player.moving = false;
    hazardNoticeUntil = 0;
    hazardNoticeText = "";
    lastHazardContactTime = -Infinity;
    hazardSlowUntil = 0;
    found = false;
    lost = false;
    discoveryTime = 0;
    discoveryPosition = { x: player.x, y: player.y };
    discoveryTargetIndex = 0;
    revealNoticeUntil = 0;
    revealNoticeText = "";
    revealNoticeTargetIndex = -1;
    finalPuzzleSolved = false;
    finalPuzzleProgress = 0;
    finalPuzzleNoticeUntil = 0;
    finalPuzzleNoticeText = "";
    finalPuzzleControlVisible = false;
    cluesFound = 0;
    targetCluesFound = [0, 0];
    searchAwardPoints = 0;
    timeBonusPoints = 0;
    clueMessage = "";
    clueNoticeUntil = 0;
    clues.forEach((clue) => {
      clue.collected = false;
    });
    timerStartedAt = performance.now();
    displayedElapsedSeconds = 0;
    renderTimer(0);
    scoreAward.textContent = "";
    scoreValue.textContent = rewardPoints.toLocaleString();
    keys.clear();
    clearMouseCourse();
    updateDynamicObstacles(performance.now());
    placeTreasures();
    updateClueHud();
    updateObjectiveHud();
    updateFinalPuzzleControl();
    statusText.textContent = "Find your bearings, explorer.";
    resetButton.innerHTML = '<span aria-hidden="true">↻</span> Start a new search';
    const level = levels[selectedLevel];
    levelIndicator.textContent = level.timeLimitSeconds === null
      ? `${level.name.toUpperCase()} · EXPEDITION IN PROGRESS`
      : `${level.name.toUpperCase()} · ${level.timeLimitSeconds / 60}-MINUTE CHALLENGE`;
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

  function drawOcean(time) {
    const water = context.createLinearGradient(0, 0, WORLD.width, WORLD.height);
    water.addColorStop(0, "#9bbdbb");
    water.addColorStop(0.48, "#89b1b0");
    water.addColorStop(1, "#afc9be");
    context.fillStyle = water;
    context.fillRect(0, 0, WORLD.width, WORLD.height);

    const shoals = [
      { x: 115, y: 297, radiusX: 92, radiusY: 28 },
      { x: 822, y: 305, radiusX: 106, radiusY: 35 },
      { x: 485, y: 526, radiusX: 175, radiusY: 23 },
      { x: 452, y: 32, radiusX: 166, radiusY: 20 },
    ];
    shoals.forEach(({ x, y, radiusX, radiusY }) => {
      const reef = context.createRadialGradient(x, y, 2, x, y, radiusX);
      reef.addColorStop(0, "rgb(209 210 165 / 18%)");
      reef.addColorStop(1, "rgb(127 184 170 / 0%)");
      context.fillStyle = reef;
      context.beginPath();
      context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
      context.fill();
    });

    context.save();
    context.globalAlpha = 0.22;
    context.strokeStyle = "#eff0d9";
    context.lineWidth = 1.2;
    for (let row = 0; row < 12; row += 1) {
      for (let column = 0; column < 17; column += 1) {
        const x = 18 + column * 61 + (row % 2) * 26;
        const y = 16 + row * 47;
        const waveOffset = reducedMotion ? 0 : Math.sin(time * 0.0004 + row + column) * 3;
        context.beginPath();
        context.moveTo(x, y);
        context.bezierCurveTo(x + 8, y - 4 + waveOffset, x + 16, y + 4 + waveOffset, x + 23, y);
        context.stroke();
      }
    }
    context.globalAlpha = 0.28;
    context.fillStyle = "#f4efcf";
    for (let i = 0; i < 30; i += 1) {
      const x = (i * 181 + 54) % WORLD.width;
      const y = (i * 97 + 22) % WORLD.height;
      if (isOnIsland(x, y, -8)) continue;
      context.beginPath();
      context.ellipse(x, y, 1 + (i % 3), 0.7, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawIsland(time = 0) {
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
    const denseJungle = selectedLevel === 1;
    const deepKingdom = selectedLevel === 2;
    const animatedTrails = denseJungle || deepKingdom;
    grass.addColorStop(0, denseJungle ? "#9dab7d" : deepKingdom ? "#a59b76" : "#a9b88a");
    grass.addColorStop(0.65, denseJungle ? "#849a6e" : deepKingdom ? "#76856a" : "#94aa7d");
    grass.addColorStop(1, denseJungle ? "#6d8863" : deepKingdom ? "#485b4c" : "#819a70");
    context.fillStyle = grass;
    context.beginPath();
    context.ellipse(0, 0, ISLAND.radiusX, ISLAND.radiusY, 0, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.beginPath();
    context.ellipse(0, 0, ISLAND.radiusX, ISLAND.radiusY, 0, 0, Math.PI * 2);
    context.clip();

    const canopyShade = context.createLinearGradient(-230, -210, 240, 210);
    canopyShade.addColorStop(
      0,
      denseJungle ? "rgb(147 164 108 / 24%)" : deepKingdom ? "rgb(223 185 103 / 24%)" : "rgb(187 190 139 / 31%)",
    );
    canopyShade.addColorStop(0.5, "rgb(130 158 111 / 0%)");
    canopyShade.addColorStop(
      1,
      denseJungle ? "rgb(30 69 48 / 38%)" : deepKingdom ? "rgb(17 38 34 / 52%)" : "rgb(48 91 67 / 28%)",
    );
    context.fillStyle = canopyShade;
    context.fillRect(-420, -240, 840, 480);

    context.fillStyle = "rgb(68 111 78 / 17%)";
    context.beginPath();
    context.moveTo(-398, -85);
    context.bezierCurveTo(-312, -198, -198, -161, -113, -119);
    context.bezierCurveTo(-47, -85, 17, -155, 105, -136);
    context.bezierCurveTo(195, -116, 268, -182, 387, -94);
    context.lineTo(410, 6);
    context.bezierCurveTo(291, -53, 235, 9, 158, -24);
    context.bezierCurveTo(62, -65, -23, 27, -103, -12);
    context.bezierCurveTo(-209, -62, -310, -13, -405, 25);
    context.closePath();
    context.fill();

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
    context.globalAlpha = 0.2;
    context.fillStyle = "#496f50";
    for (let i = 0; i < 115; i += 1) {
      const x = ((i * 193.7) % 790) - 395;
      const y = ((i * 117.3) % 440) - 220;
      const size = 1 + (i % 3) * 0.45;
      context.beginPath();
      context.ellipse(x, y, size * 1.7, size, (i % 7) * 0.31, 0, Math.PI * 2);
      context.fill();
    }
    if (denseJungle) {
      context.globalAlpha = 1;
      context.fillStyle = "rgb(26 64 45 / 12%)";
      [
        [-300, -130, 100, 62],
        [-150, -150, 90, 55],
        [70, -183, 104, 50],
        [260, -95, 117, 75],
        [-285, 100, 115, 62],
        [170, 165, 105, 54],
        [328, 68, 78, 63],
      ].forEach(([x, y, radiusX, radiusY]) => {
        context.beginPath();
        context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        context.fill();
      });
    }
    context.restore();

    context.save();
    context.fillStyle = "rgb(249 235 192 / 57%)";
    for (let i = 0; i < 94; i += 1) {
      const angle = (i / 94) * Math.PI * 2;
      const variation = Math.sin(i * 12.8) * 5;
      const x = Math.cos(angle) * (424 + variation);
      const y = Math.sin(angle) * (251 + variation * 0.62);
      context.beginPath();
      context.ellipse(x, y, 1.4 + (i % 3) * 0.45, 0.85, angle, 0, Math.PI * 2);
      context.fill();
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
    context.strokeStyle = "rgb(248 236 200 / 68%)";
    context.lineWidth = 1.3;
    context.setLineDash([2, 8]);
    context.lineDashOffset = animatedTrails && !reducedMotion ? -time * 0.008 : 0;
    context.beginPath();
    context.moveTo(-365, 45);
    context.bezierCurveTo(-280, 5, -225, 80, -147, 22);
    context.bezierCurveTo(-70, -36, 10, 27, 84, 5);
    context.bezierCurveTo(185, -20, 225, -92, 346, -58);
    context.stroke();
    context.setLineDash([]);
    if (selectedLevel !== 0) {
      context.strokeStyle = "rgb(231 216 171 / 76%)";
      context.lineWidth = 10;
      context.beginPath();
      context.moveTo(-118, 211);
      context.bezierCurveTo(-105, 142, -18, 137, -7, 71);
      context.bezierCurveTo(0, 30, -28, -13, -5, -92);
      context.stroke();
      context.strokeStyle = "rgb(248 236 200 / 68%)";
      context.lineWidth = 1.3;
      context.setLineDash([2, 8]);
      context.lineDashOffset = animatedTrails && !reducedMotion ? -time * 0.008 : 0;
      context.beginPath();
      context.moveTo(-118, 211);
      context.bezierCurveTo(-105, 142, -18, 137, -7, 71);
      context.bezierCurveTo(0, 30, -28, -13, -5, -92);
      context.stroke();
      context.setLineDash([]);
    }
    if (denseJungle) {
      const drawJungleTrail = (route) => {
        context.strokeStyle = "rgb(231 216 171 / 76%)";
        context.lineWidth = 10;
        context.beginPath();
        route();
        context.stroke();
        context.strokeStyle = "rgb(248 236 200 / 68%)";
        context.lineWidth = 1.3;
        context.setLineDash([2, 8]);
        context.lineDashOffset = reducedMotion ? 0 : -time * 0.008;
        context.beginPath();
        route();
        context.stroke();
        context.setLineDash([]);
      };
      drawJungleTrail(() => {
        context.moveTo(-350, -88);
        context.bezierCurveTo(-274, -129, -235, -192, -154, -165);
        context.bezierCurveTo(-95, -143, -39, -116, 38, -137);
        context.bezierCurveTo(114, -160, 152, -126, 220, -145);
      });
      drawJungleTrail(() => {
        context.moveTo(-350, 115);
        context.bezierCurveTo(-270, 187, -193, 175, -136, 133);
        context.bezierCurveTo(-63, 80, -7, 168, 72, 160);
        context.bezierCurveTo(151, 152, 193, 102, 350, 108);
      });
      drawJungleTrail(() => {
        context.moveTo(-256, 126);
        context.bezierCurveTo(-184, 95, -146, 41, -59, 28);
        context.bezierCurveTo(26, 16, 41, 80, 106, 71);
        context.bezierCurveTo(173, 62, 225, 10, 338, -24);
      });
    }
    if (deepKingdom) {
      const drawRoyalTrail = (route) => {
        context.strokeStyle = "rgb(121 91 60 / 34%)";
        context.lineWidth = 12;
        context.beginPath();
        route();
        context.stroke();
        context.strokeStyle = "rgb(255 222 155 / 80%)";
        context.lineWidth = 1.5;
        context.setLineDash([2, 7]);
        context.lineDashOffset = reducedMotion ? 0 : -time * 0.01;
        context.beginPath();
        route();
        context.stroke();
        context.setLineDash([]);
      };
      drawRoyalTrail(() => {
        context.moveTo(-350, -114);
        context.bezierCurveTo(-266, -161, -166, -125, -35, -170);
      });
      drawRoyalTrail(() => {
        context.moveTo(352, -114);
        context.bezierCurveTo(270, -151, 229, -61, 145, -42);
      });
      drawRoyalTrail(() => {
        context.moveTo(-350, 122);
        context.bezierCurveTo(-231, 201, -132, 109, 40, 68);
      });
    }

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
    context.save();
    const denseJungle = selectedLevel === 1;
    context.fillStyle = "rgb(43 62 45 / 24%)";
    context.beginPath();
    context.ellipse(x + 3, y + radius * 0.62, radius * 1.22, radius * 0.66, -0.1, 0, Math.PI * 2);
    context.fill();

    const foliage = context.createRadialGradient(x - radius * 0.35, y - radius * 0.52, 2, x, y, radius * 1.35);
    foliage.addColorStop(0, denseJungle ? "#899b65" : "#a4ad75");
    foliage.addColorStop(0.42, denseJungle ? "#55784f" : "#6f8b5d");
    foliage.addColorStop(1, denseJungle ? "#244638" : "#365c49");
    context.fillStyle = foliage;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();

    const lobes = [
      [-0.42, -0.16, 0.53],
      [0.27, -0.35, 0.48],
      [0.45, 0.28, 0.42],
      [-0.22, 0.39, 0.48],
      [-0.48, 0.23, 0.35],
    ];
    lobes.forEach(([offsetX, offsetY, size], index) => {
      if (denseJungle) {
        context.fillStyle = index % 2 ? "rgb(37 77 53 / 72%)" : "rgb(111 139 79 / 66%)";
      } else {
        context.fillStyle = index % 2 ? "rgb(57 100 68 / 67%)" : "rgb(135 157 95 / 62%)";
      }
      context.beginPath();
      context.arc(x + offsetX * radius, y + offsetY * radius, radius * size, 0, Math.PI * 2);
      context.fill();
    });

    context.strokeStyle = denseJungle ? "rgb(174 194 128 / 52%)" : "rgb(221 219 164 / 59%)";
    context.lineWidth = Math.max(0.7, radius * 0.045);
    for (let frond = 0; frond < 8; frond += 1) {
      const angle = (frond / 8) * Math.PI * 2;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(
        x + Math.cos(angle) * radius * 0.48,
        y + Math.sin(angle) * radius * 0.48,
        x + Math.cos(angle) * radius * 0.82,
        y + Math.sin(angle) * radius * 0.82,
      );
      context.stroke();
    }

    context.fillStyle = "#d7bf7e";
    context.beginPath();
    context.arc(x - radius * 0.27, y - radius * 0.35, Math.max(1.4, radius * 0.12), 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawRock(x, y, radius) {
    context.save();
    context.fillStyle = "rgb(60 67 55 / 22%)";
    context.beginPath();
    context.ellipse(x + 2, y + 5, radius * 1.2, radius * 0.76, -0.18, 0, Math.PI * 2);
    context.fill();

    const stone = context.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
    stone.addColorStop(0, "#d0c5a6");
    stone.addColorStop(0.42, "#9d9b83");
    stone.addColorStop(1, "#666f63");
    context.fillStyle = stone;
    context.beginPath();
    context.moveTo(x - radius * 0.92, y - radius * 0.12);
    context.lineTo(x - radius * 0.63, y - radius * 0.68);
    context.lineTo(x - radius * 0.06, y - radius * 0.83);
    context.lineTo(x + radius * 0.61, y - radius * 0.48);
    context.lineTo(x + radius * 0.91, y + radius * 0.13);
    context.lineTo(x + radius * 0.46, y + radius * 0.7);
    context.lineTo(x - radius * 0.38, y + radius * 0.64);
    context.closePath();
    context.fill();

    context.strokeStyle = "rgb(239 229 200 / 68%)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x - radius * 0.57, y - radius * 0.49);
    context.lineTo(x - radius * 0.12, y - radius * 0.22);
    context.lineTo(x + radius * 0.18, y - radius * 0.48);
    context.moveTo(x + radius * 0.18, y - radius * 0.48);
    context.lineTo(x + radius * 0.61, y - radius * 0.34);
    context.stroke();

    context.fillStyle = "rgb(236 226 195 / 55%)";
    context.beginPath();
    context.ellipse(x - radius * 0.2, y - radius * 0.38, radius * 0.29, radius * 0.12, -0.18, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawRuins(x, y, radius) {
    context.save();
    context.translate(x, y);
    context.scale(radius / 31, radius / 31);

    context.fillStyle = "rgb(52 55 43 / 24%)";
    context.beginPath();
    context.ellipse(3, 8, 43, 31, -0.08, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#b79c71";
    context.beginPath();
    context.ellipse(0, 0, 42, 29, -0.08, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#d7c29a";
    context.beginPath();
    context.ellipse(0, -2, 37, 24, -0.08, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#84775e";
    context.beginPath();
    context.ellipse(0, 0, 25, 16, -0.08, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#a99772";
    context.beginPath();
    context.ellipse(0, -3, 19, 12, -0.08, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#736951";
    context.lineWidth = 7;
    context.lineCap = "square";
    [
      [-18, -14, -4, -14],
      [8, -14, 20, -12],
      [22, -7, 22, 3],
      [18, 12, 5, 13],
      [-7, 14, -20, 10],
      [-23, 4, -23, -6],
    ].forEach(([startX, startY, endX, endY]) => {
      context.beginPath();
      context.moveTo(startX, startY);
      context.lineTo(endX, endY);
      context.stroke();
    });

    const pillars = [[-21, -14], [20, -12], [-20, 11], [17, 12], [0, -17]];
    pillars.forEach(([pillarX, pillarY], index) => {
      context.fillStyle = "rgb(64 60 47 / 22%)";
      context.beginPath();
      context.ellipse(pillarX + 1.5, pillarY + 2, 6.2, 5.2, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = index % 2 ? "#a49270" : "#c7b38a";
      context.beginPath();
      context.arc(pillarX, pillarY, 5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgb(239 225 189 / 74%)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(pillarX - 0.7, pillarY - 0.7, 2.7, Math.PI, Math.PI * 1.8);
      context.stroke();
    });

    context.fillStyle = "#514c3e";
    context.beginPath();
    context.ellipse(0, 7, 6, 8, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgb(110 132 84 / 78%)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(-28, 19);
    context.quadraticCurveTo(-16, 13, -13, 20);
    context.moveTo(25, 13);
    context.quadraticCurveTo(18, 9, 15, 16);
    context.stroke();
    context.restore();
  }

  function drawTemple(x, y, radius) {
    context.save();
    const deepKingdom = selectedLevel === 2;
    context.translate(x, y);
    context.scale(radius / 29, radius / 29);

    context.fillStyle = "rgb(45 48 36 / 30%)";
    context.beginPath();
    context.ellipse(3, 7, 35, 28, -0.08, 0, Math.PI * 2);
    context.fill();

    const stone = context.createLinearGradient(-30, -25, 30, 25);
    stone.addColorStop(0, deepKingdom ? "#f1d18b" : "#e0c99a");
    stone.addColorStop(0.5, deepKingdom ? "#a98553" : "#b19a70");
    stone.addColorStop(1, deepKingdom ? "#514b3b" : "#716b50");
    context.fillStyle = stone;
    context.beginPath();
    context.moveTo(-29, -16);
    context.lineTo(-17, -25);
    context.lineTo(20, -24);
    context.lineTo(30, -13);
    context.lineTo(27, 18);
    context.lineTo(17, 26);
    context.lineTo(-22, 24);
    context.lineTo(-30, 13);
    context.closePath();
    context.fill();
    context.strokeStyle = "rgb(69 65 47 / 65%)";
    context.lineWidth = 1.5;
    context.stroke();

    context.fillStyle = deepKingdom ? "#86663f" : "#a18b65";
    context.fillRect(-21, -17, 42, 34);
    context.strokeStyle = deepKingdom ? "rgb(246 210 126 / 82%)" : "rgb(230 210 165 / 66%)";
    context.lineWidth = 1;
    context.strokeRect(-21, -17, 42, 34);

    context.fillStyle = deepKingdom ? "#574631" : "#59604a";
    context.beginPath();
    context.ellipse(0, 0, 11, 9, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = deepKingdom ? "#202d2b" : "#343f34";
    context.beginPath();
    context.ellipse(0, 1, 5, 7, 0, 0, Math.PI * 2);
    context.fill();
    if (deepKingdom) {
      const portalGlow = context.createRadialGradient(0, 1, 1, 0, 1, 10);
      portalGlow.addColorStop(0, "rgb(244 190 91 / 62%)");
      portalGlow.addColorStop(1, "rgb(244 190 91 / 0%)");
      context.fillStyle = portalGlow;
      context.beginPath();
      context.arc(0, 1, 10, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgb(251 224 151 / 86%)";
      context.lineWidth = 1.2;
      context.beginPath();
      context.moveTo(0, -23);
      context.lineTo(3, -19);
      context.lineTo(0, -15);
      context.lineTo(-3, -19);
      context.closePath();
      context.stroke();
    }

    [[-15, -11], [15, -11], [-15, 11], [15, 11]].forEach(([pillarX, pillarY], index) => {
      context.fillStyle = "rgb(49 48 38 / 26%)";
      context.beginPath();
      context.ellipse(pillarX + 1, pillarY + 2, 5.5, 4.8, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = index % 2 ? "#c9b184" : "#e0c99a";
      context.beginPath();
      context.arc(pillarX, pillarY, 4.8, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgb(244 227 187 / 72%)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(pillarX - 0.6, pillarY - 0.6, 2.5, Math.PI, Math.PI * 1.8);
      context.stroke();
    });

    context.strokeStyle = "rgb(81 72 51 / 66%)";
    context.lineWidth = 1;
    for (let step = 0; step < 4; step += 1) {
      const stairY = 19 + step * 2.5;
      context.beginPath();
      context.moveTo(-12 + step * 2, stairY);
      context.lineTo(12 - step * 2, stairY);
      context.stroke();
    }
    context.strokeStyle = "rgb(92 126 70 / 78%)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-27, 10);
    context.quadraticCurveTo(-19, 7, -18, 16);
    context.moveTo(27, -8);
    context.quadraticCurveTo(20, -5, 19, -13);
    context.stroke();
    context.restore();
  }

  function drawDeepKingdom(time) {
    context.save();
    context.beginPath();
    context.ellipse(ISLAND.x, ISLAND.y, ISLAND.radiusX, ISLAND.radiusY, 0, 0, Math.PI * 2);
    context.clip();

    const vignette = context.createRadialGradient(480, 230, 45, 480, 280, 510);
    vignette.addColorStop(0, "rgb(21 34 30 / 0%)");
    vignette.addColorStop(0.62, "rgb(21 34 30 / 9%)");
    vignette.addColorStop(1, "rgb(16 32 30 / 43%)");
    context.fillStyle = vignette;
    context.fillRect(0, 0, WORLD.width, WORLD.height);

    context.globalCompositeOperation = "screen";
    [
      { x: 445, y: 122, color: [255, 197, 99] },
      { x: 625, y: 250, color: [116, 204, 190] },
      { x: 520, y: 360, color: [242, 165, 81] },
    ].forEach(({ x, y, color }, index) => {
      const shimmer = reducedMotion ? 0.5 : (Math.sin(time * 0.0013 + index * 1.8) + 1) * 0.5;
      const radius = 48 + shimmer * 18;
      const light = context.createRadialGradient(x, y, 2, x, y, radius);
      light.addColorStop(0, `rgba(${color.join(", ")}, ${0.16 + shimmer * 0.08})`);
      light.addColorStop(1, `rgba(${color.join(", ")}, 0)`);
      context.fillStyle = light;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    });

    const pool = context.createRadialGradient(250, 202, 2, 250, 202, 36);
    pool.addColorStop(0, "rgb(170 225 219 / 70%)");
    pool.addColorStop(0.5, "rgb(72 154 162 / 55%)");
    pool.addColorStop(1, "rgb(50 112 127 / 0%)");
    context.fillStyle = pool;
    context.beginPath();
    context.ellipse(250, 202, 36, 18, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgb(197 239 224 / 40%)";
    context.lineWidth = 1.2;
    context.beginPath();
    context.ellipse(250, 202, 22 + (reducedMotion ? 0 : Math.sin(time * 0.002) * 3), 9, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  function drawWaterfallSegment(x, y, radius, time) {
    const flow = reducedMotion ? 0 : time * 0.035;
    context.save();
    context.translate(x, y);
    const water = context.createLinearGradient(-radius, 0, radius, 0);
    water.addColorStop(0, "rgb(90 178 183 / 38%)");
    water.addColorStop(0.35, "rgb(211 244 229 / 74%)");
    water.addColorStop(0.7, "rgb(111 196 202 / 69%)");
    water.addColorStop(1, "rgb(54 130 145 / 34%)");
    context.fillStyle = water;
    context.beginPath();
    context.moveTo(-radius * 1.6, -13);
    context.quadraticCurveTo(-radius * 0.6, -9, -radius * 0.8, 0);
    context.quadraticCurveTo(-radius * 0.2, 8, -radius * 0.7, 15);
    context.lineTo(radius * 1.45, 15);
    context.quadraticCurveTo(radius * 0.7, 6, radius * 1.2, 0);
    context.quadraticCurveTo(radius * 0.6, -7, radius * 1.6, -13);
    context.closePath();
    context.fill();

    context.strokeStyle = "rgb(234 250 232 / 74%)";
    context.lineWidth = 1;
    for (let stream = 0; stream < 3; stream += 1) {
      const streamX = -radius + stream * radius;
      const offset = reducedMotion ? 0 : (flow + stream * 8) % 24;
      context.beginPath();
      context.moveTo(streamX, -11 + offset);
      context.lineTo(streamX + Math.sin(offset * 0.2) * 2, Math.min(14, -3 + offset));
      context.stroke();
    }
    context.restore();
  }

  function drawHiddenChamber(x, y, radius, time) {
    const reveal = Math.max(0, 1 - Math.hypot(player.x - x, player.y - y) / 170);
    const glimmer = reducedMotion ? 0.45 : (Math.sin(time * 0.003) + 1) * 0.5;
    context.save();
    context.translate(x, y);
    context.scale(radius / 18, radius / 18);

    context.fillStyle = "rgb(32 36 29 / 34%)";
    context.beginPath();
    context.ellipse(2, 8, 28, 13, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#665a43";
    context.beginPath();
    context.moveTo(-26, 6);
    context.lineTo(-22, -12);
    context.lineTo(-12, -22);
    context.lineTo(12, -22);
    context.lineTo(22, -12);
    context.lineTo(27, 6);
    context.closePath();
    context.fill();
    context.strokeStyle = "#b69b63";
    context.lineWidth = 2;
    context.stroke();

    context.fillStyle = "#222c28";
    context.beginPath();
    context.moveTo(-13, 7);
    context.lineTo(-11, -7);
    context.quadraticCurveTo(0, -23, 11, -7);
    context.lineTo(13, 7);
    context.closePath();
    context.fill();
    const chamberGlow = context.createRadialGradient(0, -1, 1, 0, -1, 17);
    chamberGlow.addColorStop(0, `rgba(255, 194, 91, ${reveal * (0.24 + glimmer * 0.34)})`);
    chamberGlow.addColorStop(1, "rgb(255 194 91 / 0%)");
    context.fillStyle = chamberGlow;
    context.beginPath();
    context.arc(0, -1, 17, 0, Math.PI * 2);
    context.fill();

    [[-17, -10], [17, -10], [-21, 1], [21, 1]].forEach(([stoneX, stoneY], index) => {
      context.fillStyle = index % 2 ? "#746447" : "#b9a06a";
      context.fillRect(stoneX - 3, stoneY - 2, 6, 4);
    });
    context.strokeStyle = `rgba(245, 211, 139, ${0.3 + reveal * 0.6})`;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-4, 4);
    context.lineTo(0, -2);
    context.lineTo(4, 4);
    context.stroke();
    context.restore();
  }

  function drawHazard(x, y, radius, time) {
    const pulse = reducedMotion ? 0.4 : (Math.sin(time * 0.002 + x) + 1) * 0.5;
    context.save();
    context.translate(x, y);
    context.rotate(-0.12);

    context.fillStyle = "rgb(50 45 31 / 30%)";
    context.beginPath();
    context.ellipse(2, 5, radius * 1.25, radius * 0.86, 0, 0, Math.PI * 2);
    context.fill();

    const mire = context.createRadialGradient(-radius * 0.2, -radius * 0.2, 2, 0, 0, radius * 1.2);
    mire.addColorStop(0, "#394b38");
    mire.addColorStop(0.62, "#526342");
    mire.addColorStop(1, "#927b4d");
    context.fillStyle = mire;
    context.beginPath();
    context.ellipse(0, 0, radius * 1.16, radius * 0.78, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgb(211 166 89 / 75%)";
    context.lineWidth = 1.5;
    context.stroke();

    context.strokeStyle = `rgba(220, 188, 117, ${0.32 + pulse * 0.2})`;
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(0, 0, radius * 0.76, radius * 0.49, 0, 0, Math.PI * 2);
    context.moveTo(-radius * 0.64, -radius * 0.12);
    context.lineTo(-radius * 0.22, radius * 0.05);
    context.lineTo(-radius * 0.36, radius * 0.34);
    context.moveTo(radius * 0.08, -radius * 0.46);
    context.lineTo(radius * 0.18, -radius * 0.12);
    context.lineTo(radius * 0.58, radius * 0.04);
    context.stroke();

    context.fillStyle = "rgb(222 185 103 / 76%)";
    [[-0.25, -0.2], [0.3, 0.19], [0.52, -0.24]].forEach(([offsetX, offsetY], index) => {
      context.beginPath();
      context.arc(
        radius * offsetX,
        radius * offsetY,
        1.5 + (index === 0 ? pulse : 0),
        0,
        Math.PI * 2,
      );
      context.fill();
    });
    context.restore();
  }

  function drawRoamingEnemy(object, time) {
    const stride = reducedMotion ? 0 : Math.sin(time * 0.012) * 1.2;
    context.save();
    context.translate(object.x, object.y);
    context.scale(object.heading < 0 ? -1 : 1, 1);
    context.fillStyle = "rgb(35 31 24 / 31%)";
    context.beginPath();
    context.ellipse(0, 9, 15, 5, 0, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#49362d";
    context.lineWidth = 3;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-7, 3);
    context.lineTo(-8, 8 + stride);
    context.moveTo(6, 3);
    context.lineTo(7, 8 - stride);
    context.stroke();
    context.fillStyle = "#755044";
    context.beginPath();
    context.ellipse(-1, -1, 11, 7, -0.08, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#9b7156";
    context.beginPath();
    context.ellipse(7, -5, 7, 6, 0.18, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#50392f";
    context.beginPath();
    context.moveTo(3, -9);
    context.lineTo(2, -14);
    context.lineTo(7, -10);
    context.moveTo(10, -9);
    context.lineTo(15, -12);
    context.lineTo(13, -6);
    context.fill();
    context.fillStyle = "#e5c587";
    context.beginPath();
    context.moveTo(12, -1);
    context.lineTo(17, 1);
    context.lineTo(12, 2);
    context.fill();
    context.fillStyle = "#ffd98c";
    context.beginPath();
    context.arc(9, -6, 1.2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawMovingTrap(object, time) {
    const angle = reducedMotion ? 0.18 : Math.sin(time * 0.004 + object.phase * Math.PI) * 0.36;
    context.save();
    context.translate(object.x, object.y);
    context.rotate(angle);
    context.fillStyle = "rgb(43 35 25 / 35%)";
    context.beginPath();
    context.ellipse(0, 5, 16, 7, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#654c35";
    context.fillRect(-14, -4, 28, 7);
    context.fillStyle = "#a58a61";
    context.fillRect(-13, -3, 26, 3);
    context.fillStyle = "#c3b28c";
    for (let spike = -1; spike <= 1; spike += 1) {
      context.beginPath();
      context.moveTo(spike * 8 - 3, -3);
      context.lineTo(spike * 8, -10);
      context.lineTo(spike * 8 + 3, -3);
      context.closePath();
      context.fill();
    }
    context.strokeStyle = "rgb(213 116 68 / 65%)";
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  function drawSteamVent(object, time) {
    const pulse = reducedMotion ? 0.45 : (Math.sin(time * 0.006) + 1) * 0.5;
    context.save();
    context.translate(object.x, object.y);
    context.fillStyle = "rgb(36 38 32 / 30%)";
    context.beginPath();
    context.ellipse(1, 4, 17, 11, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = object.active ? "#574439" : "#51483b";
    context.beginPath();
    context.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = object.active ? "#e58a55" : "#99805b";
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = object.active ? `rgba(255, 159, 91, ${0.35 + pulse * 0.3})` : "#302f29";
    context.beginPath();
    context.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
    context.fill();
    if (object.active) {
      context.fillStyle = `rgba(238, 223, 194, ${0.2 + pulse * 0.2})`;
      context.beginPath();
      context.ellipse(-2, -14 - pulse * 4, 6, 10, -0.15, 0, Math.PI * 2);
      context.ellipse(4, -20 - pulse * 5, 4, 7, 0.12, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawRelicChest(x, y, radius) {
    context.save();
    context.translate(x, y);
    context.scale(radius / 10, radius / 10);

    context.fillStyle = "rgb(51 49 38 / 25%)";
    context.beginPath();
    context.ellipse(1, 7, 14, 5, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#62472e";
    context.fillRect(-11, -1, 22, 10);
    context.fillStyle = "#ae7840";
    context.fillRect(-9, 1, 18, 7);
    context.fillStyle = "#d0a75f";
    context.fillRect(-11, 2, 22, 2);
    context.fillRect(-2, -1, 4, 10);

    context.fillStyle = "#664a30";
    context.beginPath();
    context.moveTo(-11, -2);
    context.lineTo(-9, -8);
    context.quadraticCurveTo(0, -13, 9, -8);
    context.lineTo(11, -2);
    context.closePath();
    context.fill();
    context.fillStyle = "#bd8b4b";
    context.beginPath();
    context.moveTo(-8, -3);
    context.lineTo(-7, -7);
    context.quadraticCurveTo(0, -10, 7, -7);
    context.lineTo(8, -3);
    context.closePath();
    context.fill();

    context.fillStyle = "#66724e";
    context.beginPath();
    context.ellipse(-8, 7, 4, 1.5, -0.3, 0, Math.PI * 2);
    context.ellipse(9, -1, 3, 1.2, 0.2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawPlayer(time) {
    const stride = player.moving ? Math.sin(player.stepPhase) * 2.2 : 0;
    const bob = player.moving ? Math.abs(Math.sin(player.stepPhase * 0.5)) * 0.7 : Math.sin(time * 0.002) * 0.25;
    context.save();
    context.translate(player.x, player.y);
    context.rotate(player.facing);
    context.scale(1.12, 1.12);

    context.fillStyle = "rgb(40 48 38 / 31%)";
    context.beginPath();
    context.ellipse(1, 7, 10.5, 5.5, -0.12, 0, Math.PI * 2);
    context.fill();

    context.translate(0, -bob);
    context.strokeStyle = player.moving ? "rgb(255 232 170 / 78%)" : "rgb(255 244 211 / 57%)";
    context.lineWidth = 0.9;
    context.beginPath();
    context.ellipse(0, -1, 8.2, 12.3, 0, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = "#624d35";
    context.strokeStyle = "#423a2e";
    context.lineWidth = 0.8;
    context.beginPath();
    context.roundRect(-5, -2, 10, 11, 3);
    context.fill();
    context.stroke();
    context.fillStyle = "#c77842";
    context.fillRect(-4, 0, 8, 6);
    context.fillStyle = "#f0d18a";
    context.fillRect(-1, 1, 2, 2);

    context.lineCap = "round";
    context.strokeStyle = "#514538";
    context.lineWidth = 3.1;
    context.beginPath();
    context.moveTo(-2.8, 4);
    context.lineTo(-3.5 + stride, 8);
    context.moveTo(2.8, 4);
    context.lineTo(3.5 - stride, 8);
    context.stroke();

    context.fillStyle = "#403c32";
    context.beginPath();
    context.ellipse(-3.5 + stride, 8.2, 2.8, 1.5, -0.16, 0, Math.PI * 2);
    context.ellipse(3.5 - stride, 8.2, 2.8, 1.5, 0.16, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#d7a06b";
    context.lineWidth = 2.6;
    context.beginPath();
    context.moveTo(-4.2, -0.3);
    context.lineTo(-6.1 - stride * 0.55, 3.5);
    context.moveTo(4.2, -0.3);
    context.lineTo(6.1 + stride * 0.55, 3.5);
    context.stroke();

    context.fillStyle = "#d7a85e";
    context.strokeStyle = "#654a31";
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(-4.7, -2.1);
    context.quadraticCurveTo(-5.8, -0.2, -4.8, 4.8);
    context.quadraticCurveTo(0, 7.4, 4.8, 4.8);
    context.quadraticCurveTo(5.8, -0.2, 4.7, -2.1);
    context.quadraticCurveTo(0, -4.1, -4.7, -2.1);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#b94f35";
    context.beginPath();
    context.moveTo(-2.7, -2.8);
    context.lineTo(0, 0.8);
    context.lineTo(2.7, -2.8);
    context.closePath();
    context.fill();

    context.fillStyle = "#e2a877";
    context.beginPath();
    context.arc(0, -6.7, 3.2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#754e3d";
    context.lineWidth = 0.8;
    context.stroke();

    context.fillStyle = "#544330";
    context.beginPath();
    context.ellipse(0, -8.1, 6.2, 2.4, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#b18b55";
    context.beginPath();
    context.ellipse(0, -9.4, 3.5, 2.6, -0.08, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#69533a";
    context.lineWidth = 0.7;
    context.beginPath();
    context.ellipse(-0.5, -10, 2.3, 1.2, -0.08, Math.PI, Math.PI * 1.85);
    context.stroke();

    context.fillStyle = "rgb(255 244 208 / 76%)";
    context.beginPath();
    context.arc(-1, -10, 0.8, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawTreasure(time, treasure, targetIndex) {
    context.save();
    context.translate(treasure.x, treasure.y);
    const phase = reducedMotion ? 0 : time;
    const pulse = reducedMotion ? 0 : Math.sin(time * 0.004) * 3;
    const treasureGlow = targetIndex === 0
      ? ["rgb(255 225 142 / 52%)", "rgb(255 205 105 / 0%)"]
      : ["rgb(136 222 215 / 55%)", "rgb(104 183 177 / 0%)"];
    const glow = context.createRadialGradient(0, -3, 3, 0, -3, 34 + pulse);
    glow.addColorStop(0, treasureGlow[0]);
    glow.addColorStop(1, treasureGlow[1]);
    context.fillStyle = glow;
    context.beginPath();
    context.arc(0, -3, 34 + pulse, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "rgb(53 50 36 / 27%)";
    context.beginPath();
    context.ellipse(2, 14, 24, 8, 0, 0, Math.PI * 2);
    context.fill();

    for (let coin = 0; coin < 5; coin += 1) {
      const angle = (coin / 5) * Math.PI * 2;
      const coinX = Math.cos(angle) * 22;
      const coinY = 4 + Math.sin(angle) * 15;
      context.fillStyle = "#ad7838";
      context.beginPath();
      context.ellipse(coinX, coinY, 4.1, 2.8, angle, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#f0d17d";
      context.beginPath();
      context.ellipse(coinX - 0.7, coinY - 0.7, 2.8, 1.7, angle, 0, Math.PI * 2);
      context.fill();
    }

    context.fillStyle = "#704a2c";
    context.beginPath();
    context.moveTo(-16, -8);
    context.lineTo(-16, -19);
    context.quadraticCurveTo(0, -29, 16, -19);
    context.lineTo(16, -8);
    context.closePath();
    context.fill();
    context.fillStyle = "#ba7b39";
    context.beginPath();
    context.moveTo(-13, -10);
    context.lineTo(-13, -18);
    context.quadraticCurveTo(0, -25, 13, -18);
    context.lineTo(13, -10);
    context.closePath();
    context.fill();
    context.fillStyle = "#392f26";
    context.fillRect(-13, -11, 26, 5);
    context.fillStyle = "#d7a04b";
    context.fillRect(-17, -11, 34, 4);

    context.fillStyle = "#76502e";
    context.fillRect(-15, -10, 30, 22);
    context.fillStyle = "#bb7d39";
    context.fillRect(-13, -8, 26, 17);
    context.fillStyle = "#e0ad59";
    context.fillRect(-15, -5, 30, 4);
    context.fillRect(-15, 7, 30, 4);
    context.fillStyle = "#d8b56e";
    context.fillRect(-3, -10, 6, 22);
    context.fillStyle = "#614632";
    context.fillRect(-2, -2, 4, 6);
    context.fillStyle = "#f5dc91";
    context.fillRect(-1, -1, 1, 2);

    context.fillStyle = "#fff0b9";
    for (let spark = 0; spark < 4; spark += 1) {
      const angle = phase * 0.0004 + spark * Math.PI / 2;
      const x = Math.cos(angle) * (24 + pulse);
      const y = -8 + Math.sin(angle) * 20;
      context.globalAlpha = reducedMotion ? 0.72 : 0.5 + (Math.sin(phase * 0.004 + spark) + 1) * 0.25;
      context.beginPath();
      context.arc(x, y, spark % 2 ? 1 : 1.6, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawTreasureSignal(time, treasure, targetIndex) {
    const cluesForTarget = targetCluesFound[targetIndex];
    const revealRadius = 180 + cluesForTarget * 30;
    const distance = Math.hypot(player.x - treasure.x, player.y - treasure.y);
    const reveal = Math.max(0, 1 - distance / revealRadius);
    const pulse = reducedMotion ? 0 : Math.sin(time * 0.004 + targetIndex) * 3;
    const color = targetIndex === 0 ? "rgb(245 197 105 / 86%)" : "rgb(107 201 194 / 88%)";
    context.save();
    context.translate(treasure.x, treasure.y);
    context.globalAlpha = 0.18 + reveal * 0.48;
    context.strokeStyle = color;
    context.lineWidth = 1.4;
    context.setLineDash([3, 5]);
    context.lineDashOffset = reducedMotion ? 0 : -time * 0.012;
    context.beginPath();
    context.arc(0, 0, 26 + pulse, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = color;
    context.beginPath();
    context.arc(0, -25 - pulse, 2 + reveal * 1.5, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 0.24 + reveal * 0.7;
    drawTreasure(time, { x: 0, y: 0 }, targetIndex);
    context.restore();
  }

  function drawDiscoveryEffect(time) {
    if (!discoveryTime || reducedMotion) return;
    const elapsed = time - discoveryTime;
    const duration = 1150;
    if (elapsed < 0 || elapsed >= duration) return;

    const progress = elapsed / duration;
    context.save();
    context.globalAlpha = 1 - progress;
    context.strokeStyle = "#fff0b9";
    context.lineWidth = Math.max(0.6, (1 - progress) * 3);
    context.beginPath();
    context.arc(discoveryPosition.x, discoveryPosition.y, 18 + progress * 82, 0, Math.PI * 2);
    context.stroke();

    for (let spark = 0; spark < 16; spark += 1) {
      const angle = (spark / 16) * Math.PI * 2;
      const radius = 14 + progress * (42 + (spark % 3) * 8);
      if (spark % 3 === 0) context.fillStyle = "#fff0b9";
      else context.fillStyle = discoveryTargetIndex === 0 ? "#e8ae58" : "#6ab6b3";
      context.beginPath();
      context.arc(
        discoveryPosition.x + Math.cos(angle) * radius,
        discoveryPosition.y + Math.sin(angle) * radius,
        Math.max(0.7, 2 - progress * 1.2),
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
  }

  function drawAtmosphere(time) {
    const phase = reducedMotion ? 0 : time;
    context.save();

    const mistPatches = [
      { x: 386, y: 258, radius: 48 },
      { x: 659, y: 311, radius: 39 },
      { x: 525, y: 230, radius: 35 },
    ];
    mistPatches.forEach(({ x, y, radius }, index) => {
      const drift = reducedMotion ? 0 : Math.sin(phase * 0.00024 + index * 2) * 5;
      const mist = context.createRadialGradient(x + drift, y, 2, x + drift, y, radius);
      mist.addColorStop(0, "rgb(238 232 192 / 12%)");
      mist.addColorStop(1, "rgb(238 232 192 / 0%)");
      context.fillStyle = mist;
      context.beginPath();
      context.ellipse(x + drift, y, radius, radius * 0.43, -0.1, 0, Math.PI * 2);
      context.fill();
    });

    context.globalCompositeOperation = "screen";
    const fireflies = [
      [470, 220], [564, 181], [585, 226], [642, 322],
      [302, 292], [734, 297], [380, 350], [532, 349],
    ];
    fireflies.forEach(([x, y], index) => {
      const shimmer = reducedMotion ? 0.5 : (Math.sin(phase * 0.003 + index * 1.7) + 1) * 0.5;
      const driftX = reducedMotion ? 0 : Math.sin(phase * 0.0007 + index) * 3;
      const driftY = reducedMotion ? 0 : Math.cos(phase * 0.0009 + index * 2) * 2;
      const radius = 5 + shimmer * 5;
      const light = context.createRadialGradient(x + driftX, y + driftY, 0, x + driftX, y + driftY, radius);
      light.addColorStop(0, `rgba(255, 232, 151, ${0.32 + shimmer * 0.36})`);
      light.addColorStop(1, "rgba(255, 232, 151, 0)");
      context.fillStyle = light;
      context.beginPath();
      context.arc(x + driftX, y + driftY, radius, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = `rgba(255, 244, 195, ${0.4 + shimmer * 0.55})`;
      context.beginPath();
      context.arc(x + driftX, y + driftY, 1 + shimmer * 0.65, 0, Math.PI * 2);
      context.fill();
    });
    if (selectedLevel === 1) {
      [
        { x: 235, y: 224, color: [246, 202, 119] },
        { x: 696, y: 147, color: [128, 211, 191] },
      ].forEach(({ x, y, color }, index) => {
        const shimmer = reducedMotion ? 0.5 : (Math.sin(phase * 0.0018 + index * 2) + 1) * 0.5;
        const radius = 30 + shimmer * 11;
        const aura = context.createRadialGradient(x, y, 1, x, y, radius);
        aura.addColorStop(0, `rgba(${color.join(", ")}, ${0.13 + shimmer * 0.12})`);
        aura.addColorStop(1, `rgba(${color.join(", ")}, 0)`);
        context.fillStyle = aura;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();

        for (let mote = 0; mote < 3; mote += 1) {
          const angle = reducedMotion ? mote * Math.PI * 2 / 3 : phase * 0.00045 + mote * Math.PI * 2 / 3 + index;
          const orbit = 12 + mote * 5;
          const moteX = x + Math.cos(angle) * orbit;
          const moteY = y + Math.sin(angle) * orbit * 0.65;
          context.fillStyle = `rgba(${color.join(", ")}, ${0.3 + shimmer * 0.45})`;
          context.beginPath();
          context.arc(moteX, moteY, 1 + shimmer, 0, Math.PI * 2);
          context.fill();
        }
      });
    }
    context.restore();
  }

  function draw(time = 0) {
    if (!context) return;
    context.clearRect(0, 0, WORLD.width, WORLD.height);
    drawOcean(time);
    drawIsland(time);
    if (selectedLevel === 2) drawDeepKingdom(time);
    drawMouseCourse(time);
    drawTreasureSearchArea(time);
    drawClueNetwork(time);
    const foreground = activeObstacles.map((obstacle) => ({ ...obstacle }));
    activeClues()
      .filter((clue) => !clue.collected && isClueVisible(clue))
      .forEach((clue) => foreground.push({ ...clue, type: "clue" }));
    treasures.forEach((treasure, targetIndex) => {
      if (treasure.found) foreground.push({ ...treasure, targetIndex, type: "treasure" });
      else if (treasure.revealed) foreground.push({ ...treasure, targetIndex, type: "treasure-signal" });
    });
    foreground.push({ x: player.x, y: player.y, type: "player" });
    foreground.sort((first, second) => first.y - second.y);
    foreground.forEach((object) => {
      if (object.type === "tree") drawTree(object.x, object.y, object.radius);
      else if (object.type === "rock") drawRock(object.x, object.y, object.radius);
      else if (object.type === "ruins") drawRuins(object.x, object.y, object.radius);
      else if (object.type === "temple") drawTemple(object.x, object.y, object.radius);
      else if (object.type === "hazard") drawHazard(object.x, object.y, object.radius, time);
      else if (object.type === "chamber") drawHiddenChamber(object.x, object.y, object.radius, time);
      else if (object.type === "waterfall") drawWaterfallSegment(object.x, object.y, object.radius, time);
      else if (object.type === "enemy") drawRoamingEnemy(object, time);
      else if (object.type === "trap") drawMovingTrap(object, time);
      else if (object.type === "vent") drawSteamVent(object, time);
      else if (object.type === "cache") drawRelicChest(object.x, object.y, object.radius);
      else if (object.type === "clue") drawClue(object, time);
      else if (object.type === "treasure-signal") drawTreasureSignal(time, object, object.targetIndex);
      else if (object.type === "treasure") drawTreasure(time, object, object.targetIndex);
      else drawPlayer(time);
    });
    drawDiscoveryEffect(time);
    drawAtmosphere(time);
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
      finalPuzzle: { title: "The sealed chamber", id: "final-puzzle-template" },
      complete: { title: "Treasure recovered!", id: "level-complete-template" },
      timeUp: { title: "Time's up", id: "time-up-template" },
    };
    const selection = templates[view];
    if (!selection) throw new Error(`Unknown menu dialog: ${view}`);

    const template = document.querySelector(`#${selection.id}`);
    dialogTitle.textContent = selection.title;
    dialogContent.replaceChildren(...Array.from(template.children, (child) => child.cloneNode(true)));
    menuDialog.showModal();

    if (view === "timeUp") {
      const level = levels[selectedLevel];
      if (level.timeLimitSeconds === null) {
        throw new Error(`Cannot show a timeout dialog for untimed level "${level.name}".`);
      }
      const description = dialogContent.querySelector("[data-time-up-description]");
      const restartLevelButton = dialogContent.querySelector("[data-restart-level]");
      if (!description || !restartLevelButton) {
        throw new Error("The timeout dialog is missing its level-specific content.");
      }
      const objective = level.treasureCount > 1
        ? `${level.clueCount} clues and both treasures`
        : `${level.clueCount} clues and the treasure`;
      description.textContent =
        `The ${level.timeLimitSeconds / 60}-minute ${level.name} time limit has run out. ` +
        `Restart to collect ${objective}.`;
      restartLevelButton.textContent = `Restart ${level.name}`;
    }

    if (view === "finalPuzzle") {
      const hints = dialogContent.querySelector("[data-puzzle-hints]");
      const feedback = dialogContent.querySelector("[data-puzzle-feedback]");
      const clueHints = activeClues()
        .filter((clue) => clue.collected && clue.puzzleHint)
        .map((clue) => `Target ${clue.targetIndex === 0 ? "A" : "B"} clue ${clue.clueNumber}: ${clue.puzzleHint}`);
      if (!hints || !feedback || clueHints.length !== 2) {
        throw new Error("The final rune puzzle is missing its paired clue fragments.");
      }
      hints.textContent = clueHints.join(" ");
      feedback.textContent = finalPuzzleProgress
        ? `${finalPuzzleProgress} of ${FINAL_RUNE_SEQUENCE.length} runes already aligned. Continue the sequence.`
        : "Choose the first rune in the sequence.";
    }

    if (view === "levels") {
      updateLevelAvailability();
      dialogContent.querySelectorAll("[data-level]").forEach((button) => {
        button.setAttribute("aria-pressed", String(Number(button.dataset.level) === selectedLevel));
      });
    }
  }

  function updateLevelAvailability() {
    const openWatersButton = dialogContent.querySelector('[data-level="1"]');
    const deepIslandButton = dialogContent.querySelector('[data-level="2"]');
    if (!openWatersButton || !deepIslandButton) return;
    openWatersButton.disabled = !levelTwoUnlocked;
    const openWatersState = openWatersButton.querySelector("[data-level-state]");
    if (openWatersState) openWatersState.textContent = levelTwoUnlocked ? "UNLOCKED" : "LOCKED";
    const levelDescription = openWatersButton.querySelector(".level-copy small");
    if (levelDescription) {
      levelDescription.textContent = levelTwoUnlocked ? "Twin hunt · six minutes · speed bonus" : "Complete Level 1 to unlock";
    }
    deepIslandButton.disabled = !levelThreeUnlocked;
    const deepIslandState = deepIslandButton.querySelector("[data-level-state]");
    if (deepIslandState) {
      deepIslandState.textContent = finalVictoryAchieved ? "COMPLETE" : levelThreeUnlocked ? "UNLOCKED" : "LOCKED";
    }
    const deepIslandDescription = deepIslandButton.querySelector(".level-copy small");
    if (deepIslandDescription) {
      deepIslandDescription.textContent = levelThreeUnlocked
        ? finalVictoryAchieved ? "Ancient kingdom · final victory" : "Ancient kingdom · final rune lock"
        : "Complete Open Waters to unlock";
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(LEVEL_TWO_UNLOCK_KEY, String(levelTwoUnlocked));
      window.localStorage.setItem(LEVEL_THREE_UNLOCK_KEY, String(levelThreeUnlocked));
      window.localStorage.setItem(FINAL_VICTORY_KEY, String(finalVictoryAchieved));
      window.localStorage.setItem(TOTAL_SCORE_KEY, String(rewardPoints));
      window.localStorage.setItem(SELECTED_LEVEL_KEY, String(selectedLevel));
      window.localStorage.setItem(PROGRESS_VERSION_KEY, PROGRESS_VERSION);
    } catch (error) {
      console.error("Could not save expedition progress.", error);
    }
  }

  function unlockLevelTwo() {
    if (levelTwoUnlocked) return;
    levelTwoUnlocked = true;
    saveProgress();
    updateLevelAvailability();
  }

  function unlockLevelThree() {
    if (levelThreeUnlocked) return;
    levelThreeUnlocked = true;
    saveProgress();
    updateLevelAvailability();
  }

  function showLevelResult(award) {
    openDialog("complete");
    const summary = dialogContent.querySelector("[data-result-summary]");
    const nextLevelButton = dialogContent.querySelector("[data-next-level]");
    const restartLevelButton = dialogContent.querySelector("[data-restart-level]");
    const nextLevelIndex = selectedLevel + 1;
    const hasNextLevel = nextLevelIndex < levels.length && isLevelUnlocked(nextLevelIndex);
    dialogTitle.textContent = selectedLevel === levels.length - 1
      ? "Final victory!"
      : `${levels[selectedLevel].name} complete`;
    nextLevelButton.hidden = !hasNextLevel;
    if (hasNextLevel) nextLevelButton.textContent = `Continue to ${levels[nextLevelIndex].name}`;

    if (selectedLevel === 0) {
      summary.textContent = `The Shallows is complete in ${formatElapsedTime(displayedElapsedSeconds)}. You earned ${award} points; Open Waters is unlocked.`;
    } else if (selectedLevel === 1) {
      const speedBonus = timeBonusPoints
        ? `, including ${timeBonusPoints} speed-bonus points`
        : "";
      summary.textContent =
        `Open Waters is complete in ${formatElapsedTime(displayedElapsedSeconds)}. Deep Island is unlocked. ` +
        `You earned ${award} points${speedBonus}.`;
    } else {
      summary.textContent =
        `Both Deep Island treasures are yours. All three charts are complete. ` +
        `This hunt earned ${award} points; your saved expedition score is ${rewardPoints}.`;
    }
    restartLevelButton.textContent = `Replay ${levels[selectedLevel].name}`;
  }

  function isLevelUnlocked(levelIndex) {
    if (levelIndex === 0) return true;
    if (levelIndex === 1) return levelTwoUnlocked;
    if (levelIndex === 2) return levelThreeUnlocked;
    return false;
  }

  function playTone(frequency, duration, type = "sine", peakVolume = 0.045) {
    if (!soundEnabled || !window.AudioContext) return;
    if (!audioContext) audioContext = new window.AudioContext();
    if (audioContext.state === "suspended") {
      audioContext.resume().catch((error) => console.error("Could not resume game audio.", error));
    }

    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(peakVolume, now + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  function openFinalPuzzle() {
    if (!canOpenFinalPuzzle()) return;
    openDialog("finalPuzzle");
  }

  function handleFinalPuzzleRune(rune) {
    if (!menuDialog.open || !canOpenFinalPuzzle()) return;
    const feedback = dialogContent.querySelector("[data-puzzle-feedback]");
    if (!feedback) throw new Error("The final rune puzzle is missing its feedback element.");

    if (rune !== FINAL_RUNE_SEQUENCE[finalPuzzleProgress]) {
      finalPuzzleProgress = 0;
      feedback.textContent = "The seal rejects that order. The sequence resets; combine both clue fragments.";
      updateObjectiveHud();
      updateFinalPuzzleControl();
      playTone(190, 0.18, "triangle", 0.035);
      return;
    }

    finalPuzzleProgress += 1;
    updateObjectiveHud();
    if (finalPuzzleProgress < FINAL_RUNE_SEQUENCE.length) {
      feedback.textContent = `${finalPuzzleProgress} of ${FINAL_RUNE_SEQUENCE.length} runes aligned. Continue the sequence.`;
      updateFinalPuzzleControl();
      playTone(560 + finalPuzzleProgress * 90, 0.12, "triangle", 0.03);
      return;
    }

    finalPuzzleSolved = true;
    finalPuzzleNoticeUntil = performance.now() + 3200;
    finalPuzzleNoticeText = `The chamber seal opens. Both treasure signals are now unbound; +${FINAL_PUZZLE_REWARD} points.`;
    searchAwardPoints += FINAL_PUZZLE_REWARD;
    rewardPoints += FINAL_PUZZLE_REWARD;
    scoreValue.textContent = rewardPoints.toLocaleString();
    scoreAward.textContent = `+${FINAL_PUZZLE_REWARD} pts · CHAMBER SOLVED`;
    saveProgress();
    updateObjectiveHud();
    updateFinalPuzzleControl();
    playTone(740, 0.2, "triangle", 0.04);
    playTone(980, 0.28, "sine", 0.04);
    menuDialog.close();
    canvas.focus();
    updateReadout(performance.now());
  }

  function getTargetReadout(targetIndex, time) {
    const target = treasures[targetIndex];
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const distance = Math.hypot(dx, dy);
    const cluesForTarget = targetCluesFound[targetIndex];
    const accuracy = effectiveCompassAccuracy(targetIndex);
    const signal = distance < 48 + cluesForTarget * 12
      ? 4
      : distance < 105 + cluesForTarget * 20
        ? 3
        : distance < 180 + cluesForTarget * 30
          ? 2
          : distance < 280 + cluesForTarget * 35
            ? 1
            : 0;
    const trueDirection = (Math.atan2(dx, -dy) * (180 / Math.PI) + 360) % 360;
    const deviation = reducedMotion
      ? 0
      : Math.sin(time * 0.0012 + distance * 0.017 + targetIndex * 2.4) * (1 - accuracy) * 24;
    const direction = (trueDirection + deviation + 360) % 360;
    const bearing = Math.round(direction) % 360;
    const directionLabels = cluesForTarget > 0 ? PRECISE_BEARING_LABELS : BEARING_LABELS;
    const directionClues = cluesForTarget > 0 ? PRECISE_CLUE_DIRECTIONS : CLUE_DIRECTIONS;
    const directionIndex = Math.round(bearing / (360 / directionLabels.length)) % directionLabels.length;
    const distanceStep = 1 + Math.round((1 - accuracy) * 14);
    const indicatedDistance = Math.round(distance / 4 / distanceStep) * distanceStep;
    return {
      distance,
      signal,
      direction,
      bearing,
      directionLabel: directionLabels[directionIndex],
      directionClue: directionClues[directionIndex],
      indicatedDistance: Math.max(0, indicatedDistance),
    };
  }

  function recoverTreasure(targetIndex, time) {
    const target = treasures[targetIndex];
    if (target.found) return;
    if (selectedLevel === 2 && !finalPuzzleSolved) return;
    updateTimer(time);
    if (lost) return;

    if (revealNoticeTargetIndex === targetIndex) {
      revealNoticeUntil = 0;
      revealNoticeText = "";
      revealNoticeTargetIndex = -1;
    }
    const level = levels[selectedLevel];
    const finalTreasure = treasures.every((candidate, index) => candidate.found || index === targetIndex);
    const timeBonus = level.timeBonusPerMinute && finalTreasure
      ? Math.floor(Math.max(0, level.timeLimitSeconds - displayedElapsedSeconds) / 60) * level.timeBonusPerMinute
      : 0;
    target.found = true;
    discoveryTime = time;
    discoveryPosition = { x: target.x, y: target.y };
    discoveryTargetIndex = targetIndex;
    const cluesForTarget = targetCluesFound[targetIndex];
    const award = 100 + selectedLevel * 50 + cluesForTarget * 25 + timeBonus;
    searchAwardPoints += award;
    timeBonusPoints += timeBonus;
    rewardPoints += award;
    scoreValue.textContent = rewardPoints.toLocaleString();
    scoreAward.textContent = `+${award} pts`;
    saveProgress();
    playTone(880, 0.24);
    playTone(1120, 0.32, "triangle", 0.04);

    const allTreasuresFound = treasures.every((treasure) => treasure.found);
    if (!allTreasuresFound) {
      player.vx = 0;
      player.vy = 0;
      player.moving = false;
      keys.clear();
      clearMouseCourse(`TARGET ${targetIndex === 0 ? "A" : "B"} FOUND · FOLLOW THE OTHER COMPASS`);
      statusText.textContent = `Target ${targetIndex === 0 ? "A" : "B"} recovered. Follow the other compass to find the second chest.`;
      levelIndicator.textContent = `${levels[selectedLevel].name.toUpperCase()} · ONE TREASURE RECOVERED`;
      updateObjectiveHud();
      updateClueHud();
      return;
    }

    found = true;
    player.vx = 0;
    player.vy = 0;
    player.moving = false;
    keys.clear();
    if (selectedLevel === 0) unlockLevelTwo();
    else if (selectedLevel === 1) unlockLevelThree();
    else {
      finalVictoryAchieved = true;
      saveProgress();
    }
    updateObjectiveHud();
    levelIndicator.textContent = selectedLevel === levels.length - 1
      ? "DEEP ISLAND · FINAL VICTORY"
      : `${levels[selectedLevel].name.toUpperCase()} · TREASURES RECOVERED`;
    clearMouseCourse(`ALL TREASURES FOUND · +${searchAwardPoints} POINTS`);
    statusText.textContent = selectedLevel === levels.length - 1
      ? `Final victory! Both ancient treasures are yours. You earned ${searchAwardPoints} points.`
      : `Both treasures recovered! You earned ${searchAwardPoints} reward points.`;
    resetButton.innerHTML = '<span aria-hidden="true">↻</span> Restart this level';
    bearingText.textContent = "ALL TARGETS FOUND";
    distanceText.textContent = "FOUND";
    signalBars.dataset.level = "4";
    signalLevel.textContent = "FOUND";
    compassDial.dataset.signal = "4";
    compassNeedle.classList.remove("compass-needle-focus-b");
    compassNeedle.style.transform = "rotate(0deg)";
    secondaryCompassNeedle.hidden = true;
    targetReadoutRows.forEach((row) => {
      row.dataset.found = "true";
      row.setAttribute("aria-label", `Target ${row.dataset.targetReading === "0" ? "A" : "B"} recovered`);
      row.querySelector("[data-target-bearing]").textContent = "FOUND";
      row.querySelector("[data-target-distance]").textContent = "RECOVERED";
    });
    playTone(1120, 0.32);
    playTone(1320, 0.36, "triangle", 0.04);
    showLevelResult(searchAwardPoints);
  }

  function updateReadout(time) {
    if (found || lost) return;
    const targetReadouts = treasures.map((target, index) =>
      target.found ? null : getTargetReadout(index, time),
    );
    const activeTargetIndex = targetReadouts.findIndex((readout) => readout !== null);
    const activeReadout = targetReadouts[activeTargetIndex];
    const multiTarget = levels[selectedLevel].treasureCount > 1;

    dualTargetReadout.hidden = !multiTarget;
    secondaryCompassNeedle.hidden = !multiTarget;
    distanceLabel.textContent = multiTarget ? "TARGET DISTANCE" : "TREASURE DISTANCE";
    if (multiTarget) {
      const otherTargetIndex = activeTargetIndex === 0 ? 1 : 0;
      targetReadoutRows.forEach((row, targetIndex) => {
        const readout = targetReadouts[targetIndex];
        row.dataset.found = String(treasures[targetIndex].found);
        row.setAttribute(
          "aria-label",
          readout
            ? `Target ${targetIndex === 0 ? "A" : "B"}: bearing ${readout.directionLabel} ${readout.bearing} degrees, distance about ${readout.indicatedDistance} meters, signal ${["none", "faint", "low", "strong", "close"][readout.signal]}`
            : `Target ${targetIndex === 0 ? "A" : "B"} recovered`,
        );
        row.querySelector("[data-target-bearing]").textContent = readout
          ? `${readout.directionLabel} ${String(readout.bearing).padStart(3, "0")}°`
          : "FOUND";
        row.querySelector("[data-target-distance]").textContent = readout
          ? `${readout.indicatedDistance} m`
          : "RECOVERED";
      });
      compassNeedle.classList.toggle("compass-needle-focus-b", activeTargetIndex === 1);
      compassNeedle.style.transform = `rotate(${activeReadout.direction}deg)`;
      secondaryCompassNeedle.hidden = !targetReadouts[otherTargetIndex];
      if (targetReadouts[otherTargetIndex]) {
        secondaryCompassNeedle.style.transform = `rotate(${targetReadouts[otherTargetIndex].direction}deg)`;
      }
    } else {
      compassNeedle.classList.remove("compass-needle-focus-b");
      compassNeedle.style.transform = `rotate(${activeReadout.direction}deg)`;
    }

    bearingText.textContent = multiTarget
      ? `${activeTargetIndex === 0 ? "A" : "B"} · ${activeReadout.directionLabel} · ${String(activeReadout.bearing).padStart(3, "0")}°`
      : `${activeReadout.directionLabel} · ${String(activeReadout.bearing).padStart(3, "0")}°`;
    distanceText.innerHTML = `${activeReadout.indicatedDistance} <span>m</span>`;
    signalBars.dataset.level = String(activeReadout.signal);
    signalLevel.textContent = ["NONE", "FAINT", "LOW", "STRONG", "CLOSE"][activeReadout.signal];
    compassDial.dataset.chart = String(selectedLevel);
    compassDial.dataset.signal = String(activeReadout.signal);

    if (selectedLevel !== 2 || finalPuzzleSolved) {
      targetReadouts.forEach((readout, targetIndex) => {
        if (
          !readout ||
          selectedLevel === 0 ||
          treasures[targetIndex].revealed ||
          readout.distance > 180 + targetCluesFound[targetIndex] * 30
        ) {
          return;
        }
        treasures[targetIndex].revealed = true;
        revealNoticeUntil = time + 3000;
        revealNoticeTargetIndex = targetIndex;
        revealNoticeText = `Target ${targetIndex === 0 ? "A" : "B"}'s buried chest is visible. Move in to recover it.`;
        playTone(920 + targetIndex * 140, 0.2, "triangle", 0.035);
      });

      targetReadouts.forEach((readout, targetIndex) => {
        if (readout && readout.distance < 24 + targetCluesFound[targetIndex] * 4) {
          recoverTreasure(targetIndex, time);
        }
      });
    }
    if (found || lost || targetReadouts.some((readout, index) => readout && treasures[index].found)) {
      lastReadoutTime = time;
      return;
    }

    if (time < hazardNoticeUntil) {
      statusText.textContent = hazardNoticeText;
    } else if (time < finalPuzzleNoticeUntil) {
      statusText.textContent = finalPuzzleNoticeText;
    } else if (time < revealNoticeUntil) {
      statusText.textContent = revealNoticeText;
    } else if (time < clueNoticeUntil) {
      statusText.textContent = clueMessage;
    } else if (activeReadout.distance < 80) {
      statusText.textContent = `Target ${activeTargetIndex === 0 ? "A" : "B"} is close. Search ${activeReadout.directionClue} of the trail.`;
    } else if (activeReadout.distance < 180) {
      statusText.textContent = `Target ${activeTargetIndex === 0 ? "A" : "B"} signal lies ${activeReadout.directionClue}; follow the path toward the ruins.`;
    } else if (activeReadout.distance < 300) {
      statusText.textContent = `Faint signal to target ${activeTargetIndex === 0 ? "A" : "B"} ${activeReadout.directionClue}. Stay on the old trail.`;
    } else {
      statusText.textContent = `Head ${activeReadout.directionClue} toward target ${activeTargetIndex === 0 ? "A" : "B"}.`;
    }
    lastReadoutTime = time;
  }

  function update(delta, time) {
    if (found || lost) return;
    resolveDynamicCollision(time);
    let horizontal = 0;
    let vertical = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) horizontal -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) horizontal += 1;
    if (keys.has("ArrowUp") || keys.has("w")) vertical -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) vertical += 1;

    if (horizontal === 0 && vertical === 0 && mousePath.length > 0) {
      while (mousePath.length > 0) {
        const waypoint = mousePath[0];
        const distanceToWaypoint = Math.hypot(waypoint.x - player.x, waypoint.y - player.y);
        if (distanceToWaypoint >= 8) break;
        mousePath.shift();
      }
      if (mousePath.length > 0) {
        const waypoint = mousePath[0];
        const distanceToWaypoint = Math.hypot(waypoint.x - player.x, waypoint.y - player.y);
        horizontal = (waypoint.x - player.x) / distanceToWaypoint;
        vertical = (waypoint.y - player.y) / distanceToWaypoint;
      } else {
        navigationHint.textContent = "DESTINATION REACHED · CLICK FOR ANOTHER";
      }
    }

    const inputLength = Math.hypot(horizontal, vertical);
    const movementSpeed = time < hazardSlowUntil ? SPEED * 0.55 : SPEED;
    const targetVelocityX = inputLength ? horizontal / inputLength * movementSpeed : 0;
    const targetVelocityY = inputLength ? vertical / inputLength * movementSpeed : 0;
    const adjustment = (inputLength ? ACCELERATION : FRICTION) * delta;
    player.vx = approach(player.vx, targetVelocityX, adjustment);
    player.vy = approach(player.vy, targetVelocityY, adjustment);

    const previousX = player.x;
    const previousY = player.y;
    const nextX = player.x + player.vx * delta;
    const nextY = player.y + player.vy * delta;
    const horizontalObstacle = getBlockingObstacleAt(nextX, player.y);
    if (isOnIsland(nextX, player.y) && !horizontalObstacle) player.x = nextX;
    else {
      reportHazardContact(horizontalObstacle, time);
      player.vx = 0;
    }
    const verticalObstacle = getBlockingObstacleAt(player.x, nextY);
    if (isOnIsland(player.x, nextY) && !verticalObstacle) player.y = nextY;
    else {
      reportHazardContact(verticalObstacle, time);
      player.vy = 0;
    }

    const speed = Math.hypot(player.vx, player.vy);
    player.moving = speed > 9;
    const distanceMoved = Math.hypot(player.x - previousX, player.y - previousY);
    if (distanceMoved > 0) player.stepPhase += distanceMoved * 0.09;

    const facingX = player.moving ? player.vx : horizontal;
    const facingY = player.moving ? player.vy : vertical;
    if (facingX || facingY) {
      const targetFacing = Math.atan2(facingY, facingX) + Math.PI / 2;
      const facingDelta = Math.atan2(
        Math.sin(targetFacing - player.facing),
        Math.cos(targetFacing - player.facing),
      );
      player.facing += facingDelta * Math.min(1, delta * 12);
    }
    collectNearbyClues(time);
    updateFinalPuzzleControl();
    if (time - lastReadoutTime > 100) updateReadout(time);
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    if (mainMenu.hidden) {
      updateDynamicObstacles(time);
      updateTimer(time);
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
    if (
      event.key.toLowerCase() === "e" &&
      !gameScreen.hidden &&
      !menuDialog.open &&
      canOpenFinalPuzzle()
    ) {
      event.preventDefault();
      openFinalPuzzle();
      return;
    }
    const key = keyAliases[event.key];
    if (!key || gameScreen.hidden || menuDialog.open || found || lost) return;
    if (event.target === accuracySlider && key.startsWith("Arrow")) return;
    event.preventDefault();
    if (mousePath.length > 0 || mouseDestination) clearMouseCourse("KEYBOARD CONTROLS ACTIVE");
    keys.add(key);
  });

  window.addEventListener("keyup", (event) => {
    const key = keyAliases[event.key];
    if (key) keys.delete(key);
    if (!found && !lost && keys.size === 0) navigationHint.textContent = defaultNavigationHint();
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || gameScreen.hidden || found || lost) return;
    event.preventDefault();
    const bounds = canvas.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * WORLD.width;
    const y = ((event.clientY - bounds.top) / bounds.height) * WORLD.height;
    canvas.focus();
    setMouseCourse(x, y);
  });

  accuracySlider.addEventListener("input", () => {
    compassAccuracy = Number(accuracySlider.value) / 100;
    updateClueHud();
    updateTimer(performance.now());
    updateReadout(performance.now());
  });

  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", () => {
    resizeCanvas();
    resizeMenuCanvas();
  });
  resetButton.addEventListener("click", startNewSearch);
  puzzleInteractButton.addEventListener("click", openFinalPuzzle);

  function launchLevel(levelIndex) {
    if (!isLevelUnlocked(levelIndex)) return;
    selectedLevel = levelIndex;
    saveProgress();
    levelLabel.textContent = levels[selectedLevel].name.toUpperCase();
    mainMenu.hidden = true;
    gameScreen.hidden = false;
    startNewSearch();
    resizeCanvas();
    menuButton.focus();
  }

  playButton.addEventListener("click", () => launchLevel(selectedLevel));
  menuButton.addEventListener("click", () => {
    keys.clear();
    clearMouseCourse();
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
    const runeButton = event.target.closest("[data-puzzle-rune]");
    if (runeButton) {
      handleFinalPuzzleRune(runeButton.dataset.puzzleRune);
      return;
    }

    const levelButton = event.target.closest("[data-level]");
    if (levelButton) {
      if (levelButton.disabled) return;
      const nextLevel = Number(levelButton.dataset.level);
      if (!Number.isInteger(nextLevel) || !levels[nextLevel]) return;
      selectedLevel = nextLevel;
      saveProgress();
      levelLabel.textContent = levels[selectedLevel].name.toUpperCase();
      levelIndicator.textContent = `${levels[selectedLevel].name.toUpperCase()} · EXPEDITION IN PROGRESS`;
      dialogContent.querySelectorAll("[data-level]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === levelButton));
      });
      playTone(660, 0.08);
    }

    if (event.target.closest("[data-next-level]")) {
      const nextLevelIndex = selectedLevel + 1;
      if (!isLevelUnlocked(nextLevelIndex)) return;
      menuDialog.close();
      launchLevel(nextLevelIndex);
      return;
    }

    if (event.target.closest("[data-restart-level]")) {
      menuDialog.close();
      startNewSearch();
      resizeCanvas();
      canvas.focus();
      return;
    }

    if (event.target.closest("[data-return-menu]")) {
      menuDialog.close();
      menuButton.click();
      return;
    }

    if (event.target.closest("[data-exit-dismiss]")) menuDialog.close();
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
      if (found || lost) return;
      if (mousePath.length > 0 || mouseDestination) clearMouseCourse("TOUCH CONTROLS ACTIVE");
      button.setPointerCapture(event.pointerId);
      keys.add(key);
    });
    const release = () => {
      keys.delete(key);
      if (!found && !lost && keys.size === 0) navigationHint.textContent = defaultNavigationHint();
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  levelLabel.textContent = levels[selectedLevel].name.toUpperCase();
  accuracyValue.textContent = `${accuracySlider.value}%`;
  resizeMenuCanvas();
  animationFrame = window.requestAnimationFrame(frame);

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(animationFrame);
  }, { once: true });
})();
