import { CanvasTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";
import { gsap } from "@/lib/motion/gsap";
import { keepPace, pace, paced } from "@/components/optics/pace";
import { warm } from "@/components/optics/warm";

const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";

/** Light leaving the lamp, cut by the letters: every pixel looks back towards the lamp and adds up what got through. */
const RAYS = /* glsl */ `
precision highp float;
varying vec2 v;
uniform sampler2D uMask;
uniform vec2 uLamp, uRes;
uniform float uTime;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 d = (uLamp - v) * 0.8 / 44.0;
  vec2 p = v + d * hash(gl_FragCoord.xy);
  vec3 c = vec3(0.0);
  float w = 1.0;
  for(int i = 0; i < 44; i++){
    float t = float(i) / 44.0;
    vec3 hue = t < 0.35 ? mix(vec3(1.0,0.97,1.0), vec3(0.64,0.52,1.0), t/0.35) : mix(vec3(0.56,0.36,1.0), vec3(1.0,0.16,0.44), (t-0.35)/0.65);
    c += texture2D(uMask, p).r * w * hue;
    p += d; w *= 0.962;
  }
  vec2 q = v * vec2(uRes.x/uRes.y, 1.0);
  float smoke = 0.55 + 0.6 * noise(q*3.0 + vec2(uTime*0.09, -uTime*0.05)) * noise(q*7.0 - vec2(uTime*0.06, uTime*0.11)) * 2.0;
  gl_FragColor = vec4(c * 0.085 * smoke, 1.0);
}`;

const SHOW = /* glsl */ `
precision highp float;
varying vec2 v;
uniform sampler2D uMask, uRays;
uniform float uPower;
uniform vec2 uLamp;
void main(){
  vec2 off = (v - uLamp) * 0.006;
  vec3 cut = vec3(texture2D(uMask, v + off).r, texture2D(uMask, v).r, texture2D(uMask, v - off).r);
  vec3 c = texture2D(uRays, v).rgb * uPower + cut * (0.16 + 0.9 * uPower) * mix(vec3(0.78,0.7,1.0), vec3(1.0), uPower);
  float edge = smoothstep(0.0, 0.22, v.y) * smoothstep(1.0, 0.8, v.y) * smoothstep(0.0, 0.06, v.x) * smoothstep(1.0, 0.94, v.x);
  c = (1.0 - exp(-c * 1.35)) * edge;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`;

/** Words broken into the lines that let the letters be largest. */
function setLines(ctx: CanvasRenderingContext2D, text: string, w: number, h: number) {
  const words = text.split(/\s+/);
  let best = { size: 0, lines: [text] };
  for (let n = 1; n <= Math.min(3, words.length); n++) {
    const lines: string[] = [];
    const goal = text.length / n;
    for (const word of words) {
      const last = lines[lines.length - 1];
      if (last !== undefined && (lines.length === n || (last + word).length <= goal + 1)) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    const wide = Math.max(...lines.map((l) => ctx.measureText(l).width)) / 100;
    const size = Math.min(w / wide, h / (lines.length * 0.95));
    if (size > best.size) best = { size, lines };
  }
  return best;
}

/** Mounts the projector in el. Throws when WebGL is missing. */
export function mountProjector(el: HTMLElement, first: string) {
  const renderer = new WebGLRenderer({ antialias: false, alpha: true, depth: false, stencil: false });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const art = document.createElement("canvas");
  const ctx = art.getContext("2d")!;
  let mask = new CanvasTexture(art);
  const rays = new WebGLRenderTarget(2, 2, { depthBuffer: false });
  const u = {
    uMask: { value: mask }, uRays: { value: rays.texture }, uLamp: { value: new Vector2(0.5, 0.4) },
    uRes: { value: new Vector2(1, 1) }, uTime: { value: 3 }, uPower: { value: still ? 1 : 0 },
  };
  const pass = (fragmentShader: string) => new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: u, depthTest: false, depthWrite: false, transparent: false });
  const cast = pass(RAYS);
  const show = pass(SHOW);
  const quad = new Mesh(new PlaneGeometry(2, 2), cast);
  quad.frustumCulled = false;
  const scene = new Scene().add(quad) as Scene;
  const camera = new OrthographicCamera();
  renderer.domElement.className = "absolute inset-0 size-full";
  el.appendChild(renderer.domElement);
  const family = getComputedStyle(el).fontFamily;

  let text = first;
  const cut = () => {
    const w = art.width;
    const h = art.height;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const font = (size: number) => `680 ${size}px ${family}`;
    ctx.font = font(100);
    ctx.letterSpacing = "-3px";
    const { size, lines } = setLines(ctx, text, w * 0.84, h * 0.42);
    ctx.font = font(size);
    ctx.letterSpacing = `${-0.03 * size}px`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    lines.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.41 + (i - (lines.length - 1) / 2) * size * 0.95));
    mask.needsUpdate = true;
  };
  let ready = false;
  let level = 0;
  const render = () => {
    if (!ready) return;
    quad.material = cast;
    renderer.setRenderTarget(rays);
    renderer.render(scene, camera);
    quad.material = show;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  };

  let visible = false;
  let raf = 0;
  let last = 0;
  const aim = new Vector2(0.5, 0.4);
  let steered = 0;
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (last && t - last < paced([24, 28, 32, 40])) return;
    if (level !== pace.level) size();
    const dt = Math.min(t - (last || t), 60) / 1000;
    last = t;
    u.uTime.value += dt;
    // left alone, the lamp sways by itself
    if (t - steered > 2500) aim.set(0.5 + Math.sin(u.uTime.value * 0.5) * 0.3, 0.42 + Math.sin(u.uTime.value * 0.37) * 0.16);
    u.uLamp.value.lerp(aim, 1 - Math.exp(-dt * 3.2));
    render();
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (visible && !still && !document.hidden) raf = requestAnimationFrame(loop);
  };
  // the lamp strikes: a stutter, then full power
  const strike = () => {
    gsap.killTweensOf(u.uPower);
    return gsap.to(u.uPower, { keyframes: [{ value: 0.7, duration: 0.06 }, { value: 0.12, duration: 0.09 }, { value: 1.5, duration: 0.12 }, { value: 1, duration: 0.9 }], ease: "power2.out" });
  };

  const size = () => {
    level = pace.level;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, paced([1.5, 1, 0.85, 0.7]));
    const soft = paced([0.5, 0.4, 0.32, 0.26]);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    u.uRes.value.set(w, h);
    rays.setSize(Math.round(w * soft), Math.round(h * soft));
    const k = Math.min(devicePixelRatio, 1.5, 2048 / w);
    art.width = Math.round(w * k);
    art.height = Math.round(h * k);
    mask.dispose();
    mask = new CanvasTexture(art);
    mask.minFilter = LinearFilter;
    mask.generateMipmaps = false;
    u.uMask.value = mask;
    cut();
    render();
  };
  keepPace(renderer);
  warm(renderer, [[cast, rays], [show, null]]).then(() => {
    ready = true;
    render();
  });
  const ro = new ResizeObserver(size);
  ro.observe(el);
  let struck = false;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (e.intersectionRatio > 0.35 && !struck && !still) struck = !!strike();
    sync();
  }, { threshold: [0, 0.4] });
  io.observe(el);
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const b = el.getBoundingClientRect();
    if (e.clientY < b.top || e.clientY > b.bottom) return;
    steered = performance.now();
    aim.set((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height);
  };
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", sync);
  document.fonts.ready.then(() => {
    cut();
    render();
  });

  return {
    /** `live` swaps the letters at once, for typing; otherwise the lamp goes out and strikes again */
    name(next: string, live = false) {
      if (next === text) return;
      const swap = () => {
        text = next;
        cut();
        if (still) render();
      };
      gsap.killTweensOf(u.uPower);
      if (still) return swap();
      struck = true;
      if (live) {
        swap();
        gsap.fromTo(u.uPower, { value: 1.45 }, { value: 1, duration: 0.6, ease: "power2.out" });
      } else gsap.to(u.uPower, { value: 0, duration: 0.35, ease: "power2.in", onComplete: () => { swap(); strike(); } });
    },
    dispose() {
      ready = false;
      cancelAnimationFrame(raf);
      gsap.killTweensOf(u.uPower);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      quad.geometry.dispose();
      for (const x of [cast, show, mask, rays]) x.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
