// Circle collision only: every hittable thing in the game is a disc.
// Keeping one test in one file keeps the hit rules honest and reviewable.

export function circlesHit(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const r = a.radius + b.radius;
  return dx * dx + dy * dy < r * r;
}

export function pointInCircle(px, py, c) {
  const dx = px - c.x;
  const dy = py - c.y;
  return dx * dx + dy * dy < c.radius * c.radius;
}
