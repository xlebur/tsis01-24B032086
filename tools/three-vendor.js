// Entry for the self-hosted Three.js build (npm run build:vendor).
// Only the classes the particle cloud uses are exported, so esbuild can drop the rest of the library.
export {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending, Color, Matrix4, Shape,
  BoxGeometry, TorusGeometry, CylinderGeometry, ExtrudeGeometry,
} from 'three';
