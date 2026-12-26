"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Texture,
} from "three";
import { step } from "@/lib/sound";
import { photo } from "@/components/optics/photo";

export type DrumState = { p: number };

const VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** Dark glass: the cover sits under a polished skin that reflects a strip-lit studio, with a light sweep crossing every card. */
const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform float uLoad, uFocus, uImgA, uCardA, uSweep, uTime, uSeed;
uniform vec3 uCam;
uniform vec2 uFog;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 V = normalize(uCam - vW);
  vec3 N = normalize(vN);
  bool front = gl_FrontFacing;
  if(!front) N = -N;
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 3.0);
  vec2 uv = vUv;
  float k = uCardA / max(uImgA, 0.01);
  if(k < 1.0) uv.x = (uv.x - 0.5) * k + 0.5; else uv.y = (uv.y - 0.5) / k + 0.5;
  vec3 img = texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb;
  vec3 hold = mix(vec3(0.07,0.035,0.19), vec3(0.19,0.11,0.40), vUv.y) + 0.05 * sin(uTime * 1.3 + vUv.x * 6.0 + uSeed);
  vec3 base = mix(hold, img, uLoad);
  float lum = dot(base, vec3(0.3, 0.59, 0.11));
  base = mix(vec3(lum) * vec3(0.6, 0.53, 0.92), base, 0.5 + 0.5 * uFocus);
  base *= mix(0.46, 1.0, uFocus);
  vec3 R = reflect(-V, N);
  float bars = smoothstep(0.82, 0.97, sin(R.x * 5.0 + R.y * 4.0 + 0.7));
  vec3 env = vec3(0.10,0.07,0.28) + vec3(0.55,0.45,1.0) * bars
           + vec3(1.0,0.5,0.75) * smoothstep(0.9, 0.99, dot(R, normalize(vec3(-0.6,0.3,0.7)))) * 1.5;
  float gl = 0.05 + 0.62 * fres;
  vec3 col = base * (1.0 - gl * 0.6) + env * gl;
  float d = dot(vW.xy, vec2(0.82, 0.57)) - uSweep;
  float band = exp(-d * d * 1.1);
  col += (vec3(1.0,0.97,1.0) * 0.3 + vec3(0.9,0.4,0.75) * 0.12) * band * (0.45 + 0.55 * uFocus);
  vec2 e = min(vUv, 1.0 - vUv) * vec2(uCardA, 1.0);
  float edge = min(e.x, e.y);
  float rim = smoothstep(0.05, 0.0, edge);
  col = mix(col, vec3(0.78,0.72,1.0) * (0.65 + 0.7 * band + 0.4 * uFocus), rim * 0.85);
  if(!front){
    col = vec3(0.03,0.015,0.10) + img * 0.09 * uLoad + env * 0.05;
    col = mix(col, vec3(0.78,0.72,1.0) * 0.45, rim * 0.6);
  }
  float fg = smoothstep(uFog.x, uFog.y, length(uCam - vW));
  col = mix(col, vec3(0.02,0.008,0.07), fg * 0.8);
  gl_FragColor = vec4(col, 1.0);
}`;

/** A card bent around an axis: the y-axis drum faces out along z, the x-axis reel likewise. */
function arc(w: number, h: number, R: number, axis: "y" | "x") {
  const seg = 14;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= seg; i++)
    for (let j = 0; j <= seg; j++) {
      const u = i / seg;
      const v = j / seg;
      if (axis === "y") {
        const a = ((u - 0.5) * w) / R;
        pos.push(R * Math.sin(a), (v - 0.5) * h, R * Math.cos(a));
        nor.push(Math.sin(a), 0, Math.cos(a));
      } else {
        const a = ((v - 0.5) * h) / R;
        pos.push((u - 0.5) * w, R * Math.sin(a), R * Math.cos(a));
        nor.push(0, Math.sin(a), Math.cos(a));
      }
      uv.push(u, v);
    }
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j;
      const b = (i + 1) * (seg + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  return g;
}

const W = 2.5;
const H = 1.64;

/**
 * Event covers on a rotating glass drum. Wide screens get a rising helix about the
 * vertical axis; phones get a reel turning about the horizontal one. Scroll sets
 * `state.p` (0 to 1); everything else is drawn here.
 */
export default function EventDrum({ covers, state, onFocus, className }: { covers: string[]; state: RefObject<DrumState>; onFocus: (i: number) => void; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef(onFocus);
  useEffect(() => {
    cb.current = onFocus;
  });
  const key = covers.join("|");

  useEffect(() => {
    const el = host.current!;
    const N = covers.length;
    if (!N) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "absolute inset-0 size-full";
    el.appendChild(renderer.domElement);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;

    const scene = new Scene();
    const camera = new PerspectiveCamera(36, 1, 0.1, 80);
    const stage = new Group();
    scene.add(stage);

    const dTh = (Math.PI * 2) / 9;
    const dy = 0.5;
    const Rh = (W * 1.05) / dTh;
    const dPh = (Math.PI * 2) / N;
    const Rr = (N * H * 1.12) / (Math.PI * 2);
    const geoH = arc(W, H, Rh, "y");
    const geoR = arc(W, H, Rr, "x");
    const rigH = new Group();
    const rigR = new Group();
    stage.add(rigH, rigR);

    const shared = {
      uTime: { value: 0 },
      uSweep: { value: -10 },
      uCam: { value: camera.position },
      uFog: { value: new Vector2(10, 22) },
    };
    const mats: ShaderMaterial[] = [];
    const meshes: Mesh[][] = [];
    const textures: Texture<ImageBitmap>[] = [];
    const loaded: boolean[] = new Array(N).fill(false);
    const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    for (let i = 0; i < N; i++) {
      const m = new ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: DoubleSide,
        uniforms: {
          ...shared,
          uMap: { value: null },
          uLoad: { value: 0 },
          uFocus: { value: 0 },
          uImgA: { value: 1.5 },
          uCardA: { value: W / H },
          uSeed: { value: i * 1.7 },
        },
      });
      mats.push(m);
      const a = new Mesh(geoH, m);
      a.position.y = (i - (N - 1) / 2) * dy;
      a.rotation.y = i * dTh;
      const b = new Mesh(geoR, m);
      b.rotation.x = i * dPh;
      b.position.x = Math.sin(i * 1.3) * 0.2;
      a.frustumCulled = b.frustumCulled = false;
      rigH.add(a);
      rigR.add(b);
      meshes.push([a, b]);
    }

    // glowing wire through the helix, and a rim for each end of the reel
    const pts: Vector3[] = [];
    for (let t = 0; t <= (N - 1) * 4; t++) {
      const i = t / 4;
      pts.push(new Vector3(Math.sin(i * dTh) * Rh * 0.5, (i - (N - 1) / 2) * dy, Math.cos(i * dTh) * Rh * 0.5));
    }
    const spine = new TubeGeometry(new CatmullRomCurve3(pts), pts.length * 2, 0.022, 4, false);
    const glow = new MeshBasicMaterial({ color: 0xa48ff5, transparent: true, opacity: 0.6, blending: AdditiveBlending, depthWrite: false });
    rigH.add(new Mesh(spine, glow));
    const ringGeo = new TorusGeometry(Rr + 0.06, 0.02, 6, 120);
    ringGeo.rotateY(Math.PI / 2);
    const ringA = new Mesh(ringGeo, glow);
    const ringB = new Mesh(ringGeo, glow);
    ringA.position.x = -(W / 2 + 0.55);
    ringB.position.x = W / 2 + 0.55;
    rigR.add(ringA, ringB);

    let disposed = false;
    covers.forEach((src, i) => {
      photo(`/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`, renderer, (t) => (t.anisotropy = anisotropy), () => disposed).then((t) => {
        if (!t) return;
        textures.push(t);
        const u = mats[i].uniforms;
        u.uMap.value = t;
        u.uImgA.value = t.image.width / t.image.height;
        loaded[i] = true;
        if (still) draw();
      }, () => {});
    });

    let helix = true;
    let visH = 8;
    const layout = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      const aspect = w / h;
      renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.25 : 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      helix = aspect >= 0.95;
      if (helix) {
        camera.fov = 36;
        const tn = Math.tan((36 * Math.PI) / 360);
        const D = Math.max(12.6, 11.4 / (2 * tn * aspect));
        camera.position.set(0, 0.9, D);
        stage.position.set(aspect > 1.5 ? Math.min(2.4, aspect) : 0.6, -0.1, 0);
        shared.uFog.value.set(D - Rh * 0.5, D + Rh);
        visH = 2 * D * tn;
      } else {
        camera.fov = 40;
        const tn = Math.tan((40 * Math.PI) / 360);
        const D = (W * 1.1) / 2 / (tn * aspect);
        camera.position.set(0, 0, Rr + D);
        visH = 2 * D * tn;
        stage.position.set(0, -visH * 0.03, 0);
        shared.uFog.value.set(Rr + D, Rr + D + Rr * 2);
      }
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      rigH.visible = helix;
      rigR.visible = !helix;
      draw();
    };

    let f = 0;
    let last = -1;
    const mouse = { x: 0, y: 0 };
    const pose = (dt: number) => {
      const target = Math.min(1, Math.max(0, state.current.p)) * (N - 1);
      f += (target - f) * (still ? 1 : 1 - Math.exp(-dt * 7));
      if (helix) {
        rigH.rotation.y = -f * dTh;
        rigH.position.y = -(f - (N - 1) / 2) * dy;
      } else rigR.rotation.x = -f * dPh;
      for (let i = 0; i < N; i++) {
        const u = mats[i].uniforms;
        const want = Math.max(0, 1 - Math.abs(i - f) / 1.15);
        u.uFocus.value += (want - u.uFocus.value) * (still ? 1 : 0.18);
        const l = u.uLoad.value as number;
        u.uLoad.value = loaded[i] ? Math.min(1, l + dt * 2.2) : l;
        const s = 1 + 0.07 * u.uFocus.value;
        meshes[i][0].scale.setScalar(s);
        meshes[i][1].scale.setScalar(s);
      }
      shared.uSweep.value = -10 + ((shared.uTime.value * 0.16 + f * 0.12) % 1) * 20;
      stage.rotation.y += (mouse.x * 0.14 - stage.rotation.y) * 0.06;
      stage.rotation.x += (mouse.y * 0.05 - stage.rotation.x) * 0.06;
      const idx = Math.round(f);
      if (idx !== last) {
        if (last >= 0) step(idx, el);
        last = idx;
        cb.current(idx);
      }
    };
    let ready = false;
    const draw = () => {
      if (!ready) return;
      pose(1 / 60);
      renderer.render(scene, camera);
    };

    let raf = 0;
    let prev = 0;
    let visible = false;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((t - (prev || t)) / 1000, 0.05);
      prev = t;
      if (!ready) return;
      shared.uTime.value += dt;
      pose(dt);
      renderer.render(scene, camera);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      prev = 0;
      if (visible && !still && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = (e.clientX / innerWidth) * 2 - 1;
      mouse.y = (e.clientY / innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", sync);
    layout();
    // asking for errors makes the browser wait for the compiler
    if (process.env.NODE_ENV === "production") renderer.debug.checkShaderErrors = false;
    renderer.compileAsync(scene, camera).then(() => {
      if (disposed) return;
      ready = true;
      draw();
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      geoH.dispose();
      geoR.dispose();
      spine.dispose();
      ringGeo.dispose();
      glow.dispose();
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => {
        t.dispose();
        t.image.close();
      });
      renderer.dispose();
      renderer.forceContextLoss(); // phones allow about eight contexts, and a disposed one keeps its place until it is collected
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, state]);

  return <div ref={host} aria-hidden className={className} />;
}
