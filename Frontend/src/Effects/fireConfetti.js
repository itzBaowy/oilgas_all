import confetti from "canvas-confetti";

export const fireConfettiFromRef = (ref) => {
  if (!ref?.current) return;

  const rect = ref.current.getBoundingClientRect();

  const x = (rect.left + rect.width / 2) / window.innerWidth;
  const y = (rect.top + rect.height / 2) / window.innerHeight;

  confetti({
    particleCount: 180,
    spread: 360,
    startVelocity: 45,
    decay: 0.88,
    gravity: 0.4,
    scalar: 1,
    origin: { x, y },
    zIndex: 100,
    colors: ["#3b82f6", "#22c55e", "#ef4444", "#eab308"],
    shapes: ["circle", "square"],
  });
};
