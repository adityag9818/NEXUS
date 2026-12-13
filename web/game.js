(() => {
  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const overlay = document.querySelector("#overlay");
  const startButton = document.querySelector("#start-button");
  const pauseButton = document.querySelector("#pause-button");
  const distanceDisplay = document.querySelector("#distance");
  const chargeDisplay = document.querySelector("#charge");
  const chargeBar = document.querySelector("#charge-bar");
  const overlayEyebrow = document.querySelector("#overlay-eyebrow");
  const overlayTitle = document.querySelector("#overlay-title");
  const overlayCopy = document.querySelector("#overlay-copy");
  const controls = { left: false, right: false, accelerate: false, brake: false };

  const game = {
    state: "ready",
    width: 0,
    height: 0,
    player: 1,
    speed: 220,
    charge: 100,
    distance: 0,
    elapsed: 0,
    spawnTimer: 0,
    roadOffset: 0,
    hazards: [],
    pickups: [],
    lastFrame: 0
  };
  const keys = new Set();
  const laneCount = 3;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    game.width = rect.width;
    game.height = rect.height;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function roadMetrics() {
    const roadWidth = Math.min(game.width * 0.72, 470);
    const center = game.width / 2 + Math.sin(game.elapsed * 0.22) * Math.min(20, game.width * 0.025);
    return { left: center - roadWidth / 2, width: roadWidth, laneWidth: roadWidth / laneCount };
  }

  function roundedRect(x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
  }

  function drawCar(x, y, scale = 1, color = "#c8f7e2", isPlayer = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.shadowColor = isPlayer ? "rgba(98, 255, 195, .42)" : "rgba(0, 0, 0, .55)";
    ctx.shadowBlur = isPlayer ? 17 : 10;
    ctx.shadowOffsetY = 5;

    roundedRect(-15, -29, 30, 58, 9);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.shadowColor = "transparent";
    roundedRect(-11, -18, 22, 18, 6);
    ctx.fillStyle = isPlayer ? "#28453f" : "#28353d";
    ctx.fill();
    roundedRect(-10, 5, 20, 13, 4);
    ctx.fillStyle = "#38504c";
    ctx.fill();
    ctx.fillStyle = isPlayer ? "#f5fff8" : "#ff786e";
    ctx.fillRect(-10, -26, 7, 3);
    ctx.fillRect(3, -26, 7, 3);
    ctx.fillStyle = isPlayer ? "#ff746d" : "#fff3c8";
    ctx.fillRect(-10, 23, 7, 3);
    ctx.fillRect(3, 23, 7, 3);
    ctx.fillStyle = "#11181d";
    ctx.fillRect(-17, -19, 3, 10);
    ctx.fillRect(14, -19, 3, 10);
    ctx.fillRect(-17, 10, 3, 10);
    ctx.fillRect(14, 10, 3, 10);
    ctx.restore();
  }

  function drawPickup(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = "rgba(138, 240, 198, .55)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#8af0c6";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#15382e";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("+", 0, 0);
    ctx.restore();
  }

  function draw() {
    const w = game.width;
    const h = game.height;
    if (!w || !h) return;

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#172629");
    sky.addColorStop(1, "#10191b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 30; i++) {
      const x = ((i * 97 + 31) % Math.max(w, 1));
      const y = ((i * 139 + 17) % Math.max(h, 1));
      ctx.fillStyle = i % 3 ? "rgba(188, 224, 206, .1)" : "rgba(255, 218, 147, .18)";
      ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }

    const road = roadMetrics();
    ctx.fillStyle = "#283237";
    ctx.fillRect(road.left - 10, 0, road.width + 20, h);
    ctx.fillStyle = "#171e22";
    ctx.fillRect(road.left, 0, road.width, h);
    ctx.fillStyle = "rgba(138, 240, 198, .42)";
    ctx.fillRect(road.left, 0, 2, h);
    ctx.fillRect(road.left + road.width - 2, 0, 2, h);

    const dashH = 27;
    const gap = 31;
    const offset = game.roadOffset % (dashH + gap);
    ctx.fillStyle = "rgba(225, 238, 230, .32)";
    for (let lane = 1; lane < laneCount; lane++) {
      const x = road.left + lane * road.laneWidth - 1;
      for (let y = -dashH + offset; y < h; y += dashH + gap) {
        ctx.fillRect(x, y, 2, dashH);
      }
    }

    for (const pickup of game.pickups) drawPickup(road.left + (pickup.lane + .5) * road.laneWidth, pickup.y);
    for (const hazard of game.hazards) {
      drawCar(road.left + (hazard.lane + .5) * road.laneWidth, hazard.y, .88, hazard.color, false);
    }

    const playerX = road.left + (game.player + .5) * road.laneWidth;
    const playerY = h * .77;
    drawCar(playerX, playerY, 1, "#c8f7e2", true);
    ctx.fillStyle = "rgba(138, 240, 198, .16)";
    ctx.beginPath();
    ctx.ellipse(playerX, playerY + 36, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function updateHud() {
    distanceDisplay.firstChild.textContent = String(Math.floor(game.distance)).padStart(4, "0");
    chargeDisplay.textContent = String(Math.max(0, Math.ceil(game.charge)));
    chargeBar.style.width = `${Math.max(0, game.charge)}%`;
    chargeBar.style.background = game.charge < 25 ? "#ff786e" : "";
  }

  function spawnHazard() {
    const lane = Math.floor(Math.random() * laneCount);
    const last = game.hazards[game.hazards.length - 1];
    if (last && last.y < 115 && last.lane === lane) return;
    game.hazards.push({ lane, y: -45, color: ["#e6b990", "#b8c5d0", "#a9b5b4"][Math.floor(Math.random() * 3)] });
    if (Math.random() < .32) {
      let pickupLane = Math.floor(Math.random() * laneCount);
      if (pickupLane === lane) pickupLane = (pickupLane + 1) % laneCount;
      game.pickups.push({ lane: pickupLane, y: -120 });
    }
  }

  function finishGame() {
    game.state = "over";
    pauseButton.disabled = true;
    overlayEyebrow.textContent = "SESSION COMPLETE";
    overlayTitle.innerHTML = `You drove<br>${Math.floor(game.distance)} m.`;
    overlayCopy.textContent = game.charge <= 0
      ? "The battery ran dry. Grab more charge on your next run."
      : "Traffic got the better of you. Take another run and beat your distance.";
    startButton.innerHTML = 'Drive again <span aria-hidden="true">↗</span>';
    overlay.classList.remove("hidden");
  }

  function update(delta) {
    if (game.state !== "playing") return;
    game.elapsed += delta;
    const accelerating = controls.accelerate || keys.has("ArrowUp") || keys.has("w");
    const braking = controls.brake || keys.has("ArrowDown") || keys.has("s");
    const left = controls.left || keys.has("ArrowLeft") || keys.has("a");
    const right = controls.right || keys.has("ArrowRight") || keys.has("d");

    game.speed += (accelerating ? 90 : -18) * delta;
    if (braking) game.speed -= 190 * delta;
    game.speed = Math.max(100, Math.min(365, game.speed));
    if (left) game.player -= 2.7 * delta;
    if (right) game.player += 2.7 * delta;
    game.player = Math.max(0, Math.min(laneCount - 1, game.player));

    const scrollSpeed = game.speed * delta;
    game.roadOffset += scrollSpeed;
    game.distance += game.speed * delta * .055;
    game.charge -= delta * (1.45 + game.speed / 280);
    game.spawnTimer -= delta;
    if (game.spawnTimer <= 0) {
      spawnHazard();
      game.spawnTimer = Math.max(.58, 1.12 - game.distance / 2200) + Math.random() * .28;
    }

    const playerY = game.height * .77;
    game.hazards = game.hazards.filter((hazard) => {
      hazard.y += scrollSpeed;
      if (Math.abs(hazard.y - playerY) < 37 && Math.abs(hazard.lane - game.player) < .38) {
        finishGame();
      }
      return hazard.y < game.height + 50;
    });
    game.pickups = game.pickups.filter((pickup) => {
      pickup.y += scrollSpeed;
      if (Math.abs(pickup.y - playerY) < 28 && Math.abs(pickup.lane - game.player) < .42) {
        game.charge = Math.min(100, game.charge + 18);
        return false;
      }
      return pickup.y < game.height + 20;
    });

    if (game.charge <= 0 && game.state === "playing") finishGame();
    updateHud();
  }

  function frame(now) {
    const delta = Math.min((now - (game.lastFrame || now)) / 1000, .04);
    game.lastFrame = now;
    update(delta);
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    game.state = "playing";
    game.player = 1;
    game.speed = 220;
    game.charge = 100;
    game.distance = 0;
    game.elapsed = 0;
    game.spawnTimer = 1;
    game.roadOffset = 0;
    game.hazards = [];
    game.pickups = [];
    overlay.classList.add("hidden");
    pauseButton.disabled = false;
    pauseButton.textContent = "Ⅱ";
    pauseButton.setAttribute("aria-label", "Pause game");
    updateHud();
  }

  function togglePause() {
    if (game.state === "playing") {
      game.state = "paused";
      overlayEyebrow.textContent = "DRIVE PAUSED";
      overlayTitle.innerHTML = "Take a<br>breather.";
      overlayCopy.textContent = "Your run is waiting right here.";
      startButton.innerHTML = 'Resume drive <span aria-hidden="true">↗</span>';
      overlay.classList.remove("hidden");
      pauseButton.textContent = "▶";
      pauseButton.setAttribute("aria-label", "Resume game");
    } else if (game.state === "paused") {
      game.state = "playing";
      overlay.classList.add("hidden");
      pauseButton.textContent = "Ⅱ";
      pauseButton.setAttribute("aria-label", "Pause game");
    }
  }

  startButton.addEventListener("click", () => {
    if (game.state === "paused") togglePause();
    else start();
  });
  pauseButton.addEventListener("click", togglePause);
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) event.preventDefault();
    if (key === " " && !event.repeat) {
      if (game.state === "playing" || game.state === "paused") togglePause();
      return;
    }
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
  });
  window.addEventListener("blur", () => {
    keys.clear();
    for (const key of Object.keys(controls)) controls[key] = false;
  });
  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    const release = () => {
      controls[control] = false;
      button.classList.remove("pressed");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      controls[control] = true;
      button.classList.add("pressed");
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  resize();
  updateHud();
  requestAnimationFrame(frame);
})();
