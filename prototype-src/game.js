function bootEliteFlyer() {
(() => {
  "use strict";

  const INK = "#202522";
  const PAPER = "#f4ead7";
  const RED = "#d6502f";
  const YELLOW = "#efad28";
  const GREEN = "#567a43";

  /*
   * Expansion lives in data, not in the game loop.
   * Add pilots to PILOTS and course/boss definitions to LEVELS.
   * The current prototype unlocks the first two courses.
   */
  const PILOTS = [
    {
      id: "goon-6378",
      name: "SMOKE",
      callout: "THE HEAVY HITTER",
      image: "./assets/smoke.png",
      accent: "#d8512d",
      available: true,
      crop: { x: 0.27, y: 0.035, width: 0.44, height: 0.46 },
    },
    {
      id: "moxie",
      name: "LARRY",
      callout: "THE SHARP SHOOTER",
      image: "./assets/larry.png",
      accent: "#f3a619",
      available: true,
      crop: { x: 0.31, y: 0.035, width: 0.44, height: 0.48 },
    },
    {
      id: "stoned-phillips",
      name: "STONED PHILLIPS",
      callout: "THE CLOUD CRUISER",
      image: "./assets/stoned-phillips-v1.png",
      accent: "#6f9fb5",
      available: true,
      crop: { x: 0.24, y: 0.025, width: 0.5, height: 0.49 },
    },
    {
      id: "pyro",
      name: "PYRO",
      callout: "THE SHORT-FUSE ACE",
      image: "./assets/pyro-v1.png",
      accent: "#d96a2f",
      available: true,
      crop: { x: 0.23, y: 0.015, width: 0.54, height: 0.5 },
    },
  ];

  const ENEMY_ART = {
    cloud: "./assets/storm-cloud-v2.png",
    sunflower: "./assets/angry-sunflower-v2.png",
    seagulls: "./assets/seagull-flock-v1.png",
    lobsterClaw: "./assets/lobster-claw-v1.png",
  };

  const LEVELS = [
    {
      id: 1,
      name: "MORNING MENACE",
      eyebrow: "SUNFLOWER COUNTY",
      clearTitle: "Morning Menace cleared!",
      mode: "course",
      available: true,
      theme: "country",
      obstacles: { top: "cloud", bottom: "sunflower" },
      gateCount: 14,
      baseSpeed: 205,
      spawnSeconds: 1.72,
      gapRatio: 0.34,
      palette: {
        skyTop: "#82bdd2",
        skyBottom: "#f6d6a7",
        horizon: "#d6a658",
        cloud: "#ece8dc",
      },
    },
    {
      id: 2,
      name: "CLAW COAST",
      eyebrow: "GULLSHORE BEACH",
      clearTitle: "Claw Coast cleared!",
      mode: "course",
      available: true,
      theme: "beach",
      obstacles: { top: "seagulls", bottom: "lobsterClaw" },
      gateCount: 16,
      baseSpeed: 218,
      spawnSeconds: 1.64,
      gapRatio: 0.33,
      palette: {
        skyTop: "#79bfd6",
        skyBottom: "#f5dbc1",
        horizon: "#3d91a8",
        cloud: "#f5efe1",
      },
    },
    {
      id: 3,
      name: "BLACKBIRD BLITZ",
      eyebrow: "CROW COUNTRY",
      mode: "course",
      available: false,
      gateCount: 20,
      baseSpeed: 240,
      spawnSeconds: 1.46,
      gapRatio: 0.3,
    },
    {
      id: 4,
      name: "THE STORM KING",
      eyebrow: "BOSS REEL",
      mode: "boss",
      available: false,
      gateCount: 1,
      baseSpeed: 250,
      spawnSeconds: 2,
      gapRatio: 0.3,
    },
    {
      id: 5,
      name: "MOONLIGHT MUCK",
      eyebrow: "FIREFLY MARSH",
      mode: "course",
      available: false,
      gateCount: 22,
      baseSpeed: 255,
      spawnSeconds: 1.4,
      gapRatio: 0.29,
    },
    {
      id: 6,
      name: "CACTUS CROSSWIND",
      eyebrow: "DUSTBOWL DASH",
      mode: "course",
      available: false,
      gateCount: 24,
      baseSpeed: 270,
      spawnSeconds: 1.32,
      gapRatio: 0.28,
    },
    {
      id: 7,
      name: "STATIC STRATOSPHERE",
      eyebrow: "RADIO HEAVEN",
      mode: "course",
      available: false,
      gateCount: 26,
      baseSpeed: 285,
      spawnSeconds: 1.24,
      gapRatio: 0.27,
    },
    {
      id: 8,
      name: "THE SUN EATER",
      eyebrow: "FINAL BOSS REEL",
      mode: "boss",
      available: false,
      gateCount: 1,
      baseSpeed: 300,
      spawnSeconds: 2,
      gapRatio: 0.26,
    },
  ];

  const canvas = document.querySelector("#gameCanvas");
  const context = canvas.getContext("2d", { alpha: false });

  const ui = {
    app: document.querySelector("#app"),
    splash: document.querySelector("#splashScreen"),
    enter: document.querySelector("#enterButton"),
    hud: document.querySelector("#hud"),
    score: document.querySelector("#score"),
    hearts: document.querySelector("#hearts"),
    progress: document.querySelector("#progressBar"),
    levelBadge: document.querySelector("#levelBadge"),
    hudLevelName: document.querySelector("#hudLevelName"),
    select: document.querySelector("#selectScreen"),
    pilotGrid: document.querySelector("#pilotGrid"),
    levelPicker: document.querySelector("#levelPicker"),
    start: document.querySelector("#startButton"),
    startReelLabel: document.querySelector("#startReelLabel"),
    startReelAction: document.querySelector("#startReelAction"),
    countdown: document.querySelector("#countdownScreen"),
    countdownNumber: document.querySelector("#countdownNumber"),
    pause: document.querySelector("#pauseScreen"),
    pauseButton: document.querySelector("#pauseButton"),
    resume: document.querySelector("#resumeButton"),
    result: document.querySelector("#resultScreen"),
    resultEyebrow: document.querySelector("#resultEyebrow"),
    resultTitle: document.querySelector("#resultTitle"),
    resultCopy: document.querySelector("#resultCopy"),
    resultScore: document.querySelector("#resultScore"),
    replay: document.querySelector("#replayButton"),
    hangar: document.querySelector("#hangarButton"),
    sound: document.querySelector("#soundButton"),
    touchControls: document.querySelector("#touchControls"),
    flight: document.querySelector("#flightButton"),
    levelReel: document.querySelector("#levelReel"),
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function bindTap(element, handler) {
    if (!element) {
      throw new Error("Elite Flyer could not bind a required touch control.");
    }

    let suppressDuplicateUntil = 0;
    const press = () => {
      if (!element.disabled) element.classList.add("is-pressed");
    };
    const release = () => {
      element.classList.remove("is-pressed");
    };
    const activate = (event) => {
      release();
      if (element.disabled) return;

      const now = Date.now();
      if (now < suppressDuplicateUntil) return;
      suppressDuplicateUntil = now + 650;

      if (event.cancelable) event.preventDefault();
      handler(event);
    };

    element.addEventListener("pointerdown", press, { passive: true });
    element.addEventListener("pointercancel", release);
    element.addEventListener("pointerup", activate, { passive: false });
    element.addEventListener("touchstart", press, { passive: true });
    element.addEventListener("touchcancel", release);
    element.addEventListener("touchend", activate, { passive: false });
    element.addEventListener("click", activate);
  }

  const game = {
    status: "splash",
    selectedPilotId: PILOTS[0].id,
    selectedLevelId: LEVELS[0].id,
    nextLevelId: null,
    dimensions: { width: 960, height: 560, dpr: 1 },
    input: { thrust: false },
    muted: false,
    audio: null,
    timers: [],
    images: {},
    runtime: null,
  };

  function newRuntime() {
    return {
      initialized: true,
      y: game.dimensions.height * 0.5,
      vy: 0,
      pitch: 0,
      health: 3,
      score: 0,
      passed: 0,
      clean: 0,
      combo: 0,
      spawned: 0,
      invulnerable: 0,
      spawnTimer: 0.42,
      finishTimer: 0,
      lastTime: performance.now(),
      nextObstacleId: 1,
      obstacles: [],
      particles: [],
      ended: false,
      shake: 0,
      airRush: 0,
    };
  }

  game.runtime = newRuntime();

  function selectedPilot() {
    return PILOTS.find((pilot) => pilot.id === game.selectedPilotId) || PILOTS[0];
  }

  function currentLevel() {
    return (
      LEVELS.find((level) => level.id === game.selectedLevelId && level.available) ||
      LEVELS.find((level) => level.available) ||
      LEVELS[0]
    );
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, Math.abs(width) / 2, Math.abs(height) / 2);
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
  }

  function renderPilotCards() {
    ui.pilotGrid.replaceChildren();
    for (const [index, pilot] of PILOTS.entries()) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = [
        "pilot-card",
        pilot.name.length > 11 ? "long-name" : "",
        pilot.id === game.selectedPilotId ? "selected" : "",
        pilot.available ? "" : "locked",
      ]
        .filter(Boolean)
        .join(" ");
      card.dataset.pilot = pilot.id;
      card.disabled = !pilot.available;
      card.setAttribute(
        "aria-label",
        pilot.available ? `Choose ${pilot.name}` : `${pilot.name} is coming soon`,
      );

      if (pilot.image) {
        const image = document.createElement("img");
        image.src = pilot.image;
        image.alt = "";
        card.append(image);
      } else {
        const mystery = document.createElement("div");
        mystery.className = "pilot-mystery";
        mystery.setAttribute("aria-hidden", "true");
        mystery.textContent = "?";
        card.append(mystery);
      }

      const number = document.createElement("span");
      number.className = "pilot-number";
      number.textContent = String(index + 1).padStart(2, "0");

      const copy = document.createElement("span");
      copy.className = "pilot-copy";
      const name = document.createElement("strong");
      name.textContent = pilot.name;
      const callout = document.createElement("small");
      callout.textContent = pilot.callout;
      copy.append(name, callout);
      card.append(number, copy);

      if (!pilot.available) {
        const lock = document.createElement("span");
        lock.className = "lock-stamp";
        lock.textContent = "LOCKED";
        card.append(lock);
      }

      bindTap(card, () => {
        if (!pilot.available) return;
        game.selectedPilotId = pilot.id;
        document.documentElement.style.setProperty("--pilot", pilot.accent);
        renderPilotCards();
        playTone(420, 0.07, "square");
      });
      ui.pilotGrid.append(card);
    }
  }

  function syncSelectedLevelUi() {
    const level = currentLevel();
    ui.levelBadge.textContent = String(level.id);
    ui.hudLevelName.textContent = `REEL ${level.id} · ${level.name}`;
    ui.startReelLabel.textContent = `START REEL ${String(level.id).padStart(2, "0")}`;
    ui.startReelAction.textContent = "TAKE OFF!";
  }

  function renderLevelPicker() {
    ui.levelPicker.replaceChildren();
    for (const level of LEVELS.filter((entry) => entry.available)) {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.className = [
        "level-choice",
        level.id === game.selectedLevelId ? "selected" : "",
      ]
        .filter(Boolean)
        .join(" ");
      choice.setAttribute("aria-pressed", String(level.id === game.selectedLevelId));
      choice.setAttribute("aria-label", `Choose Reel ${level.id}: ${level.name}`);

      const number = document.createElement("span");
      number.className = "level-choice-number";
      number.textContent = String(level.id);

      const copy = document.createElement("span");
      copy.className = "level-choice-copy";
      const name = document.createElement("strong");
      name.textContent = level.name;
      const location = document.createElement("small");
      location.textContent = level.eyebrow;
      copy.append(name, location);
      choice.append(number, copy);

      bindTap(choice, () => {
        game.selectedLevelId = level.id;
        game.nextLevelId = null;
        syncSelectedLevelUi();
        renderLevelPicker();
        renderLevelReel();
        playTone(level.id === 1 ? 460 : 560, 0.08, "square");
      });
      ui.levelPicker.append(choice);
    }
  }

  function renderLevelReel() {
    ui.levelReel.replaceChildren();
    for (const level of LEVELS) {
      const cell = document.createElement("div");
      cell.className = [
        "reel-cell",
        level.available ? "active" : "",
        level.id === game.selectedLevelId ? "selected" : "",
        level.mode === "boss" ? "boss" : "",
      ]
        .filter(Boolean)
        .join(" ");
      cell.title = `${level.id}. ${level.name}${level.available ? "" : " — planned"}`;

      const number = document.createElement("span");
      number.textContent = level.mode === "boss" ? "★" : String(level.id);
      const label = document.createElement("small");
      label.textContent = level.available
        ? "LIVE"
        : level.mode === "boss"
          ? "BOSS"
          : "LOCK";
      cell.append(number, label);
      ui.levelReel.append(cell);
    }
  }

  function loadImages() {
    for (const pilot of PILOTS) {
      if (!pilot.image) continue;
      const image = new Image();
      image.src = pilot.image;
      game.images[pilot.id] = image;
    }
    for (const [key, source] of Object.entries(ENEMY_ART)) {
      const image = new Image();
      image.src = source;
      game.images[`enemy-${key}`] = image;
    }
  }

  function setStatus(status) {
    game.status = status;
    const isActive = status === "playing" || status === "paused";
    ui.splash.classList.toggle("is-hidden", status !== "splash");
    ui.select.classList.toggle("is-hidden", status !== "select");
    ui.countdown.classList.toggle("is-hidden", status !== "countdown");
    ui.pause.classList.toggle("is-hidden", status !== "paused");
    ui.result.classList.toggle("is-hidden", status !== "won" && status !== "lost");
    ui.hud.classList.toggle("is-hidden", !isActive);
    ui.touchControls.classList.toggle("is-hidden", status !== "playing");
  }

  function clearTimers() {
    for (const timer of game.timers) window.clearTimeout(timer);
    game.timers.length = 0;
  }

  function schedule(callback, delay) {
    const timer = window.setTimeout(callback, delay);
    game.timers.push(timer);
  }

  function playTone(frequency, duration, type = "sine") {
    if (game.muted) return;
    try {
      if (!game.audio) {
        game.audio = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (game.audio.state === "suspended") game.audio.resume();
      const oscillator = game.audio.createOscillator();
      const gain = game.audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, game.audio.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(45, frequency * 0.7),
        game.audio.currentTime + duration,
      );
      gain.gain.setValueAtTime(0.055, game.audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        game.audio.currentTime + duration,
      );
      oscillator.connect(gain);
      gain.connect(game.audio.destination);
      oscillator.start();
      oscillator.stop(game.audio.currentTime + duration);
    } catch {
      // Sound is optional. Do not let an audio policy block the game.
    }
  }

  function syncHud() {
    const runtime = game.runtime;
    const level = currentLevel();
    ui.score.textContent = String(Math.floor(runtime.score)).padStart(6, "0");
    ui.progress.style.width = `${Math.min(
      100,
      (runtime.passed / level.gateCount) * 100,
    )}%`;
    const hearts = [...ui.hearts.children];
    hearts.forEach((heart, index) => {
      heart.classList.toggle("empty", index >= runtime.health);
    });
    ui.hearts.setAttribute("aria-label", `${runtime.health} health remaining`);
  }

  function enterHangar() {
    if (game.status !== "splash") return;
    setStatus("select");
    playTone(520, 0.12, "triangle");
  }

  function startGame() {
    clearTimers();
    game.input.thrust = false;
    game.nextLevelId = null;
    game.runtime = newRuntime();
    syncSelectedLevelUi();
    syncHud();
    ui.countdownNumber.textContent = "3";
    setStatus("countdown");
    playTone(330, 0.08, "square");

    schedule(() => {
      ui.countdownNumber.textContent = "2";
      playTone(390, 0.08, "square");
    }, 500);
    schedule(() => {
      ui.countdownNumber.textContent = "1";
      playTone(440, 0.08, "square");
    }, 1000);
    schedule(() => {
      game.runtime.lastTime = performance.now();
      setStatus("playing");
      playTone(660, 0.18, "triangle");
    }, 1500);
  }

  function goToHangar() {
    clearTimers();
    game.input.thrust = false;
    game.runtime = newRuntime();
    syncSelectedLevelUi();
    renderLevelPicker();
    renderLevelReel();
    syncHud();
    setStatus("select");
  }

  function replayOrAdvance() {
    if (game.status === "won" && game.nextLevelId) {
      game.selectedLevelId = game.nextLevelId;
      syncSelectedLevelUi();
      renderLevelPicker();
      renderLevelReel();
    }
    startGame();
  }

  function togglePause() {
    if (game.status === "playing") {
      game.input.thrust = false;
      setStatus("paused");
    } else if (game.status === "paused") {
      game.runtime.lastTime = performance.now();
      setStatus("playing");
    }
  }

  function beginThrust() {
    if (game.status !== "playing") return;
    if (!game.input.thrust) playTone(245, 0.055, "triangle");
    game.input.thrust = true;
  }

  function endThrust() {
    game.input.thrust = false;
  }

  function bindFlightSurface(element, stopPropagation = false) {
    element.addEventListener("pointerdown", (event) => {
      if (event.cancelable) event.preventDefault();
      if (stopPropagation) event.stopPropagation();
      element.setPointerCapture?.(event.pointerId);
      beginThrust();
    });
    element.addEventListener("pointerup", endThrust);
    element.addEventListener("pointercancel", endThrust);
    element.addEventListener("pointerleave", endThrust);
    element.addEventListener(
      "touchstart",
      (event) => {
        if (event.cancelable) event.preventDefault();
        if (stopPropagation) event.stopPropagation();
        beginThrust();
      },
      { passive: false },
    );
    element.addEventListener(
      "touchend",
      (event) => {
        if (event.cancelable) event.preventDefault();
        endThrust();
      },
      { passive: false },
    );
    element.addEventListener("touchcancel", endThrust);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const oldHeight = game.dimensions.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    game.dimensions = { width: rect.width, height: rect.height, dpr };

    if (oldHeight > 0 && game.runtime) {
      game.runtime.y = (game.runtime.y / oldHeight) * rect.height;
      for (const obstacle of game.runtime.obstacles) {
        obstacle.gapY = (obstacle.gapY / oldHeight) * rect.height;
        obstacle.gapSize = (obstacle.gapSize / oldHeight) * rect.height;
      }
    }
  }

  function burst(runtime, x, y, color, amount = 12) {
    for (let i = 0; i < amount; i += 1) {
      const angle = (Math.PI * 2 * i) / amount + Math.random() * 0.35;
      const speed = 55 + Math.random() * 125;
      runtime.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        size: 3 + Math.random() * 6,
        color,
        shape: i % 3,
        rotation: angle,
        spin: (Math.random() - 0.5) * 8,
      });
    }
  }

  function takeHit(runtime, x, y) {
    if (runtime.invulnerable > 0 || runtime.ended) return;
    runtime.health -= 1;
    runtime.combo = 0;
    runtime.invulnerable = 1.45;
    runtime.vy = -190;
    runtime.shake = 0.32;
    burst(runtime, x, y, RED, 18);
    playTone(105, 0.32, "sawtooth");
    syncHud();

    if (runtime.health <= 0) {
      runtime.ended = true;
      schedule(() => finishRun(false), 360);
    }
  }

  function finishRun(won) {
    const runtime = game.runtime;
    const level = currentLevel();
    if (won) {
      const nextLevel = LEVELS.find(
        (entry) => entry.available && entry.id > level.id,
      );
      game.nextLevelId = nextLevel?.id || null;
      runtime.score += runtime.health * 500 + runtime.clean * 75;
      ui.resultEyebrow.textContent = "REEL COMPLETE";
      ui.resultTitle.textContent = level.clearTitle || `${level.name} cleared!`;
      ui.resultCopy.innerHTML = `${selectedPilot().name} threaded <strong>${runtime.clean}</strong> clean gates through ${level.eyebrow} and brought the crate home with <strong>${runtime.health}</strong> heart${runtime.health === 1 ? "" : "s"}.`;
      ui.replay.textContent = nextLevel
        ? `NEXT REEL ${String(nextLevel.id).padStart(2, "0")}`
        : "RUN IT BACK";
      ui.hangar.textContent = "HANGAR";
      playTone(780, 0.18, "triangle");
      schedule(() => playTone(980, 0.22, "triangle"), 140);
      setStatus("won");
    } else {
      game.nextLevelId = null;
      ui.resultEyebrow.textContent = "CRASHED REEL";
      ui.resultTitle.textContent =
        level.theme === "beach" ? "The coast bites back!" : "The sky bites back!";
      ui.resultCopy.innerHTML = `You cleared <strong>${runtime.passed}</strong> of ${level.gateCount} gates and landed <strong>${runtime.clean}</strong> clean passes.`;
      ui.replay.textContent = "FLY AGAIN";
      ui.hangar.textContent = "CHANGE PILOT";
      setStatus("lost");
    }
    ui.resultScore.textContent = String(Math.floor(runtime.score)).padStart(6, "0");
    syncHud();
  }

  function update(runtime, dt, time) {
    const { width, height } = game.dimensions;
    const level = currentLevel();
    const planeX = Math.max(92, width * 0.19);
    const planeRadius = width < 520 ? 24 : 31;

    runtime.invulnerable = Math.max(0, runtime.invulnerable - dt);
    runtime.shake = Math.max(0, runtime.shake - dt);
    runtime.airRush += dt * (game.input.thrust ? 2.8 : 1.15);
    const acceleration = game.input.thrust ? -880 : 560;
    runtime.vy += acceleration * dt;
    runtime.vy *= Math.pow(0.985, dt * 60);
    runtime.vy = clamp(runtime.vy, -350, 315);
    runtime.y += runtime.vy * dt;
    runtime.pitch +=
      (clamp(runtime.vy / 650, -0.34, 0.42) - runtime.pitch) *
      Math.min(1, dt * 8);

    if (runtime.y < 43) {
      runtime.y = 43;
      takeHit(runtime, planeX, runtime.y);
    }
    if (runtime.y > height - 43) {
      runtime.y = height - 43;
      takeHit(runtime, planeX, runtime.y);
    }

    runtime.spawnTimer -= dt;
    if (runtime.spawnTimer <= 0 && runtime.spawned < level.gateCount) {
      const gapSize = clamp(height * level.gapRatio, 158, 250);
      const margin = Math.max(82, height * 0.13);
      const minCenter = margin + gapSize / 2;
      const maxCenter = height - margin - gapSize / 2;
      const gapY =
        maxCenter > minCenter
          ? minCenter + Math.random() * (maxCenter - minCenter)
          : height / 2;

      runtime.obstacles.push({
        id: runtime.nextObstacleId,
        x: width + 110,
        width: clamp(width * 0.13, 108, 142),
        gapY,
        gapSize,
        phase: Math.random() * Math.PI * 2,
        bob: 5 + Math.random() * 11,
        passed: false,
        hit: false,
      });
      runtime.nextObstacleId += 1;
      runtime.spawned += 1;
      runtime.spawnTimer = level.spawnSeconds;
    }

    const speed = Math.max(165, Math.min(level.baseSpeed, width * 0.24));
    for (const obstacle of runtime.obstacles) {
      obstacle.x -= speed * dt;
      const center =
        obstacle.gapY + Math.sin(time * 1.35 + obstacle.phase) * obstacle.bob;
      const topEnd = center - obstacle.gapSize / 2;
      const bottomStart = center + obstacle.gapSize / 2;
      const overlapsX =
        planeX + planeRadius > obstacle.x &&
        planeX - planeRadius < obstacle.x + obstacle.width;
      const hitsY =
        runtime.y - planeRadius < topEnd ||
        runtime.y + planeRadius > bottomStart;

      if (overlapsX && hitsY && !obstacle.hit) {
        obstacle.hit = true;
        takeHit(runtime, planeX, runtime.y);
      }

      if (!obstacle.passed && obstacle.x + obstacle.width < planeX - planeRadius) {
        obstacle.passed = true;
        runtime.passed += 1;
        if (!obstacle.hit) {
          runtime.clean += 1;
          runtime.combo += 1;
          runtime.score += 220 + runtime.combo * 35;
          burst(runtime, planeX + 20, runtime.y, YELLOW, 8);
          playTone(500 + Math.min(runtime.combo, 8) * 26, 0.09, "square");
        } else {
          runtime.combo = 0;
          runtime.score += 75;
        }
        syncHud();
        if (runtime.passed >= level.gateCount) runtime.finishTimer = 0.72;
      }
    }

    runtime.obstacles = runtime.obstacles.filter(
      (obstacle) => obstacle.x > -obstacle.width - 120,
    );
    runtime.score += dt * 12;

    for (const particle of runtime.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 120 * dt;
      particle.rotation += particle.spin * dt;
    }
    runtime.particles = runtime.particles.filter((particle) => particle.life > 0);

    if (runtime.finishTimer > 0) {
      runtime.finishTimer -= dt;
      if (runtime.finishTimer <= 0 && !runtime.ended) {
        runtime.ended = true;
        finishRun(true);
      }
    }
  }

  function drawBackgroundCloud(ctx, x, y, scale, opacity) {
    const puffs = [
      [-36, 5, 24],
      [-15, -10, 31],
      [14, -13, 35],
      [40, 6, 24],
      [8, 9, 37],
    ];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = "#f7f0df";
    ctx.strokeStyle = "rgba(32, 37, 34, 0.34)";
    ctx.lineWidth = 3;
    for (const [px, py, radius] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHillBand(ctx, width, height, time, baseY, color, amplitude, speed) {
    const segment = 170;
    const offset = (time * speed) % segment;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-segment, height + 10);
    ctx.lineTo(-segment, baseY);
    for (let x = -segment - offset; x < width + segment; x += segment) {
      const lift = amplitude * (0.75 + ((Math.floor(x / segment) + 9) % 3) * 0.12);
      ctx.quadraticCurveTo(x + segment * 0.5, baseY - lift, x + segment, baseY);
    }
    ctx.lineTo(width + segment, height + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBeachSky(ctx, width, height, time) {
    const horizonY = height * 0.6;
    const shoreY = height * 0.83;
    const skyGradient = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGradient.addColorStop(0, "#60acd0");
    skyGradient.addColorStop(0.7, "#9dd4df");
    skyGradient.addColorStop(1, "#f6dfbd");
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, width, horizonY + 2);

    const sunX = width * 0.79;
    const sunY = height * 0.2;
    const sunR = clamp(height * 0.064, 27, 48);
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(time * 0.035);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let ray = 0; ray < 14; ray += 1) {
      const angle = (Math.PI * 2 * ray) / 14;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * sunR * 1.2, Math.sin(angle) * sunR * 1.2);
      ctx.lineTo(Math.cos(angle) * sunR * 1.5, Math.sin(angle) * sunR * 1.5);
      ctx.stroke();
    }
    const sunGradient = ctx.createLinearGradient(0, -sunR, 0, sunR);
    sunGradient.addColorStop(0, "#ffe383");
    sunGradient.addColorStop(1, "#efa62b");
    ctx.fillStyle = sunGradient;
    ctx.beginPath();
    ctx.arc(0, 0, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const cloudTravel = width + 360;
    for (let index = 0; index < 4; index += 1) {
      const raw = index * (cloudTravel / 3) - time * (7 + index * 1.6);
      const cloudX = ((raw % cloudTravel) + cloudTravel) % cloudTravel - 170;
      drawBackgroundCloud(
        ctx,
        cloudX,
        height * (0.22 + (index % 2) * 0.13),
        0.38 + (index % 3) * 0.1,
        0.18,
      );
    }

    const oceanGradient = ctx.createLinearGradient(0, horizonY, 0, shoreY);
    oceanGradient.addColorStop(0, "#3b91aa");
    oceanGradient.addColorStop(0.52, "#4da8b8");
    oceanGradient.addColorStop(1, "#73c0bd");
    ctx.fillStyle = oceanGradient;
    ctx.fillRect(0, horizonY, width, shoreY - horizonY + 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();

    ctx.save();
    ctx.lineCap = "round";
    for (let row = 0; row < 5; row += 1) {
      const y = horizonY + 20 + row * ((shoreY - horizonY - 28) / 4);
      const segment = 74 + row * 8;
      const offset = (time * (12 + row * 3)) % segment;
      ctx.strokeStyle = row % 2 ? "rgba(32, 37, 34, 0.28)" : "rgba(255, 247, 231, 0.72)";
      ctx.lineWidth = row % 2 ? 3 : 4;
      for (let x = -segment - offset; x < width + segment; x += segment) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(
          x + segment * 0.2,
          y - 7,
          x + segment * 0.32,
          y - 7,
          x + segment * 0.5,
          y,
        );
        ctx.bezierCurveTo(
          x + segment * 0.68,
          y + 7,
          x + segment * 0.8,
          y + 7,
          x + segment,
          y,
        );
        ctx.stroke();
      }
    }
    ctx.restore();

    const sailX = ((width * 0.52 - time * 9) % (width + 120)) + 60;
    ctx.save();
    ctx.translate(sailX, horizonY - 7);
    ctx.globalAlpha = 0.68;
    ctx.strokeStyle = INK;
    ctx.fillStyle = PAPER;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -39);
    ctx.lineTo(2, -4);
    ctx.lineTo(31, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(-25, 2);
    ctx.quadraticCurveTo(0, 14, 28, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const sandGradient = ctx.createLinearGradient(0, shoreY, 0, height);
    sandGradient.addColorStop(0, "#f2d08d");
    sandGradient.addColorStop(1, "#c99150");
    ctx.fillStyle = sandGradient;
    ctx.fillRect(0, shoreY, width, height - shoreY);

    const foamOffset = (time * 18) % 88;
    ctx.fillStyle = "#fff3d7";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-90, shoreY + 7);
    for (let x = -90 - foamOffset; x < width + 120; x += 88) {
      ctx.quadraticCurveTo(x + 22, shoreY - 5, x + 44, shoreY + 8);
      ctx.quadraticCurveTo(x + 66, shoreY + 20, x + 88, shoreY + 7);
    }
    ctx.lineTo(width + 100, shoreY + 26);
    ctx.lineTo(-100, shoreY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawHillBand(
      ctx,
      width,
      height,
      time,
      height * 0.965,
      "#d6a55f",
      height * 0.055,
      9,
    );

    ctx.save();
    ctx.globalAlpha = 0.46;
    ctx.strokeStyle = "#7b5737";
    ctx.fillStyle = "#f4e0a4";
    ctx.lineWidth = 2.5;
    const shellTravel = width + 140;
    for (let index = 0; index < 8; index += 1) {
      const shellX =
        ((index * 137 - time * 20) % shellTravel + shellTravel) % shellTravel -
        70;
      const shellY = height * (0.9 + (index % 3) * 0.025);
      ctx.save();
      ctx.translate(shellX, shellY);
      ctx.rotate((index % 2 ? -1 : 1) * 0.25);
      ctx.beginPath();
      ctx.arc(0, 0, 7 + (index % 2) * 2, Math.PI, Math.PI * 2);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    const rush = game.status === "playing" ? (game.input.thrust ? 1 : 0.62) : 0.2;
    ctx.save();
    ctx.globalAlpha = 0.1 + rush * 0.12;
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let index = 0; index < 7; index += 1) {
      const span = 44 + (index % 3) * 26;
      const travel = width + span + 140;
      const x = width - ((time * (92 + index * 13) + index * 179) % travel);
      const y = height * (0.14 + ((index * 0.149) % 0.62));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + span * rush, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPaperSky(ctx, width, height, time) {
    const level = currentLevel();
    if (level.theme === "beach") {
      drawBeachSky(ctx, width, height, time);
      return;
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#69acc8");
    gradient.addColorStop(0.48, level.palette.skyTop);
    gradient.addColorStop(0.78, level.palette.skyBottom);
    gradient.addColorStop(1, "#d49c4e");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 2.5;
    for (let line = 0; line < 6; line += 1) {
      const y = height * (0.15 + line * 0.105);
      ctx.beginPath();
      for (let x = -45; x <= width + 45; x += 30) {
        const wave = Math.sin(x * 0.011 + time * 0.16 + line * 0.8) * 4;
        if (x === -45) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    ctx.restore();

    const sunX = width * 0.78;
    const sunY = height * 0.2;
    const sunR = clamp(height * 0.072, 30, 54);
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(Math.sin(time * 0.34) * 0.045);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 16);
      ctx.fillStyle = i % 2 ? "#f0a92a" : "#ffd35b";
      roundedRect(ctx, sunR * 0.84, -4.5, sunR * (i % 2 ? 0.42 : 0.56), 9, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    const sunGradient = ctx.createLinearGradient(0, -sunR, 0, sunR);
    sunGradient.addColorStop(0, "#ffe37c");
    sunGradient.addColorStop(1, "#efa52b");
    ctx.fillStyle = sunGradient;
    ctx.beginPath();
    ctx.arc(0, 0, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(-sunR * 0.28, -sunR * 0.08, 4, 7, -0.12, 0, Math.PI * 2);
    ctx.ellipse(sunR * 0.28, -sunR * 0.08, 4, 7, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, sunR * 0.11, sunR * 0.29, 0.12, Math.PI - 0.12);
    ctx.stroke();
    ctx.fillStyle = "rgba(214, 80, 47, 0.4)";
    ctx.beginPath();
    ctx.ellipse(-sunR * 0.46, sunR * 0.18, 7, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(sunR * 0.46, sunR * 0.18, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const cloudTravel = width + 320;
    for (let i = 0; i < 5; i += 1) {
      const raw = i * (cloudTravel / 4) - time * (10 + i * 2.2);
      const cloudX = ((raw % cloudTravel) + cloudTravel) % cloudTravel - 150;
      drawBackgroundCloud(
        ctx,
        cloudX,
        height * (0.21 + (i % 3) * 0.12),
        0.48 + (i % 2) * 0.18,
        0.22 + (i % 3) * 0.05,
      );
    }

    drawHillBand(ctx, width, height, time, height * 0.82, "#80975e", height * 0.13, 7);
    drawHillBand(ctx, width, height, time, height * 0.9, "#59774b", height * 0.1, 13);

    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = "#f7d87a";
    ctx.lineWidth = 3;
    const grassOffset = (time * 22) % 34;
    for (let x = -34 - grassOffset; x < width + 34; x += 34) {
      const base = height + 4;
      const top = height * 0.9 + Math.sin(x * 0.08) * 9;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + 5, top + 22, x + 2, top);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x - 4, top + 14, 8, 3, -0.55, 0, Math.PI * 2);
      ctx.ellipse(x + 8, top + 22, 8, 3, 0.55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    const rush = game.status === "playing" ? (game.input.thrust ? 1 : 0.62) : 0.2;
    ctx.save();
    ctx.globalAlpha = 0.12 + rush * 0.13;
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i += 1) {
      const span = 45 + (i % 4) * 23;
      const travel = width + span + 140;
      const x = width - (((time * (90 + i * 12) + i * 177) % travel));
      const y = height * (0.16 + ((i * 0.137) % 0.65));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + span * rush, y + Math.sin(time + i) * 2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.065;
    ctx.fillStyle = INK;
    const grainOffset = Math.floor(time * 12) % 13;
    for (let y = grainOffset; y < height; y += 17) {
      for (let x = (y * 7) % 19; x < width; x += 29) {
        ctx.fillRect(x, y, 1.3, 1.3);
      }
    }
    ctx.restore();
  }

  function imageReady(image) {
    return image && image.complete && image.naturalWidth > 0;
  }

  function drawCloudMenace(ctx, x, width, endY, time, phase) {
    const image = game.images["enemy-cloud"];
    if (!imageReady(image)) {
      drawCloudFallback(ctx, x, width, endY, time, phase);
      return;
    }

    const centerX = x + width / 2;
    const spriteWidth = clamp(width * 1.48, 146, 194);
    const spriteHeight = clamp(
      spriteWidth * (image.naturalHeight / image.naturalWidth),
      120,
      188,
    );
    const spriteBottom = endY + 5;
    const spriteTop = spriteBottom - spriteHeight;
    const bankBottom = spriteTop + spriteHeight * 0.36;
    const wobble = Math.sin(time * 2.45 + phase) * 0.035;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const bankGradient = ctx.createLinearGradient(0, -20, 0, bankBottom + 22);
    bankGradient.addColorStop(0, "#738995");
    bankGradient.addColorStop(0.56, "#596c77");
    bankGradient.addColorStop(1, "#3f515b");
    ctx.fillStyle = bankGradient;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(centerX - width * 0.37, -28);
    ctx.lineTo(centerX + width * 0.37, -28);
    ctx.bezierCurveTo(
      centerX + width * 0.4,
      bankBottom * 0.25,
      centerX + width * 0.3,
      bankBottom * 0.68,
      centerX + width * 0.23,
      bankBottom,
    );
    ctx.quadraticCurveTo(
      centerX,
      bankBottom + 23,
      centerX - width * 0.23,
      bankBottom,
    );
    ctx.bezierCurveTo(
      centerX - width * 0.3,
      bankBottom * 0.68,
      centerX - width * 0.4,
      bankBottom * 0.25,
      centerX - width * 0.37,
      -28,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(231, 241, 239, 0.52)";
    ctx.lineWidth = 3;
    for (const offset of [-0.2, 0, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(centerX + width * offset, -10);
      ctx.bezierCurveTo(
        centerX + width * (offset + 0.05),
        bankBottom * 0.3,
        centerX + width * (offset - 0.04),
        bankBottom * 0.64,
        centerX + width * offset * 0.72,
        bankBottom - 8,
      );
      ctx.stroke();
    }

    ctx.strokeStyle = "#e8bc43";
    ctx.lineWidth = 4;
    const boltY = Math.max(25, bankBottom * 0.52);
    ctx.beginPath();
    ctx.moveTo(centerX - 9, boltY - 18);
    ctx.lineTo(centerX + 3, boltY - 5);
    ctx.lineTo(centerX - 4, boltY + 3);
    ctx.lineTo(centerX + 10, boltY + 19);
    ctx.stroke();

    ctx.translate(centerX, spriteBottom - spriteHeight / 2);
    ctx.rotate(wobble);
    ctx.filter = "drop-shadow(4px 6px 0 rgba(32, 37, 34, 0.32))";
    ctx.drawImage(
      image,
      -spriteWidth / 2,
      -spriteHeight / 2,
      spriteWidth,
      spriteHeight,
    );
    ctx.restore();
  }

  function drawCloudFallback(ctx, x, width, endY, time, phase) {
    const centerX = x + width / 2;
    const headY = endY - 46;
    const wobble = Math.sin(time * 2.55 + phase) * 3.5;
    const snarl = Math.sin(time * 5 + phase) * 1.5;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const tendrils = [
      {
        start: centerX - 35,
        end: centerX - 37,
        pull: -17,
        phase: 0,
      },
      {
        start: centerX + 27,
        end: centerX + 35,
        pull: 19,
        phase: 1.4,
      },
      {
        start: centerX - 3,
        end: centerX + 2,
        pull: 11,
        phase: 2.7,
      },
    ];
    for (const [index, tendril] of tendrils.entries()) {
      const sway = Math.sin(time * 1.4 + phase + tendril.phase) * 7;
      ctx.strokeStyle = INK;
      ctx.lineWidth = index === 2 ? 19 : 27;
      ctx.beginPath();
      ctx.moveTo(tendril.start, -34);
      ctx.bezierCurveTo(
        tendril.start + tendril.pull,
        endY * 0.32,
        tendril.end - tendril.pull + sway,
        endY * 0.68,
        tendril.end,
        headY - 5,
      );
      ctx.stroke();
      ctx.strokeStyle = index === 2 ? "#c0c9c6" : "#d8ddda";
      ctx.lineWidth = index === 2 ? 11 : 17;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tendril.start - 3, -20);
      ctx.bezierCurveTo(
        tendril.start + tendril.pull - 7,
        endY * 0.32,
        tendril.end - tendril.pull - 4 + sway,
        endY * 0.62,
        tendril.end - 5,
        headY - 18,
      );
      ctx.stroke();
    }

    ctx.strokeStyle = INK;
    ctx.fillStyle = "#e3b63e";
    ctx.lineWidth = 4;
    const boltY = Math.max(18, headY * 0.42);
    for (const boltX of [centerX - 38, centerX + 31]) {
      ctx.beginPath();
      ctx.moveTo(boltX - 5, boltY - 13);
      ctx.lineTo(boltX + 4, boltY - 3);
      ctx.lineTo(boltX - 1, boltY + 4);
      ctx.lineTo(boltX + 8, boltY + 16);
      ctx.stroke();
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    const puffs = [
      [-44, 2, 32],
      [-23, -25, 36],
      [12, -28, 40],
      [44, -1, 32],
      [8, 13, 45],
      [-24, 14, 37],
    ];

    ctx.fillStyle = "#8f9a98";
    ctx.globalAlpha = 0.56;
    for (const [px, py, radius] of puffs) {
      ctx.beginPath();
      ctx.arc(
        centerX + px + 4,
        headY + py + wobble + 7,
        radius,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const cloudGradient = ctx.createLinearGradient(0, headY - 75, 0, headY + 55);
    cloudGradient.addColorStop(0, "#fbf7ea");
    cloudGradient.addColorStop(
      0.58,
      currentLevel().palette?.cloud || "#ece8dc",
    );
    cloudGradient.addColorStop(1, "#c9d0cc");
    ctx.fillStyle = cloudGradient;
    for (const [px, py, radius] of puffs) {
      ctx.beginPath();
      ctx.arc(centerX + px, headY + py + wobble, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.62)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(centerX - 19, headY - 30 + wobble, 20, 3.65, 5.55);
    ctx.stroke();

    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.save();
    ctx.translate(centerX - 21, headY - 5 + wobble);
    ctx.rotate(-0.22);
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(2, 2, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(centerX + 21, headY - 5 + wobble);
    ctx.rotate(0.22);
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(-2, 2, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(centerX - 36, headY - 27 + wobble);
    ctx.quadraticCurveTo(
      centerX - 24,
      headY - 32 + wobble,
      centerX - 9,
      headY - 18 + wobble,
    );
    ctx.moveTo(centerX + 36, headY - 27 + wobble);
    ctx.quadraticCurveTo(
      centerX + 24,
      headY - 32 + wobble,
      centerX + 9,
      headY - 18 + wobble,
    );
    ctx.stroke();

    ctx.fillStyle = "#7e2f2b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(centerX - 26, headY + 19 + wobble);
    ctx.quadraticCurveTo(
      centerX,
      headY + 7 + wobble + snarl,
      centerX + 26,
      headY + 19 + wobble,
    );
    ctx.quadraticCurveTo(
      centerX + 17,
      headY + 46 + wobble,
      centerX,
      headY + 44 + wobble,
    );
    ctx.quadraticCurveTo(
      centerX - 17,
      headY + 46 + wobble,
      centerX - 26,
      headY + 19 + wobble,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(centerX - 20, headY + 18 + wobble);
    ctx.lineTo(centerX - 10, headY + 31 + wobble);
    ctx.lineTo(centerX - 2, headY + 15 + wobble);
    ctx.lineTo(centerX + 7, headY + 30 + wobble);
    ctx.lineTo(centerX + 18, headY + 17 + wobble);
    ctx.fill();

    ctx.fillStyle = "#df6950";
    ctx.beginPath();
    ctx.ellipse(
      centerX,
      headY + 38 + wobble,
      11,
      5,
      0,
      Math.PI,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  function drawSunflowerMenace(ctx, x, width, startY, height, time, phase) {
    const image = game.images["enemy-sunflower"];
    if (!imageReady(image)) {
      drawSunflowerFallback(ctx, x, width, startY, height, time, phase);
      return;
    }

    const centerX = x + width / 2;
    const sway = Math.sin(time * 2.1 + phase) * 7;
    const spriteWidth = clamp(width * 1.5, 150, 198);
    const spriteHeight = clamp(
      spriteWidth * (image.naturalHeight / image.naturalWidth),
      142,
      214,
    );
    const spriteTop = startY - 4;
    const spriteBottom = spriteTop + spriteHeight;
    const anchorX = centerX + sway;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.strokeStyle = INK;
    ctx.lineWidth = 27;
    ctx.beginPath();
    ctx.moveTo(centerX + 4, height + 26);
    ctx.bezierCurveTo(
      centerX - 18,
      height * 0.76,
      centerX + 19,
      Math.max(spriteBottom + 35, height * 0.62),
      anchorX,
      spriteBottom - 34,
    );
    ctx.stroke();
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.strokeStyle = "#a6bd70";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX, height + 22);
    ctx.bezierCurveTo(
      centerX - 22,
      height * 0.76,
      centerX + 13,
      Math.max(spriteBottom + 35, height * 0.62),
      anchorX - 5,
      spriteBottom - 34,
    );
    ctx.stroke();

    ctx.fillStyle = "#e8b846";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    for (const direction of [-1, 1]) {
      const thornY = Math.min(height - 55, spriteBottom + 72 + direction * 44);
      ctx.beginPath();
      ctx.moveTo(centerX + direction * 8, thornY);
      ctx.lineTo(centerX + direction * 25, thornY - 8);
      ctx.lineTo(centerX + direction * 9, thornY + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.translate(anchorX, spriteTop + spriteHeight / 2);
    ctx.rotate(Math.sin(time * 2.1 + phase) * 0.025);
    ctx.filter = "drop-shadow(4px 6px 0 rgba(32, 37, 34, 0.3))";
    ctx.drawImage(
      image,
      -spriteWidth / 2,
      -spriteHeight / 2,
      spriteWidth,
      spriteHeight,
    );
    ctx.restore();
  }

  function drawSunflowerFallback(ctx, x, width, startY, height, time, phase) {
    const centerX = x + width / 2;
    const headY = startY + 58;
    const sway = Math.sin(time * 2.05 + phase) * 7;
    const pulse = 1 + Math.sin(time * 3.2 + phase) * 0.018;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = INK;
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(centerX + 4, height + 20);
    ctx.bezierCurveTo(
      centerX - 18,
      height * 0.74,
      centerX + 21,
      height * 0.6,
      centerX + sway,
      headY + 32,
    );
    ctx.stroke();
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 17;
    ctx.stroke();
    ctx.strokeStyle = "#91a95f";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX - 1, height + 20);
    ctx.bezierCurveTo(
      centerX - 23,
      height * 0.74,
      centerX + 14,
      height * 0.6,
      centerX + sway - 5,
      headY + 38,
    );
    ctx.stroke();

    const leafGradient = ctx.createLinearGradient(
      centerX - 70,
      headY + 70,
      centerX + 70,
      headY + 175,
    );
    leafGradient.addColorStop(0, "#77944e");
    leafGradient.addColorStop(1, "#405f39");
    ctx.fillStyle = leafGradient;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(centerX - 4, Math.min(height - 35, headY + 115));
    ctx.bezierCurveTo(
      centerX - 58,
      headY + 76,
      centerX - 74,
      headY + 120,
      centerX - 14,
      headY + 136,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#b5c77a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX - 8, Math.min(height - 35, headY + 115));
    ctx.quadraticCurveTo(centerX - 35, headY + 109, centerX - 60, headY + 108);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(centerX + 7, Math.min(height - 22, headY + 155));
    ctx.bezierCurveTo(
      centerX + 63,
      headY + 117,
      centerX + 76,
      headY + 165,
      centerX + 15,
      headY + 178,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#b5c77a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX + 10, Math.min(height - 22, headY + 155));
    ctx.quadraticCurveTo(centerX + 39, headY + 148, centerX + 64, headY + 151);
    ctx.stroke();

    ctx.fillStyle = "#e1ad38";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    for (const thorn of [-1, 1]) {
      const thornY = headY + 205 + thorn * 36;
      ctx.beginPath();
      ctx.moveTo(centerX + thorn * 8, thornY);
      ctx.lineTo(centerX + thorn * 23, thornY - 8);
      ctx.lineTo(centerX + thorn * 9, thornY + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.translate(sway, 0);
    ctx.translate(centerX, headY);
    ctx.scale(pulse, pulse);
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 16 + Math.sin(time + phase) * 0.022);
      ctx.fillStyle = i % 2 ? "#f0a326" : "#ffd24f";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, -42, 14, 27, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 244, 166, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-3, -34);
      ctx.quadraticCurveTo(-5, -48, 0, -57);
      ctx.stroke();
      ctx.restore();
    }

    const faceGradient = ctx.createLinearGradient(0, -39, 0, 41);
    faceGradient.addColorStop(0, "#b87337");
    faceGradient.addColorStop(1, "#713d28");
    ctx.fillStyle = faceGradient;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 41, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(45, 35, 28, 0.32)";
    for (let seed = 0; seed < 14; seed += 1) {
      const angle = seed * 2.4;
      const radius = 12 + (seed % 3) * 8;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        2.4,
        1.4,
        angle,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(-16, -7, 9, 12, -0.24, 0, Math.PI * 2);
    ctx.ellipse(16, -7, 9, 12, 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(-12, -5, 4, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(12, -5, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-30, -29);
    ctx.quadraticCurveTo(-19, -31, -7, -18);
    ctx.moveTo(30, -29);
    ctx.quadraticCurveTo(19, -31, 7, -18);
    ctx.stroke();

    ctx.fillStyle = "#55281f";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-23, 20);
    ctx.quadraticCurveTo(0, 5, 23, 20);
    ctx.quadraticCurveTo(13, 40, 0, 39);
    ctx.quadraticCurveTo(-13, 40, -23, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(-15, 17);
    ctx.lineTo(-7, 29);
    ctx.lineTo(0, 15);
    ctx.lineTo(8, 29);
    ctx.lineTo(16, 17);
    ctx.fill();

    ctx.fillStyle = "#d75f45";
    ctx.beginPath();
    ctx.ellipse(0, 34, 10, 4, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSeagullFlock(ctx, x, width, endY, time, phase) {
    const image = game.images["enemy-seagulls"];
    if (!imageReady(image)) {
      drawSeagullFlockFallback(ctx, x, width, endY, time, phase);
      return;
    }

    const centerX = x + width / 2;
    const baseWidth = clamp(width * 1.48, 158, 208);
    const imageRatio = image.naturalHeight / image.naturalWidth;
    let flockBottom = endY + 12;
    let scale = 1;

    ctx.save();
    ctx.lineJoin = "round";
    for (let row = 0; row < 3 && flockBottom > -50; row += 1) {
      const spriteWidth = baseWidth * scale;
      const spriteHeight = spriteWidth * imageRatio;
      const drift =
        Math.sin(time * (2.15 + row * 0.16) + phase + row * 1.4) *
        (5 + row * 2);
      const rotation =
        Math.sin(time * 2.6 + phase + row * 0.85) * 0.026 +
        (row % 2 ? -0.022 : 0.018);

      ctx.save();
      ctx.globalAlpha = 1 - row * 0.12;
      ctx.translate(centerX + drift, flockBottom - spriteHeight / 2);
      ctx.rotate(rotation);
      if (row % 2) ctx.scale(-1, 1);
      ctx.filter = "drop-shadow(4px 5px 0 rgba(32, 37, 34, 0.26))";
      ctx.drawImage(
        image,
        -spriteWidth / 2,
        -spriteHeight / 2,
        spriteWidth,
        spriteHeight,
      );
      ctx.restore();

      flockBottom -= spriteHeight * 0.68;
      scale *= 0.76;
    }

    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let trail = 0; trail < 3; trail += 1) {
      const y = Math.max(10, endY - 30 - trail * 34);
      ctx.beginPath();
      ctx.moveTo(centerX - 28 + trail * 16, y);
      ctx.lineTo(centerX + 3 + trail * 16, y - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSeagullFlockFallback(ctx, x, width, endY, time, phase) {
    const centerX = x + width / 2;
    const birds = [
      [-36, -18, 0.72],
      [11, -34, 0.62],
      [-5, 10, 1],
      [38, 18, 0.7],
      [-34, 45, 0.58],
      [12, 58, 0.5],
    ];
    const groupHeight = 112;
    const rows = Math.max(1, Math.min(3, Math.ceil(endY / groupHeight)));

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (let row = 0; row < rows; row += 1) {
      const anchorY = endY - row * groupHeight - 54;
      for (const [birdX, birdY, birdScale] of birds) {
        const flap = Math.sin(time * 7 + phase + birdX * 0.08) * 4;
        ctx.save();
        ctx.translate(centerX + birdX * birdScale, anchorY + birdY * birdScale);
        ctx.scale(birdScale, birdScale);
        ctx.fillStyle = "#f6f0df";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-7, -2);
        ctx.quadraticCurveTo(-22, -20 - flap, -30, -9);
        ctx.quadraticCurveTo(-17, -4, -4, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(5, -3);
        ctx.quadraticCurveTo(21, -21 + flap, 31, -10);
        ctx.quadraticCurveTo(17, -4, 5, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = YELLOW;
        ctx.beginPath();
        ctx.moveTo(15, -4);
        ctx.lineTo(28, 1);
        ctx.lineTo(15, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(9, -4, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawLobsterClaw(ctx, x, width, startY, height, time, phase) {
    const image = game.images["enemy-lobsterClaw"];
    if (!imageReady(image)) {
      drawLobsterClawFallback(ctx, x, width, startY, height, time, phase);
      return;
    }

    const centerX = x + width / 2;
    const sway = Math.sin(time * 1.85 + phase) * 7;
    const spriteHeight = Math.max(190, height - startY + 46);
    const naturalWidth =
      spriteHeight * (image.naturalWidth / image.naturalHeight) * 1.08;
    const spriteWidth = clamp(naturalWidth, width * 0.76, width * 1.14);
    const flip = Math.sin(phase) < 0 ? -1 : 1;

    ctx.save();
    ctx.translate(centerX + sway, height + 30);
    ctx.rotate(Math.sin(time * 1.85 + phase) * 0.025);
    ctx.scale(flip, 1);
    ctx.filter = "drop-shadow(5px 6px 0 rgba(32, 37, 34, 0.3))";
    ctx.drawImage(
      image,
      -spriteWidth / 2,
      -spriteHeight,
      spriteWidth,
      spriteHeight,
    );
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = PAPER;
    ctx.fillStyle = "rgba(113, 192, 189, 0.72)";
    ctx.lineWidth = 4;
    for (const direction of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(centerX + direction * 8, height + 4);
      ctx.quadraticCurveTo(
        centerX + direction * 28,
        height - 24 - Math.sin(time * 4 + phase) * 5,
        centerX + direction * 50,
        height - 8,
      );
      ctx.quadraticCurveTo(
        centerX + direction * 28,
        height - 4,
        centerX + direction * 8,
        height + 4,
      );
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLobsterClawFallback(ctx, x, width, startY, height, time, phase) {
    const centerX = x + width / 2;
    const sway = Math.sin(time * 1.9 + phase) * 6;
    const armWidth = clamp(width * 0.46, 48, 66);

    ctx.save();
    ctx.translate(centerX + sway, 0);
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.fillStyle = "#df542f";

    for (let y = height + 10; y > startY + 65; y -= 58) {
      roundedRect(ctx, -armWidth / 2, y - 67, armWidth, 64, 20);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#f7a063";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-armWidth * 0.2, y - 60);
      ctx.lineTo(-armWidth * 0.13, y - 17);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
    }

    const clawY = startY + 54;
    ctx.beginPath();
    ctx.moveTo(0, clawY + 54);
    ctx.bezierCurveTo(-52, clawY + 45, -62, clawY - 35, -25, clawY - 58);
    ctx.bezierCurveTo(-12, clawY - 24, -10, clawY + 7, 0, clawY + 18);
    ctx.bezierCurveTo(10, clawY + 7, 12, clawY - 24, 25, clawY - 58);
    ctx.bezierCurveTo(62, clawY - 35, 52, clawY + 45, 0, clawY + 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#ffad75";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, clawY + 36);
    ctx.quadraticCurveTo(-44, clawY - 2, -24, clawY - 43);
    ctx.moveTo(24, clawY + 36);
    ctx.quadraticCurveTo(44, clawY - 2, 24, clawY - 43);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlane(ctx, x, y, pitch, time, pilot, image, invulnerable) {
    const scale = game.dimensions.width < 540 ? 0.73 : 0.88;
    const engineBounce = Math.sin(time * 19) * 0.8;
    ctx.save();
    ctx.translate(x, y + engineBounce);
    ctx.rotate(pitch);
    ctx.scale(scale, scale);
    if (invulnerable > 0 && Math.floor(invulnerable * 12) % 2 === 0) {
      ctx.globalAlpha = 0.38;
    }
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;

    const smokeCount = game.input.thrust ? 4 : 2;
    for (let i = 0; i < smokeCount; i += 1) {
      const puffPhase = (time * (2.9 + i * 0.11) + i * 0.23) % 1;
      const puffX = -91 - puffPhase * 46;
      const puffY = 8 + Math.sin(time * 6 + i) * 5 - puffPhase * 9;
      ctx.globalAlpha = (1 - puffPhase) * 0.48;
      ctx.fillStyle = PAPER;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(puffX, puffY, 6 + puffPhase * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha =
      invulnerable > 0 && Math.floor(invulnerable * 12) % 2 === 0 ? 0.38 : 1;

    ctx.fillStyle = "#e9d7b9";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-52, -4);
    ctx.lineTo(-88, -45);
    ctx.quadraticCurveTo(-70, -54, -57, -45);
    ctx.lineTo(-24, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pilot.accent;
    ctx.beginPath();
    ctx.moveTo(-70, -4);
    ctx.lineTo(-91, -29);
    ctx.lineTo(-82, 6);
    ctx.lineTo(-59, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const wingGradient = ctx.createLinearGradient(0, -52, 0, -27);
    wingGradient.addColorStop(0, "#fff0ce");
    wingGradient.addColorStop(1, "#d8be91");
    ctx.fillStyle = wingGradient;
    ctx.beginPath();
    ctx.moveTo(-44, -37);
    ctx.quadraticCurveTo(9, -52, 61, -36);
    ctx.lineTo(54, -23);
    ctx.quadraticCurveTo(7, -32, -50, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#27312d";
    ctx.beginPath();
    ctx.ellipse(4, -29, 42, 25, -0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (image && image.complete && image.naturalWidth > 0) {
      const crop = pilot.crop;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(4, -42, 36, 42, -0.04, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        image,
        image.naturalWidth * crop.x,
        image.naturalHeight * crop.y,
        image.naturalWidth * crop.width,
        image.naturalHeight * crop.height,
        -37,
        -87,
        84,
        91,
      );
      ctx.restore();
    }

    const bodyGradient = ctx.createLinearGradient(0, -25, 0, 35);
    bodyGradient.addColorStop(0, pilot.accent);
    bodyGradient.addColorStop(0.64, pilot.accent);
    bodyGradient.addColorStop(1, "#9c3929");
    ctx.fillStyle = bodyGradient;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-73, -4);
    ctx.bezierCurveTo(-55, -25, 31, -29, 85, -12);
    ctx.bezierCurveTo(105, -5, 102, 20, 80, 28);
    ctx.bezierCurveTo(28, 43, -53, 33, -76, 15);
    ctx.quadraticCurveTo(-84, 7, -73, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#f5cf79";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-54, 20);
    ctx.bezierCurveTo(-10, 34, 48, 30, 80, 17);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(4, -31, 42, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(4, -31, 37, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    const frontWingGradient = ctx.createLinearGradient(0, 11, 0, 53);
    frontWingGradient.addColorStop(0, "#ffedc9");
    frontWingGradient.addColorStop(1, "#d0ad78");
    ctx.fillStyle = frontWingGradient;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-31, 12);
    ctx.quadraticCurveTo(5, 30, 59, 15);
    ctx.lineTo(72, 29);
    ctx.quadraticCurveTo(22, 56, -23, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#b78f5f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 25);
    ctx.quadraticCurveTo(20, 38, 55, 25);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-25, -24);
    ctx.lineTo(-16, 17);
    ctx.moveTo(45, -25);
    ctx.lineTo(49, 17);
    ctx.stroke();
    ctx.strokeStyle = "#f0d69e";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#f4dfb4";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(93, 3, 14, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6b8b92";
    ctx.beginPath();
    ctx.arc(-47, 7, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(-47, -1);
    ctx.lineTo(-44, 5);
    ctx.lineTo(-37, 6);
    ctx.lineTo(-42, 11);
    ctx.lineTo(-40, 18);
    ctx.lineTo(-47, 14);
    ctx.lineTo(-54, 18);
    ctx.lineTo(-52, 11);
    ctx.lineTo(-57, 6);
    ctx.lineTo(-50, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#332d25";
    for (const rivetX of [59, 75]) {
      ctx.beginPath();
      ctx.arc(rivetX, 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(110, 3);
    ctx.globalAlpha *= 0.46;
    ctx.strokeStyle = "#fff7de";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 39, time * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha =
      invulnerable > 0 && Math.floor(invulnerable * 12) % 2 === 0 ? 0.38 : 1;
    ctx.rotate(time * 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.quadraticCurveTo(10, -18, 0, 0);
    ctx.quadraticCurveTo(-10, 18, 0, 38);
    ctx.stroke();
    ctx.strokeStyle = "#f4e7cf";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#d0aa65";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-28, 39);
    ctx.lineTo(-31, 53);
    ctx.moveTo(50, 37);
    ctx.lineTo(54, 51);
    ctx.stroke();
    ctx.fillStyle = "#353633";
    ctx.beginPath();
    ctx.ellipse(-32, 55, 13, 8, -0.08, 0, Math.PI * 2);
    ctx.ellipse(55, 53, 13, 8, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#9b8d72";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-32, 55, 6, 3, -0.08, 0, Math.PI * 2);
    ctx.ellipse(55, 53, 6, 3, 0.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    for (const particle of particles) {
      ctx.save();
      ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      ctx.fillStyle = particle.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (particle.shape === 1) {
        ctx.moveTo(0, -particle.size * 1.35);
        ctx.lineTo(particle.size, 0);
        ctx.lineTo(0, particle.size * 1.35);
        ctx.lineTo(-particle.size, 0);
        ctx.closePath();
      } else if (particle.shape === 2) {
        for (let point = 0; point < 10; point += 1) {
          const angle = -Math.PI / 2 + (Math.PI * point) / 5;
          const radius = point % 2 === 0 ? particle.size * 1.45 : particle.size * 0.62;
          const px = Math.cos(angle) * radius;
          const py = Math.sin(angle) * radius;
          if (point === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function draw(timeMs) {
    const runtime = game.runtime;
    const level = currentLevel();
    const { width, height, dpr } = game.dimensions;
    const now = performance.now();
    const time = timeMs / 1000;
    const dt = Math.min((now - runtime.lastTime) / 1000, 0.035);
    runtime.lastTime = now;

    if (game.status === "playing" && !runtime.ended) {
      update(runtime, dt, time);
      if (Math.floor(now / 90) !== Math.floor((now - dt * 1000) / 90)) syncHud();
    }

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);
    context.save();
    if (runtime.shake > 0) {
      const shakePower = runtime.shake / 0.32;
      context.translate(
        Math.sin(time * 91) * 7 * shakePower,
        Math.cos(time * 77) * 5 * shakePower,
      );
    }
    drawPaperSky(context, width, height, time);

    for (const obstacle of runtime.obstacles) {
      const center =
        obstacle.gapY + Math.sin(time * 1.35 + obstacle.phase) * obstacle.bob;
      const topEnd = center - obstacle.gapSize / 2;
      const bottomStart = center + obstacle.gapSize / 2;
      if (level.obstacles?.top === "seagulls") {
        drawSeagullFlock(
          context,
          obstacle.x,
          obstacle.width,
          topEnd,
          time,
          obstacle.phase,
        );
      } else {
        drawCloudMenace(
          context,
          obstacle.x,
          obstacle.width,
          topEnd,
          time,
          obstacle.phase,
        );
      }

      if (level.obstacles?.bottom === "lobsterClaw") {
        drawLobsterClaw(
          context,
          obstacle.x,
          obstacle.width,
          bottomStart,
          height,
          time,
          obstacle.phase,
        );
      } else {
        drawSunflowerMenace(
          context,
          obstacle.x,
          obstacle.width,
          bottomStart,
          height,
          time,
          obstacle.phase,
        );
      }
    }

    let planeY = runtime.y || height / 2;
    let pitch = runtime.pitch;
    if (game.status === "splash" || game.status === "select") {
      planeY = height * 0.55 + Math.sin(time * 1.5) * 13;
      pitch = Math.sin(time * 1.2) * 0.04;
    }
    const planeX = Math.max(92, width * 0.19);
    const pilot = selectedPilot();
    drawPlane(
      context,
      planeX,
      planeY,
      pitch,
      time,
      pilot,
      game.images[pilot.id],
      runtime.invulnerable,
    );
    drawParticles(context, runtime.particles);
    context.restore();

    if (runtime.invulnerable > 1.08) {
      context.save();
      context.fillStyle = "rgba(207, 67, 47, 0.12)";
      context.fillRect(0, 0, width, height);
      context.restore();
    }

    requestAnimationFrame(draw);
  }

  bindFlightSurface(canvas);
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  bindFlightSurface(ui.flight, true);

  window.addEventListener("keydown", (event) => {
    if (["Space", "ArrowUp", "KeyW"].includes(event.code)) {
      event.preventDefault();
      beginThrust();
    }
    if (event.code === "KeyP" || event.code === "Escape") togglePause();
    if (event.code === "Enter") {
      if (game.status === "splash") enterHangar();
      else if (game.status === "select") startGame();
    }
  });
  window.addEventListener("keyup", (event) => {
    if (["Space", "ArrowUp", "KeyW"].includes(event.code)) endThrust();
  });
  window.addEventListener("blur", () => {
    endThrust();
    if (game.status === "playing") togglePause();
  });

  bindTap(ui.enter, enterHangar);
  bindTap(ui.start, startGame);
  bindTap(ui.replay, replayOrAdvance);
  bindTap(ui.hangar, goToHangar);
  bindTap(ui.pauseButton, togglePause);
  bindTap(ui.resume, togglePause);
  bindTap(ui.sound, () => {
    game.muted = !game.muted;
    ui.sound.textContent = game.muted ? "×" : "♪";
    ui.sound.setAttribute("aria-label", game.muted ? "Turn sound on" : "Mute sound");
  });

  const observer = new ResizeObserver(resizeCanvas);
  observer.observe(canvas);
  window.addEventListener("resize", resizeCanvas);

  loadImages();
  renderPilotCards();
  renderLevelPicker();
  renderLevelReel();
  syncSelectedLevelUi();
  resizeCanvas();
  syncHud();
  setStatus("splash");
  requestAnimationFrame(draw);
})();
  document.documentElement.dataset.eliteFlyerReady = "true";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootEliteFlyer, { once: true });
} else {
  bootEliteFlyer();
}
