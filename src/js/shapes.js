// Point clouds for the particle morph. Every shape is built from simple geometry in code
// (no downloaded models) and sampled evenly over its surface area.
import {
  BoxGeometry, TorusGeometry, CylinderGeometry, ExtrudeGeometry, Shape, Matrix4,
} from '../vendor/three.module.min.js';

/** Small deterministic random generator, so a shape looks the same on every visit. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const m = () => new Matrix4();

/** Triangles of a geometry after a transform, as a flat array of 9 numbers per triangle. */
function triangles(geometry, matrix) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  if (matrix) g.applyMatrix4(matrix);
  return g.getAttribute('position').array;
}

/**
 * Samples `count` points over the surface of the given parts, weighted by area.
 * `keep(x, y, z)` may reject points (used to cut the keyhole out of the lock).
 */
function sampleSurface(parts, count, random, keep = () => true) {
  const tris = parts.flatMap(({ geometry, matrix }) => {
    const a = triangles(geometry, matrix);
    const out = [];
    for (let i = 0; i < a.length; i += 9) out.push(a.subarray(i, i + 9));
    return out;
  });
  const cumulative = new Float64Array(tris.length);
  let total = 0;
  tris.forEach((t, i) => {
    const ux = t[3] - t[0], uy = t[4] - t[1], uz = t[5] - t[2];
    const vx = t[6] - t[0], vy = t[7] - t[1], vz = t[8] - t[2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    total += Math.hypot(cx, cy, cz) / 2;
    cumulative[i] = total;
  });

  const out = new Float32Array(count * 3);
  let n = 0;
  for (let guard = 0; n < count && guard < count * 50; guard++) {
    const target = random() * total;
    let lo = 0, hi = cumulative.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cumulative[mid] < target) lo = mid + 1; else hi = mid; }
    const t = tris[lo];
    let r1 = random(), r2 = random();
    if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
    const x = t[0] + r1 * (t[3] - t[0]) + r2 * (t[6] - t[0]);
    const y = t[1] + r1 * (t[4] - t[1]) + r2 * (t[7] - t[1]);
    const z = t[2] + r1 * (t[5] - t[2]) + r2 * (t[8] - t[2]);
    if (!keep(x, y, z)) continue;
    out[n * 3] = x; out[n * 3 + 1] = y; out[n * 3 + 2] = z;
    n++;
  }
  return out;
}

/** Bounds of a point cloud: [min[3], max[3]]. */
function pointBounds(points) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i++) {
    const k = i % 3;
    if (points[i] < min[k]) min[k] = points[i];
    if (points[i] > max[k]) max[k] = points[i];
  }
  return [min, max];
}

/** Bounds of all parts' surfaces (exact, not sampled). */
function partBounds(parts) {
  return pointBounds(Float32Array.from(parts.flatMap(({ geometry, matrix }) => [...triangles(geometry.clone(), matrix)])));
}

/** Centres by `bounds` and scales so the longest side spans [-0.95, 0.95]. */
function normalise(points, [min, max] = pointBounds(points)) {
  const centre = min.map((v, k) => (v + max[k]) / 2);
  const half = Math.max(...max.map((v, k) => v - min[k])) / 2 || 1;
  const s = 0.95 / half;
  for (let i = 0; i < points.length; i++) points[i] = (points[i] - centre[i % 3]) * s;
  return points;
}

/* ---------- shapes ---------- */

const BODY = { w: 1.3, h: 1.0, d: 0.45, y: -0.4 };
const BODY_TOP = BODY.y + BODY.h / 2;

function lockParts(open) {
  const body = { geometry: new BoxGeometry(BODY.w, BODY.h, BODY.d, 6, 5, 2), matrix: m().makeTranslation(0, BODY.y, 0) };
  const r = 0.4, tube = 0.085, legs = 0.22;
  const lift = open ? 0.32 : 0;
  // The shackle: a half torus on two straight legs. When open it rises and swings around its left leg.
  const swing = open ? m().makeTranslation(-r, 0, 0).multiply(m().makeRotationY(-0.75)).multiply(m().makeTranslation(r, 0, 0)) : m();
  const base = m().makeTranslation(0, BODY_TOP + legs + lift, 0).multiply(swing);
  const arc = { geometry: new TorusGeometry(r, tube, 10, 40, Math.PI), matrix: base.clone() };
  const leg = (x, extra) => ({
    geometry: new CylinderGeometry(tube, tube, legs + extra, 10, 1, true),
    matrix: base.clone().multiply(m().makeTranslation(x, -(legs + extra) / 2, 0)),
  });
  return [body, arc, leg(-r, lift), leg(r, 0)];
}

/** Keeps every point except those on the front face inside the keyhole. */
function notKeyhole(x, y, z) {
  if (z < BODY.d / 2 - 0.01) return true;
  const cy = BODY.y + 0.1;
  const inCircle = Math.hypot(x, y - cy) < 0.11;
  const inSlot = Math.abs(x) < 0.045 && y < cy && y > cy - 0.3;
  return !(inCircle || inSlot);
}

function cameraParts() {
  const rot = m().makeRotationX(Math.PI / 2);
  return [
    { geometry: new BoxGeometry(1.7, 1.05, 0.62, 8, 5, 3) },
    { geometry: new BoxGeometry(0.42, 0.22, 0.4, 3, 2, 2), matrix: m().makeTranslation(-0.45, 0.63, 0) },
    { geometry: new CylinderGeometry(0.36, 0.4, 0.5, 40, 3, false), matrix: m().makeTranslation(0.1, -0.02, 0.56).multiply(rot) },
    { geometry: new TorusGeometry(0.3, 0.035, 8, 40), matrix: m().makeTranslation(0.1, -0.02, 0.82) },
    { geometry: new BoxGeometry(0.16, 0.08, 0.1), matrix: m().makeTranslation(0.62, 0.56, 0.1) },
  ];
}

/** Volleyball: points on a sphere, plus denser points along curved panel seams. */
function ball(count, random) {
  const out = new Float32Array(count * 3);
  const seamShare = 0.32;
  for (let i = 0; i < count; i++) {
    let x, y, z;
    if (i < count * (1 - seamShare)) {
      const u = random() * 2 - 1, phi = random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      x = s * Math.cos(phi); y = u; z = s * Math.sin(phi);
    } else {
      // Three pairs of panels: seams are circles of constant coordinate on each axis, on alternating halves.
      const axis = i % 3, side = (i >> 1) % 2 ? 1 : -1, c = 0.36 * side;
      const phi = random() * Math.PI, rr = Math.sqrt(1 - c * c);
      const a = rr * Math.cos(phi), b = rr * Math.sin(phi) * side;
      [x, y, z] = axis === 0 ? [c, a, b] : axis === 1 ? [b, c, a] : [a, b, c];
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  return out;
}

/** Chess knight: an extruded side silhouette on a round base. */
function knightParts() {
  const p = [
    [-0.55, -0.72], [0.5, -0.72], [0.42, -0.55], [0.44, -0.2], [0.5, 0.15], [0.46, 0.48], [0.32, 0.76],
    [0.16, 0.92], [0.06, 1.0], [-0.02, 0.86], [-0.24, 0.78], [-0.46, 0.56], [-0.6, 0.34], [-0.66, 0.18],
    [-0.58, 0.07], [-0.38, 0.1], [-0.2, 0.03], [-0.24, -0.25], [-0.38, -0.5], [-0.48, -0.62],
  ];
  const shape = new Shape();
  shape.moveTo(...p[0]);
  for (const point of p.slice(1)) shape.lineTo(...point);
  shape.closePath();
  const head = new ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
  return [
    { geometry: head, matrix: m().makeTranslation(0, 0, -0.18) },
    { geometry: new CylinderGeometry(0.62, 0.7, 0.22, 40, 1, false), matrix: m().makeTranslation(-0.03, -0.83, 0) },
  ];
}

// Lock and open lock share one frame (the open lock's bounds), so the body stays still while the shackle moves.
let lockFrame;
const lockBounds = () => (lockFrame ??= partBounds(lockParts(true)));

const BUILDERS = {
  lock: (n, r) => normalise(sampleSurface(lockParts(false), n, r, notKeyhole), lockBounds()),
  unlock: (n, r) => normalise(sampleSurface(lockParts(true), n, r, notKeyhole), lockBounds()),
  camera: (n, r) => normalise(sampleSurface(cameraParts(), n, r)),
  ball: (n, r) => normalise(ball(n, r)),
  knight: (n, r) => normalise(sampleSurface(knightParts(), n, r)),
};

export const SHAPES = Object.keys(BUILDERS);

/** `count` points (x, y, z, x, y, z, ...) of the named shape, inside the [-1, 1] cube. */
export function sampleShape(name, count) {
  const build = BUILDERS[name];
  if (!build) throw new Error(`Unknown shape: ${name}`);
  return build(count, rng(name.length * 7919 + count));
}
