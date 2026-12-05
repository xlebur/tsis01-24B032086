// Scroll-driven particle cloud: lock → open lock → camera → volleyball → knight → lock.
// Loaded lazily after the page has loaded; any failure leaves the page fully usable (data-state="off").
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending, Color,
} from '../vendor/three.module.min.js';
import { sampleShape } from './shapes.js';

/** Where each shape is fully formed: a section and a fraction of its height under the reading line. */
const KEYFRAMES = [
  { section: 'intro', at: 0, shape: 'lock' },
  { section: 'education', at: 0, shape: 'unlock' },
  { section: 'subjects', at: 1, shape: 'unlock' },
  { section: 'activities', at: 0.35, shape: 'camera' }, // media and video roles
  { section: 'activities', at: 0.7, shape: 'ball' }, // volleyball captain, sport
  { section: 'activities', at: 1, shape: 'knight' }, // chess
  { section: 'projects', at: 0.9, shape: 'lock' },
];
/** The reading line sits 30% down the viewport. */
const READING_LINE = 0.3;

const VERTEX = /* glsl */ `
  uniform float uSize;
  uniform float uScale;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = clamp((-mv.z - 2.2) / 2.0, 0.0, 1.0);
    gl_PointSize = uSize * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vDepth;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.1, d) * mix(0.9, 0.4, vDepth);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const ease = (t) => t * t * (3 - 2 * t);

/** Reading-line position of every keyframe, in document pixels. */
function keyframePositions() {
  return KEYFRAMES.map((k) => {
    const el = document.getElementById(k.section);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { y: r.top + window.scrollY + r.height * k.at, shape: k.shape };
  }).filter(Boolean);
}

/** The two shapes to blend for the current scroll position, and how far between them we are. */
function blendAt(line, frames) {
  if (line <= frames[0].y) return { a: frames[0].shape, b: frames[0].shape, t: 0 };
  for (let i = 0; i < frames.length - 1; i++) {
    const from = frames[i], to = frames[i + 1];
    if (line <= to.y) {
      const span = to.y - from.y;
      return { a: from.shape, b: to.shape, t: span > 0 ? (line - from.y) / span : 1 };
    }
  }
  const last = frames[frames.length - 1].shape;
  return { a: last, b: last, t: 0 };
}

function webgl2Context(canvas) {
  try {
    return canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch {
    return null;
  }
}

export async function initParticles(canvas) {
  const off = () => { canvas.dataset.state = 'off'; return { state: 'off' }; };
  try {
    const context = webgl2Context(canvas);
    if (!context) return off();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = window.innerWidth >= 768 ? 6000 : 2000;
    const shapes = {};
    for (const name of new Set(KEYFRAMES.map((k) => k.shape))) shapes[name] = sampleShape(name, count);

    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.1, 20);
    camera.position.set(0, 0, 3.4);

    const positions = new Float32Array(shapes.lock);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#7cf29a';
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { uColor: { value: new Color(accent) }, uSize: { value: 9 }, uScale: { value: 1 } },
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
      canvas.dataset.state = 'static';
      renderer.render(scene, camera);
      new ResizeObserver(() => { resize(); renderer.render(scene, camera); }).observe(canvas);
      return { state: 'static' };
    }

    new ResizeObserver(resize).observe(canvas);

    let lastKey = '';
    const update = () => {
      const line = window.scrollY + window.innerHeight * READING_LINE;
      const { a, b, t } = blendAt(line, keyframePositions());
      const k = ease(Math.min(Math.max(t, 0), 1));
      const key = `${a}|${b}|${k.toFixed(3)}`;
      if (key !== lastKey) {
        lastKey = key;
        const from = shapes[a], to = shapes[b];
        for (let i = 0; i < positions.length; i++) positions[i] = from[i] + (to[i] - from[i]) * k;
        geometry.attributes.position.needsUpdate = true;
        const dominant = k < 0.5 ? a : b;
        if (canvas.dataset.shape !== dominant) canvas.dataset.shape = dominant;
      }
    };

    let frame = 0;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      update();
      cloud.rotation.y += dt * 0.25;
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
