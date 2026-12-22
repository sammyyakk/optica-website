import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Data3DTexture,
  Fog,
  Group,
  HalfFloatType,
  IcosahedronGeometry,
  InstancedMesh,
  LinearFilter,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  Object3D,
  OctahedronGeometry,
  PerspectiveCamera,
  Points,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { BlendFunction, BloomEffect, Effect, EffectComposer, EffectPass, RenderPass } from "postprocessing";
import { bakeStudio } from "@/components/optics/studio";

/**
 * The quantum foam. Framework-free three.js so it can run inside a worker on an
 * OffscreenCanvas; the page thread only posts size, scroll and visibility.
 */
export type FoamOptions = { width: number; height: number; dpr: number; mobile: boolean; still: boolean };
export type FoamScene = {
  resize(width: number, height: number, dpr: number): void;
  setProgress(p: number): void;
  setRunning(on: boolean): void;
  stats(): { fps: number; ratio: number };
  dispose(): void;
};

const SPECTRUM = ["#A48FF5", "#6F4CFF", "#E91E63"];
const NOISE_SIZE = 32;

/** Value noise baked once. One trilinear fetch replaces eight hashes per octave. */
function bakeNoise() {
  const data = new Uint8Array(NOISE_SIZE ** 3);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 255;
  const tex = new Data3DTexture(data, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE);
  tex.format = RedFormat;
  tex.minFilter = tex.magFilter = LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = RepeatWrapping;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}

/** Icosphere wireframe with shared vertices and every edge drawn exactly once. */
function foamGeometry(radius: number, detail: number) {
  const src = new IcosahedronGeometry(radius, detail);
  const p = src.attributes.position.array;
  const ids = new Map<string, number>();
  const verts: number[] = [];
  const remap = new Uint32Array(p.length / 3);
  for (let i = 0; i < remap.length; i++) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
    const key = `${Math.round(x * 1e3)},${Math.round(y * 1e3)},${Math.round(z * 1e3)}`;
    let id = ids.get(key);
    if (id === undefined) {
      id = verts.length / 3;
      ids.set(key, id);
      verts.push(x, y, z);
    }
    remap[i] = id;
  }
  const seen = new Set<number>();
  const edges: number[] = [];
  const count = verts.length / 3;
  for (let i = 0; i < remap.length; i += 3) {
    for (let e = 0; e < 3; e++) {
      const a = remap[i + e], b = remap[i + ((e + 1) % 3)];
      const key = a < b ? a * count + b : b * count + a;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push(a, b);
    }
  }
  src.dispose();
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
  g.setIndex(edges);
  return g;
}

const foamVertex = /* glsl */ `
precision highp sampler3D;
uniform sampler3D uNoise;
uniform float uTime;
uniform float uStrength;
varying float vFold;
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  return texture(uNoise, (i + f + 0.5) / ${NOISE_SIZE}.0).r;
}
void main(){
  vec3 p = position;
  vec3 q = p*2.0 + uTime*0.4;
  float n = 0.5*noise(q) + 0.25*noise(q*2.0) + 0.125*noise(q*4.0);
  n += noise(p*4.0 - uTime*0.6)*0.5;
  p += normalize(position) * n * uStrength;
  vFold = n + position.y*0.05;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const foamFragment = /* glsl */ `
uniform float uTime;
varying float vFold;
void main(){
  float pulse = sin(uTime*2.0)*0.1 + 0.9;
  // the shell is a film: violet, turning rose along its folds
  float film = 0.5 + 0.5*sin(vFold*9.0 + uTime*0.35);
  vec3 c = mix(vec3(0.34,0.21,0.95), vec3(0.82,0.12,0.48), smoothstep(0.8,1.0,film));
  c = mix(c, vec3(0.86,0.80,1.0), pow(1.0-film,10.0)*0.6);
  gl_FragColor = vec4(c*0.62*pulse, 1.0);
}`;

const RINGS = [
  { r: 4.5, v: [0.54, 0.245, 0.45] },
  { r: 6, v: [0.36, 0.455, 0.3] },
  { r: 7.5, v: [0.27, 0.315, 0.6] },
];

/** Zero alpha on a premultiplied canvas means "add me": the foam becomes light over whatever the page has behind it. */
class Light extends Effect {
  constructor() {
    super("Light", "void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ vec3 c = i.rgb; o = vec4(c/(1.0+max(max(c.r,c.g),c.b)*0.22), 0.0); }", { blendFunction: BlendFunction.SRC });
  }
}

export function createFoam(canvas: HTMLCanvasElement | OffscreenCanvas, opts: FoamOptions): FoamScene {
  const { mobile, still } = opts;
  const renderer = new WebGLRenderer({
    canvas: canvas as HTMLCanvasElement,
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
    stencil: false,
    depth: false,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = NoToneMapping;

  const scene = new Scene();
  renderer.setClearColor(0x000000, 0);
  scene.fog = new Fog("#0a0515", 8, 25);
  const camera = new PerspectiveCamera(55, opts.width / opts.height, 0.1, 60);

  const noise = bakeNoise();
  const uniforms = { uNoise: { value: noise }, uTime: { value: 0 }, uStrength: { value: 0.6 } };
  const foam = new LineSegments(
    foamGeometry(mobile ? 5.5 : 7, mobile ? 8 : 18),
    new ShaderMaterial({ vertexShader: foamVertex, fragmentShader: foamFragment, uniforms }),
  );
  foam.frustumCulled = false;
  scene.add(foam);

  const rings = RINGS.map((ring, i) => {
    const pts = Array.from({ length: 65 }, (_, k) => {
      const a = (k / 64) * Math.PI * 2;
      return new Vector3(Math.cos(a) * ring.r, Math.sin(a) * ring.r, 0);
    });
    const mesh = new Mesh(
      new TubeGeometry(new CatmullRomCurve3(pts, true), 128, 0.034, 6, true),
      new MeshBasicMaterial({ color: new Color(SPECTRUM[i]).multiplyScalar(1.7) }),
    );
    scene.add(mesh);
    return mesh;
  });

  // particles: same push-pull motion as the original, small enough to stay on the CPU of the worker
  const count = mobile ? 350 : 1200;
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    pos[i] = (Math.random() - 0.5) * 20;
    vel[i] = (Math.random() - 0.5) * 0.08;
  }
  const pGeo = new BufferGeometry();
  const pAttr = new BufferAttribute(pos, 3);
  pGeo.setAttribute("position", pAttr);
  const points = new Points(
    pGeo,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `void main(){ vec4 v = modelViewMatrix*vec4(position,1.0); gl_PointSize = clamp(${mobile ? "26.0" : "30.0"}/-v.z, 1.5, 7.0); gl_Position = projectionMatrix*v; }`,
      fragmentShader: "void main(){ float d = length(gl_PointCoord-0.5); gl_FragColor = vec4(vec3(0.72,0.63,1.0), smoothstep(0.5,0.1,d)*0.8); }",
    }),
  );
  points.frustumCulled = false;
  scene.add(points);

  function stepParticles(t: number) {
    const gravity = Math.sin(t * 0.5) * 0.02 + 0.01;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2];
      const d = Math.sqrt(x * x + y * y + z * z) || 1e-3;
      const blend = Math.min(1, Math.max(0, (d - 1.5) / 1.5));
      const k = ((1 - blend) * 0.05) / (d + 0.1) - (blend * gravity) / (d + 1);
      const damp = d < 3 ? 0.833 : 0.98;
      for (let a = 0; a < 3; a++) {
        let v = (vel[i + a] + pos[i + a] * k) * damp;
        let n = pos[i + a] + v;
        if (n > 15 || n < -15) {
          n = Math.sign(n) * 15;
          v *= -0.5;
        }
        pos[i + a] = n;
        vel[i + a] = v;
      }
    }
    pAttr.needsUpdate = true;
  }

  const studio = bakeStudio(renderer, 128);
  const crystalCount = mobile ? 8 : 14;
  const crystals = new InstancedMesh(
    new OctahedronGeometry(1, 0).scale(1, 1.6, 1),
    new ShaderMaterial({
      uniforms: { uEnv: { value: studio.texture } },
      // each crystal is traced in its own space: four bounces through eight planes
      vertexShader: `varying vec3 vP, vC; varying mat3 vM;
        void main(){ mat4 m = modelMatrix*instanceMatrix; float s = length(m[0].xyz); vM = mat3(m)/s;
          vP = position; vC = transpose(vM)*(cameraPosition-m[3].xyz)/s; gl_Position = projectionMatrix*viewMatrix*m*vec4(position,1.0); }`,
      fragmentShader: `uniform samplerCube uEnv; varying vec3 vP, vC; varying mat3 vM;
        const vec3 K = vec3(0.6466,0.4042,0.6466);
        const float D = 0.6466;
        vec3 env(vec3 d){ return textureCube(uEnv,vM*d).rgb; }
        vec3 facet(vec3 p){ vec3 s = sign(p), q = abs(p); // edges are ground to a narrow bevel
          return normalize(K*s*smoothstep(vec3(0.0),vec3(0.09),q)); }
        float fr(float c){ return 0.075+0.925*pow(1.0-clamp(c,0.0,1.0),5.0); }
        void main(){
          vec3 v = normalize(vP-vC), n = facet(vP), p = vP;
          float f = fr(-dot(v,n));
          vec3 c = env(reflect(v,n))*f*1.3, d = refract(v,n,0.575), w = vec3(1.0-f);
          for(int b=0;b<4;b++){
            vec3 S = sign(d); float t = 1e3;
            for(int i=0;i<8;i++){ vec3 q = K*vec3((i&1)==0?1.0:-1.0,(i&2)==0?1.0:-1.0,(i&4)==0?1.0:-1.0); float k = dot(q,d); if(k>1e-3){ float s = (D-dot(q,p))/k; if(s>1e-3) t = min(t,s); } }
            if(t>100.0) break;
            p += d*t; w *= exp(-t*vec3(0.30,0.42,0.05));
            vec3 m = facet(p), g = refract(d,-m,1.74);
            float k = 0.0;
            if(dot(g,g)>0.0){ float co = dot(g,m); k = (1.0-fr(co))*smoothstep(0.0,0.2,co); c += w*k*vec3(env(g+0.03*m).r,env(g).g,env(g-0.04*m).b); }
            w *= 1.0-k; d = reflect(d,m);
          }
          c += w*vec3(0.06,0.03,0.18);
          gl_FragColor = vec4(c*1.25/(1.0+c*0.5),1.0);
        }`,
    }),
    crystalCount,
  );
  const o = new Object3D();
  for (let i = 0; i < crystalCount; i++) {
    o.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    const s = Math.random() * 0.2 + 0.13;
    o.scale.setScalar(s);
    o.updateMatrix();
    crystals.setMatrixAt(i, o.matrix);
  }
  crystals.frustumCulled = false;
  const cluster = new Group();
  cluster.add(crystals);
  scene.add(cluster);

  const composer = new EffectComposer(renderer, { multisampling: mobile ? 0 : 4, frameBufferType: HalfFloatType });
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(
    new EffectPass(
      camera,
      new BloomEffect({
        luminanceThreshold: 0.12,
        luminanceSmoothing: mobile ? 0.7 : 0.9,
        intensity: mobile ? 1.35 : 1.5,
        levels: mobile ? 4 : 5,
        mipmapBlur: true,
      }),
      new Light(),
    ),
  );

  let { width, height } = opts;
  const maxRatio = Math.min(opts.dpr, 1);
  let ratio = maxRatio;
  function applySize() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  applySize();

  let progress = 0;
  let eased = 0;
  function draw(t: number) {
    eased += (progress - eased) * 0.12;
    uniforms.uTime.value = t;
    rings.forEach((m, i) => m.rotation.set(t * RINGS[i].v[0], t * RINGS[i].v[1], t * RINGS[i].v[2]));
    cluster.rotation.set(t * 0.1 + (Math.cos(t * 0.2) / 8) * 1.5, t * 0.08 + (Math.sin(t * 0.2) / 8) * 1.5, 0);
    cluster.position.y = (Math.sin(t * 0.2) / 10) * 1.5;

    // fly from outside the shell to inside it, then breathe
    const e = 1 - Math.pow(1 - Math.min(t / 8, 1), 3);
    const radius = 18 - 11 * e + Math.sin(t * 0.28) * e * 1.5;
    camera.position.set(Math.sin(t * 0.21) * radius, 2 + Math.sin(t * 0.252), Math.cos(t * 0.168) * radius);
    camera.lookAt(0, 0, 0);
    // scroll pulls the lens wide and rolls it
    camera.rotateZ(eased * 0.9);
    const fov = 55 + eased * 50;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    composer.render(1 / 60);
  }

  let running = false;
  let raf = 0;
  let clock = 0;
  let last = 0;
  let acc = 0;
  let frames = 0;
  let settle = 0;
  let fps = 60;
  function loop(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const dt = last ? now - last : 16;
    last = now;
    clock += Math.min(dt, 100) / 1000;
    stepParticles(clock);
    draw(clock);

    // hold frame rate by trading resolution, never detail
    acc += dt;
    if (++frames === 45) {
      fps = 45000 / acc;
      if (settle++ > 0) {
        const next = fps < 50 ? Math.max(0.6, ratio - 0.12) : ratio;
        if (next !== ratio) {
          ratio = next;
          applySize();
        }
      }
      acc = frames = 0;
    }
  }

  if (still) draw(5);

  return {
    resize(w, h) {
      width = w;
      height = h;
      applySize();
      if (still || !running) draw(still ? 5 : clock);
    },
    setProgress(p) {
      progress = p;
    },
    setRunning(on) {
      if (still || on === running) return;
      running = on;
      last = acc = frames = 0;
      if (on) raf = requestAnimationFrame(loop);
      else cancelAnimationFrame(raf);
    },
    stats: () => ({ fps, ratio }),
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      scene.traverse((n) => {
        const m = n as Mesh;
        m.geometry?.dispose();
        (m.material as MeshBasicMaterial | undefined)?.dispose?.();
      });
      noise.dispose();
      studio.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
