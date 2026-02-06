(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const COLS = 10;
  const ROWS = 20;
  const CELL = 30;
  const BOARD_X = 24;
  const BOARD_Y = 72;

  const COLORS = {
    I: "#35d2ff",
    O: "#f8e45c",
    T: "#bb6bff",
    S: "#5fe37c",
    Z: "#ff6f6f",
    J: "#5d8cff",
    L: "#ffb05a",
  };

  const PIECES = {
    I: [
      [[0, 1], [1, 1], [2, 1], [3, 1]],
      [[2, 0], [2, 1], [2, 2], [2, 3]],
      [[0, 2], [1, 2], [2, 2], [3, 2]],
      [[1, 0], [1, 1], [1, 2], [1, 3]],
    ],
    O: [
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
    ],
    T: [
      [[1, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [1, 2]],
      [[1, 0], [0, 1], [1, 1], [1, 2]],
    ],
    S: [
      [[1, 0], [2, 0], [0, 1], [1, 1]],
      [[1, 0], [1, 1], [2, 1], [2, 2]],
      [[1, 1], [2, 1], [0, 2], [1, 2]],
      [[0, 0], [0, 1], [1, 1], [1, 2]],
    ],
    Z: [
      [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[2, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [1, 2], [2, 2]],
      [[1, 0], [0, 1], [1, 1], [0, 2]],
    ],
    J: [
      [[0, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [2, 2]],
      [[1, 0], [1, 1], [0, 2], [1, 2]],
    ],
    L: [
      [[2, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [1, 2], [2, 2]],
      [[0, 1], [1, 1], [2, 1], [0, 2]],
      [[0, 0], [1, 0], [1, 1], [1, 2]],
    ],
  };

  const DROP_FRAMES = [
    48, 43, 38, 33, 28, 23, 18, 13, 8, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 2,
  ];

  const SCORE_BY_LINES = [0, 40, 100, 300, 1200];

  let board = emptyBoard();
  let bag = [];
  let nextType = drawFromBag();
  let active = null;
  let mode = "start";
  let score = 0;
  let lines = 0;
  let level = 1;
  let dropTimerMs = 0;

  function emptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(""));
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function drawFromBag() {
    if (bag.length === 0) {
      bag = shuffle(Object.keys(PIECES).slice());
    }
    return bag.pop();
  }

  function getDropIntervalMs() {
    const frame = DROP_FRAMES[Math.min(level - 1, DROP_FRAMES.length - 1)] || 2;
    return (frame * 1000) / 60;
  }

  function getCells(piece) {
    return PIECES[piece.type][piece.rotation].map(([dx, dy]) => [piece.x + dx, piece.y + dy]);
  }

  function collides(piece) {
    const cells = getCells(piece);
    for (const [x, y] of cells) {
      if (x < 0 || x >= COLS || y >= ROWS) return true;
      if (y >= 0 && board[y][x] !== "") return true;
    }
    return false;
  }

  function spawnPiece() {
    const spawned = {
      type: nextType,
      rotation: 0,
      x: 3,
      y: -1,
    };
    nextType = drawFromBag();
    if (collides(spawned)) {
      mode = "gameover";
      active = null;
      return;
    }
    active = spawned;
  }

  function resetGame() {
    board = emptyBoard();
    bag = [];
    nextType = drawFromBag();
    score = 0;
    lines = 0;
    level = 1;
    dropTimerMs = 0;
    mode = "playing";
    spawnPiece();
  }

  function tryMove(dx, dy) {
    if (!active) return false;
    const moved = {
      type: active.type,
      rotation: active.rotation,
      x: active.x + dx,
      y: active.y + dy,
    };
    if (collides(moved)) return false;
    active = moved;
    return true;
  }

  function tryRotate() {
    if (!active) return;
    const nextRotation = (active.rotation + 1) % PIECES[active.type].length;
    const kicks = [0, -1, 1, -2, 2];
    for (const dx of kicks) {
      const rotated = {
        type: active.type,
        rotation: nextRotation,
        x: active.x + dx,
        y: active.y,
      };
      if (!collides(rotated)) {
        active = rotated;
        return;
      }
    }
  }

  function clearLines() {
    let cleared = 0;
    for (let y = ROWS - 1; y >= 0; y--) {
      if (board[y].every((cell) => cell !== "")) {
        board.splice(y, 1);
        board.unshift(Array(COLS).fill(""));
        cleared++;
        y++;
      }
    }
    if (cleared > 0) {
      lines += cleared;
      level = Math.floor(lines / 10) + 1;
      score += SCORE_BY_LINES[cleared] * level;
    }
  }

  function lockPiece() {
    if (!active) return;
    for (const [x, y] of getCells(active)) {
      if (y < 0) {
        mode = "gameover";
        active = null;
        return;
      }
      board[y][x] = active.type;
    }
    clearLines();
    spawnPiece();
  }

  function hardDrop() {
    if (!active || mode !== "playing") return;
    let moved = 0;
    while (tryMove(0, 1)) {
      moved++;
    }
    score += moved * 2;
    lockPiece();
    dropTimerMs = 0;
  }

  function softDrop() {
    if (!active || mode !== "playing") return;
    if (tryMove(0, 1)) {
      score += 1;
      return;
    }
    lockPiece();
    dropTimerMs = 0;
  }

  function drawCell(x, y, fill) {
    const px = BOARD_X + x * CELL;
    const py = BOARD_Y + y * CELL;
    ctx.fillStyle = fill;
    ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.strokeRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);
  }

  function drawBoardPanel() {
    ctx.fillStyle = "#181d29";
    ctx.fillRect(BOARD_X - 2, BOARD_Y - 2, COLS * CELL + 4, ROWS * CELL + 4);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.strokeRect(BOARD_X - 2, BOARD_Y - 2, COLS * CELL + 4, ROWS * CELL + 4);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    for (let x = 0; x <= COLS; x++) {
      const px = BOARD_X + x * CELL + 0.5;
      ctx.beginPath();
      ctx.moveTo(px, BOARD_Y);
      ctx.lineTo(px, BOARD_Y + ROWS * CELL);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      const py = BOARD_Y + y * CELL + 0.5;
      ctx.beginPath();
      ctx.moveTo(BOARD_X, py);
      ctx.lineTo(BOARD_X + COLS * CELL, py);
      ctx.stroke();
    }
  }

  function drawSidePanel() {
    const panelX = BOARD_X + COLS * CELL + 24;
    ctx.fillStyle = "#dfe4f5";
    ctx.font = "700 28px Trebuchet MS, Segoe UI, sans-serif";
    ctx.fillText("TETRIS", panelX, 116);

    ctx.font = "600 18px Trebuchet MS, Segoe UI, sans-serif";
    ctx.fillStyle = "#b8c1db";
    ctx.fillText("Score", panelX, 160);
    ctx.fillStyle = "#f8fbff";
    ctx.fillText(String(score), panelX, 186);

    ctx.fillStyle = "#b8c1db";
    ctx.fillText("Lines", panelX, 228);
    ctx.fillStyle = "#f8fbff";
    ctx.fillText(String(lines), panelX, 254);

    ctx.fillStyle = "#b8c1db";
    ctx.fillText("Level", panelX, 296);
    ctx.fillStyle = "#f8fbff";
    ctx.fillText(String(level), panelX, 322);

    ctx.fillStyle = "#b8c1db";
    ctx.fillText("Next", panelX, 370);
    ctx.fillStyle = "#232a3a";
    ctx.fillRect(panelX, 384, 108, 108);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.strokeRect(panelX, 384, 108, 108);

    const preview = {
      type: nextType,
      rotation: 0,
      x: 0,
      y: 0,
    };
    const blocks = PIECES[preview.type][0];
    for (const [bx, by] of blocks) {
      const px = panelX + 12 + bx * 20;
      const py = 396 + by * 20;
      ctx.fillStyle = COLORS[preview.type];
      ctx.fillRect(px, py, 18, 18);
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.strokeRect(px + 0.5, py + 0.5, 17, 17);
    }
  }

  function drawOverlay() {
    ctx.fillStyle = "rgba(8, 10, 17, 0.68)";
    ctx.fillRect(BOARD_X, BOARD_Y, COLS * CELL, ROWS * CELL);
    ctx.textAlign = "center";

    if (mode === "start") {
      ctx.fillStyle = "#f4f7ff";
      ctx.font = "700 34px Trebuchet MS, Segoe UI, sans-serif";
      ctx.fillText("Classic Tetris", BOARD_X + COLS * CELL / 2, 280);

      ctx.font = "600 17px Trebuchet MS, Segoe UI, sans-serif";
      ctx.fillStyle = "#c6cee7";
      ctx.fillText("Left/Right: Move", BOARD_X + COLS * CELL / 2, 332);
      ctx.fillText("Up: Rotate", BOARD_X + COLS * CELL / 2, 360);
      ctx.fillText("Down: Soft Drop", BOARD_X + COLS * CELL / 2, 388);
      ctx.fillText("Space: Hard Drop", BOARD_X + COLS * CELL / 2, 416);
      ctx.fillText("F: Fullscreen", BOARD_X + COLS * CELL / 2, 444);

      ctx.fillStyle = "#f8e45c";
      ctx.fillText("Press Enter to Start", BOARD_X + COLS * CELL / 2, 500);
    } else if (mode === "gameover") {
      ctx.fillStyle = "#ff8e8e";
      ctx.font = "700 40px Trebuchet MS, Segoe UI, sans-serif";
      ctx.fillText("Game Over", BOARD_X + COLS * CELL / 2, 320);

      ctx.fillStyle = "#f0f4ff";
      ctx.font = "600 20px Trebuchet MS, Segoe UI, sans-serif";
      ctx.fillText("Press Enter to Restart", BOARD_X + COLS * CELL / 2, 372);
    }
    ctx.textAlign = "left";
  }

  function render() {
    ctx.fillStyle = "#10131d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawBoardPanel();

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const type = board[y][x];
        if (type !== "") {
          drawCell(x, y, COLORS[type]);
        }
      }
    }

    if (active) {
      for (const [x, y] of getCells(active)) {
        if (y >= 0) drawCell(x, y, COLORS[active.type]);
      }
    }

    drawSidePanel();
    if (mode === "start" || mode === "gameover") {
      drawOverlay();
    }
  }

  function update(dtSeconds) {
    if (mode !== "playing" || !active) return;
    dropTimerMs += dtSeconds * 1000;
    const interval = getDropIntervalMs();

    while (dropTimerMs >= interval) {
      dropTimerMs -= interval;
      if (!tryMove(0, 1)) {
        lockPiece();
        break;
      }
    }
  }

  function handleKeyDown(event) {
    const key = event.key;
    const handled = [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      " ",
      "f",
      "F",
      "Enter",
    ];
    if (handled.includes(key)) {
      event.preventDefault();
    }

    if (key === "f" || key === "F") {
      toggleFullscreen();
      return;
    }

    if (mode === "start" && key === "Enter") {
      resetGame();
      return;
    }
    if (mode === "gameover" && key === "Enter") {
      resetGame();
      return;
    }
    if (mode !== "playing") return;

    if (key === "ArrowLeft") {
      tryMove(-1, 0);
    } else if (key === "ArrowRight") {
      tryMove(1, 0);
    } else if (key === "ArrowUp") {
      tryRotate();
    } else if (key === "ArrowDown") {
      softDrop();
    } else if (key === " ") {
      hardDrop();
    }
  }

  function renderGameToText() {
    const snapshot = board.map((row) => row.slice());
    let activeCells = [];
    if (active) {
      activeCells = getCells(active).map(([x, y]) => ({ x, y }));
      for (const { x, y } of activeCells) {
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
          snapshot[y][x] = active.type;
        }
      }
    }

    const payload = {
      mode,
      coordinate_system: "Board origin is top-left. x increases right (0..9), y increases downward (0..19).",
      board_size: { cols: COLS, rows: ROWS },
      score,
      lines,
      level,
      next_piece: nextType,
      active_piece: active
        ? {
            type: active.type,
            x: active.x,
            y: active.y,
            rotation: active.rotation,
            cells: activeCells,
          }
        : null,
      board_rows: snapshot.map((row) => row.map((cell) => (cell === "" ? "." : cell)).join("")),
    };
    return JSON.stringify(payload);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      canvas.requestFullscreen().catch(() => {});
    }
  }

  function fitCanvas() {
    const scale = Math.min((window.innerWidth * 0.92) / canvas.width, (window.innerHeight * 0.92) / canvas.height);
    canvas.style.width = Math.max(280, Math.floor(canvas.width * scale)) + "px";
    canvas.style.height = "auto";
  }

  window.render_game_to_text = renderGameToText;
  window.advanceTime = (ms) => {
    const steps = Math.max(1, Math.round(ms / (1000 / 60)));
    for (let i = 0; i < steps; i++) {
      update(1 / 60);
    }
    render();
  };

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("resize", fitCanvas);
  document.addEventListener("fullscreenchange", fitCanvas);

  let lastTime = performance.now();
  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(tick);
  }

  fitCanvas();
  render();
  requestAnimationFrame(tick);
})();
