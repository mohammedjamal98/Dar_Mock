/**
 * A decorative QR-looking glyph. It encodes nothing — but the module pattern is
 * derived from the seed string, so the same copy always draws the same code and
 * the server and client markup agree.
 */
const GRID = 21;

/** Finder squares live in three corners; leave those cells to the drawn eyes. */
function isFinderZone(row: number, col: number) {
  const inBox = (r0: number, c0: number) => row >= r0 && row < r0 + 8 && col >= c0 && col < c0 + 8;
  return inBox(0, 0) || inBox(0, GRID - 8) || inBox(GRID - 8, 0);
}

/** Tiny LCG — deterministic pseudo-noise from the seed. */
function modules(seed: string): boolean[] {
  let state = 2166136261;
  for (const ch of seed) {
    state ^= ch.charCodeAt(0);
    state = Math.imul(state, 16777619) >>> 0;
  }
  const out: boolean[] = [];
  for (let i = 0; i < GRID * GRID; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    out.push(state % 100 < 46);
  }
  return out;
}

export default function QrGlyph({ seed, className = "" }: { seed: string; className?: string }) {
  const bits = modules(seed);
  const cells: React.ReactNode[] = [];

  bits.forEach((on, i) => {
    const row = Math.floor(i / GRID);
    const col = i % GRID;
    if (!on || isFinderZone(row, col)) return;
    cells.push(<rect key={i} x={col} y={row} width={1} height={1} rx={0.18} />);
  });

  const eye = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} rx={1.6} fill="none" strokeWidth={1} stroke="currentColor" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.8} />
    </g>
  );

  return (
    <svg viewBox={`0 0 ${GRID} ${GRID}`} role="img" aria-hidden className={className} fill="currentColor">
      {cells}
      {eye(0, 0)}
      {eye(GRID - 7, 0)}
      {eye(0, GRID - 7)}
    </svg>
  );
}
