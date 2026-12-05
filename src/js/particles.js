// Scroll-driven particle cloud. Every section owns one shape (data-particle="lock" …): the shape stays fully
// formed while its section is read and flows into the next one only around the border between two sections.
// Loaded lazily after the page has loaded; any failure leaves the page fully usable (data-state="off").
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending, Color,
} from '../vendor/three.module.min.js';
import { sampleShape } from './shapes.js';

/** The reading line sits 30% down the viewport. */
const READING_LINE = 0.3;
/** A morph takes this share of the viewport height of scrolling, centred on the border between sections. */
const MORPH_SPAN = 0.42;
/** How much the per-particle start times are spread: 0 = all at once, larger = a longer wave. */
const STAGGER = 0.55;
/** How far particles drift out of the shape halfway through a morph. */
const SCATTER = 0.16;

const VERTEX = /* glsl */ `
  attribute float aSeed;
  uniform float uSize;
  uniform float uScale;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // slow breathing: every particle drifts on its own small loop
    float ph = aSeed * 6.2831;
    p += 0.012 * vec3(sin(uTime * 0.7 + ph), cos(uTime * 0.6 + ph * 1.3), sin(uTime * 0.5 + ph * 0.7));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = clamp((-mv.z - 2.0) / 2.6, 0.0, 1.0);

    // colour runs across the shape from blue (bottom left) to violet (top right); a few particles sparkle
    float g = smoothstep(-0.9, 0.9, position.y * 0.8 + position.x * 0.6);
    float spark = step(0.965, aSeed);
    float twinkle = spark * (0.55 + 0.45 * sin(uTime * 2.2 + ph * 3.0));
    vColor = mix(mix(uColorA, uColorB, g), vec3(1.0), 0.65 * twinkle);
    vAlpha = mix(1.0, 0.35, depth) * (0.75 + 0.25 * fract(aSeed * 7.31)) + 0.6 * twinkle;

    float size = uSize * (0.55 + 0.9 * fract(aSeed * 3.17)) * (1.0 + 1.3 * spark);
    gl_PointSize = size * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d2 = dot(c, c) * 4.0;          // 0 at the centre, 1 at the edge
    if (d2 > 1.0) discard;
    float core = exp(-d2 * 9.0);          // bright centre
    float halo = (1.0 - d2) * 0.3;        // soft glow around it
    gl_FragColor = vec4(vColor, (core + halo) * vAlpha);
  }
`;

const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** The sections that own a shape, with their borders in document pixels. */
function stations() {
  return [...document.querySelectorAll('[data-particle]')].map((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, shape: el.dataset.particle };
  });
}

/**
 * The two shapes to blend for a reading-line position, and the morph progress k (0 = first shape fully formed).
 * The morph only runs within ±span/2 of the border between two sections whose shapes differ.
 */
export function blendAt(line, list, span) {
  if (!list.length) return { a: 'lock', b: 'lock', k: 0 };
  let i = 0;
  while (i + 1 < list.length && line >= list[i + 1].top) i++;
  const here = list[i].shape;
  // Towards the next border?
  const next = list[i + 1];
  if (next && next.shape !== here && line > next.top - span / 2) {
    return { a: here, b: next.shape, k: clamp01((line - (next.top - span / 2)) / span) };
  }
  // Just past the previous border?
  if (i > 0 && list[i - 1].shape !== here && line < list[i].top + span / 2) {
    return { a: list[i - 1].shape, b: here, k: clamp01((line - (list[i].top - span / 2)) / span) };
  }
  return { a: here, b: here, k: 0 };
}

function webgl2Context(canvas) {
  try {
    return canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch {
    return null;
  }
}

/** Deterministic pseudo-random numbers, so every visit looks the same. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function initParticles(canvas) {
  const off = () => { canvas.dataset.state = 'off'; return { state: 'off' }; };
  try {
    const context = webgl2Context(canvas);
    if (!context) return off();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = window.innerWidth >= 1024 ? 9000 : window.innerWidth >= 768 ? 6000 : 2500;
    const shapes = {};
    for (const el of document.querySelectorAll('[data-particle]')) {
      const name = el.dataset.particle;
      if (!shapes[name]) shapes[name] = sampleShape(name, count);
    }
    if (!shapes.lock) shapes.lock = sampleShape('lock', count);

    // Per particle: a seed (size, colour, sparkle, start time) and a scatter direction for the morph.
    const random = seeded(7);
    const seeds = new Float32Array(count);
    const scatter = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      seeds[i] = random();
      const u = random() * 2 - 1, phi = random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const len = SCATTER * (0.4 + 0.6 * random());
      scatter[i * 3] = s * Math.cos(phi) * len;
      scatter[i * 3 + 1] = u * len;
      scatter[i * 3 + 2] = s * Math.sin(phi) * len;
    }

    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.1, 20);
    camera.position.set(0, 0, 3.4);

    const positions = new Float32Array(shapes.lock);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    const css = getComputedStyle(document.documentElement);
    const colorA = css.getPropertyValue('--particle-a').trim() || '#6fd0ff';
    const colorB = css.getPropertyValue('--particle-b').trim() || '#b57dff';
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uColorA: { value: new Color(colorA) },
        uColorB: { value: new Color(colorB) },
        uSize: { value: 14 },
        uScale: { value: 1 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const cloud = new Points(geometry, material);
    cloud.rotation.set(0.12, -0.5, 0);
    scene.add(cloud);

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Move the camera back on narrow canvases so the whole shape (radius ~1.35) still fits the width.
      const halfFov = Math.tan((camera.fov / 2) * Math.PI / 180);
      camera.position.z = Math.max(3.4, 1.35 / (halfFov * camera.aspect));
      camera.updateProjectionMatrix();
      material.uniforms.uScale.value = h * renderer.getPixelRatio() / 500;
    };
    resize();

    if (reduced) {
      canvas.dataset.shape = 'lock';
      canvas.dataset.morph = '0';
      canvas.dataset.state = 'static';
      renderer.render(scene, camera);
      new ResizeObserver(() => { resize(); renderer.render(scene, camera); }).observe(canvas);
      return { state: 'static' };
    }

    new ResizeObserver(resize).observe(canvas);

    // Section borders move when the language or the window changes; re-measure then, not every frame.
    let list = stations();
    const remeasure = () => { list = stations(); };
    window.addEventListener('resize', remeasure);
    document.addEventListener('langchange', () => requestAnimationFrame(remeasure));
    window.addEventListener('load', remeasure);
    new ResizeObserver(remeasure).observe(document.body);

    let lastKey = '';
    const update = () => {
      const line = window.scrollY + window.innerHeight * READING_LINE;
      const { a, b, k } = blendAt(line, list, window.innerHeight * MORPH_SPAN);
      const key = `${a}|${b}|${k.toFixed(4)}`;
      if (key === lastKey) return;
      lastKey = key;
      const from = shapes[a], to = shapes[b];
      if (a === b || k === 0) positions.set(from);
      else if (k === 1) positions.set(to);
      else {
        // Each particle starts a little later than the one before (by its seed): the shape flows like a wave,
        // and particles swing out along their scatter direction in the middle of their own trip.
        for (let i = 0; i < count; i++) {
          const local = smoother(clamp01((k * (1 + STAGGER) - seeds[i] * STAGGER)));
          const lift = Math.sin(local * Math.PI);
          for (let j = 0; j < 3; j++) {
            const n = i * 3 + j;
            positions[n] = from[n] + (to[n] - from[n]) * local + scatter[n] * lift;
          }
        }
      }
      geometry.attributes.position.needsUpdate = true;
      const dominant = k < 0.5 ? a : b;
      if (canvas.dataset.shape !== dominant) canvas.dataset.shape = dominant;
      const morph = a === b ? '0' : String(Math.round(k * 1000) / 1000);
      if (canvas.dataset.morph !== morph) canvas.dataset.morph = morph;
    };

    // The cloud leans a little towards the pointer (wide screens with a mouse only).
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.addEventListener('pointermove', (e) => {
        tilt.tx = (e.clientY / window.innerHeight - 0.5) * 0.35;
        tilt.ty = (e.clientX / window.innerWidth - 0.5) * 0.5;
      }, { passive: true });
    }

    let frame = 0;
    let last = performance.now();
    let spin = -0.5;
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      update();
      spin += dt * 0.16;
      tilt.x += (tilt.tx - tilt.x) * Math.min(dt * 3, 1);
      tilt.y += (tilt.ty - tilt.y) * Math.min(dt * 3, 1);
      cloud.rotation.set(0.12 + tilt.x, spin + tilt.y, 0);
      material.uniforms.uTime.value = now / 1000;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    const start = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

    update();
    renderer.render(scene, camera);
    canvas.dataset.state = 'animated';
    if (!document.hidden) start();
    return { state: 'animated' };
  } catch (error) {
    console.warn('Particle cloud disabled:', error);
    return off();
  }
}
