import { useEffect, useRef, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/store/UserStore";

// ─── Game constants ────────────────────────────────────────────────────────────
const COLS = 20;
const ROWS = 20;
const CELL = 24;          // px per cell
const CANVAS_W = COLS * CELL;
const CANVAS_H = ROWS * CELL;
const TICK_MS = 120;       // ms between game ticks (lower = faster)

const DIR = {
  UP:    { x:  0, y: -1 },
  DOWN:  { x:  0, y:  1 },
  LEFT:  { x: -1, y:  0 },
  RIGHT: { x:  1, y:  0 },
};

// Arrow-key / WASD map → direction. Spacebar is handled separately.
const KEY_DIR_MAP = {
  ArrowUp:    DIR.UP,    w: DIR.UP,
  ArrowDown:  DIR.DOWN,  s: DIR.DOWN,
  ArrowLeft:  DIR.LEFT,  a: DIR.LEFT,
  ArrowRight: DIR.RIGHT, d: DIR.RIGHT,
};

// Keys that must not scroll the page while the game is running
const PREVENTED_KEYS = new Set([
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ",
]);

// ─── Helpers ───────────────────────────────────────────────────────────────────
const randomCell = () => ({
  x: Math.floor(Math.random() * COLS),
  y: Math.floor(Math.random() * ROWS),
});

const initialSnake = () => [
  { x: 10, y: 10 },
  { x:  9, y: 10 },
  { x:  8, y: 10 },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function SnakeGame() {
  const navigate  = useNavigate();
  const user      = useUserStore((state) => state.user);
  const rolePath  = user?.role?.toLowerCase() || "admin";

  const canvasRef  = useRef(null);

  // All mutable game state lives in refs — never need React re-renders during play
  const snakeRef   = useRef(initialSnake());
  const dirRef     = useRef(DIR.RIGHT);
  const nextDirRef = useRef(DIR.RIGHT); // queued direction (applied on next tick)
  const foodRef    = useRef(randomCell());
  const aliveRef   = useRef(true);
  const tickRef    = useRef(null);

  // Score, game-over and start-menu need React state (they drive JSX)
  const [score,    setScore]   = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started,  setStarted] = useState(false); // false = show start menu

  // ── Drawing ────────────────────────────────────────────────────────────────
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Grid lines (subtle)
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 0.5;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, CANVAS_H); ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(CANVAS_W, r * CELL); ctx.stroke();
    }

    // Food
    const food = foodRef.current;
    ctx.fillStyle = "#f43f5e";
    ctx.shadowColor = "#f43f5e";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(
      food.x * CELL + CELL / 2,
      food.y * CELL + CELL / 2,
      CELL / 2 - 3, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    const snake = snakeRef.current;
    snake.forEach((seg, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? "#22d3ee" : "#6366f1";
      ctx.shadowColor = isHead ? "#22d3ee" : "#6366f1";
      ctx.shadowBlur  = isHead ? 10 : 4;

      const pad = isHead ? 1 : 2;
      const radius = 5;
      const x = seg.x * CELL + pad;
      const y = seg.y * CELL + pad;
      const w = CELL - pad * 2;
      const h = CELL - pad * 2;

      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fill();
    });
    ctx.shadowBlur = 0;
  }, []);

  // ── Game tick ─────────────────────────────────────────────────────────────
  const tick = useCallback(() => {
    if (!aliveRef.current) return;

    // Apply queued direction (prevents 180° reversals)
    const desired  = nextDirRef.current;
    const current  = dirRef.current;
    const isReverse =
      desired.x === -current.x && desired.y === -current.y;
    if (!isReverse) dirRef.current = desired;

    const dir   = dirRef.current;
    const snake = snakeRef.current;
    const head  = snake[0];
    const next  = { x: head.x + dir.x, y: head.y + dir.y };

    // Wall collision
    if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS) {
      aliveRef.current = false;
      setGameOver(true);
      draw();
      return;
    }

    // Self collision (skip tail tip — it will move before next head enters)
    const bodyWithoutTail = snake.slice(0, -1);
    if (bodyWithoutTail.some((seg) => seg.x === next.x && seg.y === next.y)) {
      aliveRef.current = false;
      setGameOver(true);
      draw();
      return;
    }

    // Eat food?
    const food = foodRef.current;
    const ate  = next.x === food.x && next.y === food.y;

    const newSnake = [next, ...snake];
    if (!ate) newSnake.pop(); // only grow when food eaten

    snakeRef.current = newSnake;

    if (ate) {
      foodRef.current = randomCell();
      setScore((s) => s + 1);
    }

    draw();
  }, [draw]);

  // ── Start (first play) ────────────────────────────────────────────────────
  const startGame = useCallback(() => {
    snakeRef.current   = initialSnake();
    dirRef.current     = DIR.RIGHT;
    nextDirRef.current = DIR.RIGHT;
    foodRef.current    = randomCell();
    aliveRef.current   = true;
    setScore(0);
    setGameOver(false);
    setStarted(true);
  }, []);

  // ── Restart ────────────────────────────────────────────────────────────────
  const restart = useCallback(() => {
    snakeRef.current   = initialSnake();
    dirRef.current     = DIR.RIGHT;
    nextDirRef.current = DIR.RIGHT;
    foodRef.current    = randomCell();
    aliveRef.current   = true;
    setScore(0);
    setGameOver(false);
  }, []);

  // ── Start / stop game loop ─────────────────────────────────────────────────
  useEffect(() => {
    if (!started || gameOver) {
      clearInterval(tickRef.current);
      if (!started) draw(); // paint the idle canvas behind the start menu
    } else {
      draw(); // initial frame
      tickRef.current = setInterval(tick, TICK_MS);
    }
    return () => clearInterval(tickRef.current);
  }, [started, gameOver, tick, draw]);

  // ── Keyboard controls ──────────────────────────────────────────────────────
  useEffect(() => {
    const handleKey = (e) => {
      // Block browser scroll for game keys
      if (PREVENTED_KEYS.has(e.key)) e.preventDefault();

      const newDir = KEY_DIR_MAP[e.key];
      if (!newDir) return;

      // Any direction key on the start screen begins the game
      if (!started) {
        startGame();
        nextDirRef.current = newDir; // honour the first key as initial direction
        return;
      }

      nextDirRef.current = newDir;
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [started, startGame]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#0f172a",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        fontFamily: "monospace",
        gap: 16,
        userSelect: "none",
      }}
    >
      {/* ── Header ── */}
      <div style={{ textAlign: "center", color: "#f8fafc" }}>
        <div style={{ fontSize: 32, marginBottom: 4 }}>🐍</div>
        <h1
          style={{
            margin: 0,
            fontSize: 20,
            letterSpacing: 3,
            color: "#6366f1",
            textTransform: "uppercase",
          }}
        >
          Snake Game
        </h1>
        <p style={{ margin: "4px 0 0", fontSize: 11, color: "#475569" }}>
          ← → ← → Space · Use Arrow Keys or WASD to play
        </p>
      </div>

      {/* ── Score ── */}
      <div
        style={{
          fontSize: 14,
          color: "#94a3b8",
          letterSpacing: 2,
        }}
      >
        SCORE&nbsp;
        <span style={{ color: "#22d3ee", fontWeight: "bold", fontSize: 18 }}>
          {score}
        </span>
      </div>

      {/* ── Canvas wrapper ── */}
      <div style={{ position: "relative" }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          style={{
            border: "2px solid #6366f1",
            borderRadius: 10,
            boxShadow: "0 0 40px #6366f133",
            display: "block",
          }}
        />

        {/* ── Start menu overlay ── */}
        {!started && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(15,23,42,0.90)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              gap: 18,
            }}
          >
            <div style={{ fontSize: 52, lineHeight: 1 }}>🐍</div>
            <div
              style={{
                fontSize: 24,
                color: "#6366f1",
                letterSpacing: 4,
                fontWeight: "bold",
              }}
            >
              SNAKE GAME
            </div>

            {/* Controls cheatsheet */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "auto auto",
                gap: "6px 20px",
                fontSize: 12,
                color: "#64748b",
                textAlign: "left",
              }}
            >
              <span style={{ color: "#94a3b8" }}>Move</span>
              <span>Arrow Keys / WASD</span>
              <span style={{ color: "#94a3b8" }}>Avoid</span>
              <span>Walls &amp; your own body</span>
              <span style={{ color: "#94a3b8" }}>Eat</span>
              <span style={{ color: "#f43f5e" }}>● Food</span>
            </div>

            <button
              onClick={startGame}
              style={{
                marginTop: 4,
                padding: "10px 36px",
                background: "#6366f1",
                border: "none",
                borderRadius: 8,
                color: "#fff",
                fontSize: 14,
                cursor: "pointer",
                letterSpacing: 2,
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              ▶ PLAY
            </button>
            <p style={{ fontSize: 11, color: "#334155", margin: 0 }}>
              or press any Arrow / WASD key to start
            </p>
          </div>
        )}

        {/* ── Game over overlay ── */}
        {gameOver && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(15,23,42,0.88)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              gap: 16,
            }}
          >
            <div style={{ fontSize: 36 }}>💀</div>
            <div
              style={{
                fontSize: 22,
                color: "#f43f5e",
                letterSpacing: 3,
                fontWeight: "bold",
              }}
            >
              GAME OVER
            </div>
            <div style={{ fontSize: 14, color: "#94a3b8" }}>
              Score:&nbsp;
              <span style={{ color: "#22d3ee", fontWeight: "bold" }}>
                {score}
              </span>
            </div>
            <button
              onClick={restart}
              style={{
                marginTop: 4,
                padding: "8px 28px",
                background: "#6366f1",
                border: "none",
                borderRadius: 8,
                color: "#fff",
                fontSize: 13,
                cursor: "pointer",
                letterSpacing: 1,
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              ↺ Restart
            </button>
          </div>
        )}
      </div>

      {/* ── Back button ── */}
      <button
        onClick={() => navigate(`/${rolePath}`)}
        style={{
          padding: "7px 22px",
          background: "transparent",
          border: "1px solid #334155",
          borderRadius: 8,
          color: "#94a3b8",
          fontSize: 12,
          cursor: "pointer",
          letterSpacing: 1,
          transition: "all 0.2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "#6366f1";
          e.currentTarget.style.color = "#6366f1";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "#334155";
          e.currentTarget.style.color = "#94a3b8";
        }}
      >
        ← Back to Dashboard
      </button>
    </div>
  );
}
