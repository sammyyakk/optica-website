import { HalfFloatType, LinearFilter, Mesh, NoBlending, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";
import { gsap } from "@/lib/motion/gsap";
import { bakeStudio } from "@/components/optics/studio";
import { keepPace, pace, paced } from "@/components/optics/pace";
import { warm } from "@/components/optics/warm";
import { whenRevealed } from "@/components/transition/state";
import { BARREL, COPY } from "./shaders";
import { buildLetters } from "./letters";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const leg = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));
/** Eye distance at which one world unit is half the short side of the screen. */
const EYE = 3.2;

/** Mounts the lens in el. Throws when WebGL is missing. */
export function mountLens(el: HTMLElement) {
  const renderer = new WebGLRenderer({ alpha: true, premultipliedAlpha: true, antialias: true, stencil: false });
  renderer.autoClear = false;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const env = bakeStudio(renderer);
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
  const u = {
    uEnv: { value: env.texture }, uRes: { value: new Vector2(1, 1) }, uPoint: { value: new Vector2() },
    uTime: { value: 0 }, uCam: { value: 0 }, uIris: { value: 0.6 }, uIn: { value: 0 }, uOut: { value: 0 }, uHush: { value: 1 },
  };
  const copy = { uTex: { value: target.texture }, uRes: { value: new Vector2(1, 1) } };
  const vertexShader = "void main(){gl_Position=vec4(position.xy,0.,1.);}";
  const barrel = new ShaderMaterial({ uniforms: u, vertexShader, fragmentShader: BARREL, depthTest: false, depthWrite: false, blending: NoBlending });
  const blit = new ShaderMaterial({ uniforms: copy, vertexShader, fragmentShader: COPY, depthTest: false, depthWrite: false, blending: NoBlending });
  const quad = new Mesh<PlaneGeometry, ShaderMaterial>(new PlaneGeometry(2, 2), barrel);
  quad.frustumCulled = false;
  const flat = new Scene().add(quad);
  const ortho = new OrthographicCamera();
  const letters = buildLetters(u.uEnv, u.uPoint);
  const scene = new Scene().add(letters.group);
  const camera = new PerspectiveCamera(40, 1, 0.03, 30);
  camera.position.z = EYE;

  const canvas = renderer.domElement;
  canvas.className = "absolute inset-0 size-full";
  el.appendChild(canvas);

  const s = { want: 0, p: 0, t: still ? 9 : 0, in: still ? 1 : 0 };
  const point = new Vector2();
  let level = 0;
  let ready = false;
  let drawn = 0;
  let short = 1;
  let unit = 0.003;
  let top = 0.16;
  const size = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    short = Math.min(w, h);
    level = pace.level;
    // resolution of the barrel alone; the letters always draw at full size
    const detail = paced([0.7, 0.55, 0.45, 0.36]);
    renderer.setPixelRatio(Math.min(devicePixelRatio, paced([1.75, 1.5, 1.25, 1])));
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(copy.uRes.value);
    target.setSize(Math.round(w * detail), Math.round(h * detail));
    u.uRes.value.set(target.width, target.height);
    camera.aspect = w / h;
    camera.fov = 2 * Math.atan(h / short / EYE) * (180 / Math.PI);
    camera.updateProjectionMatrix();
    unit = ((w < h ? 0.7 : 0.62) * 2) / 653;
    top = 0.05;
  };
  function draw(dt: number) {
    if (!ready) return;
    const { p } = (s.p += (s.want - s.p) * (still ? 1 : 1 - Math.exp(-dt / 90)), s);
    u.uTime.value += dt / 1000;
    u.uPoint.value.lerp(point, 1 - Math.exp(-dt / 140));
    u.uIn.value = s.in;
    u.uCam.value = 7.8 * (0.3 * clamp(p / 0.86) + 0.7 * leg(p, 0.1, 0.88)) - (1 - s.in) * 1.2;
    u.uIris.value = 0.1 + 0.42 * s.in + 1.1 * leg(p, 0.14, 0.5);
    u.uHush.value = 1 - leg(p, 0.08, 0.24);
    u.uOut.value = leg(p, 0.7, 0.9);
    quad.material = barrel;
    renderer.setRenderTarget(target);
    renderer.render(flat, ortho);
    renderer.setRenderTarget(null);
    renderer.clear();
    quad.material = blit;
    renderer.render(flat, ortho);
    const first = clamp(p / 0.36);
    if (first < 1) {
      const { x, y } = u.uPoint.value;
      letters.group.rotation.set(-y * 0.09 * (1 - first), x * 0.14 * (1 - first), 0);
      letters.pose(s.t, first, unit, top);
      renderer.render(scene, camera);
    }
  }
  let visible = true;
  let live = false;
  const tick = (_t: number, dt: number) => {
    if (!visible || document.hidden || document.documentElement.hasAttribute("data-covered")) return;
    if (live && ready) s.t += Math.min(dt, 40) / 1000;
    const now = performance.now();
    const gap = now - drawn;
    if (gap < 12) return; // sixty odd a second is all this scene can use, however fast the screen
    drawn = now;
    if (level !== pace.level) size();
    draw(Math.min(gap, 60));
  };
  keepPace(renderer);
  Promise.all([env.ready, warm(renderer, [[barrel, target], [blit, null]]), renderer.compileAsync(scene, camera)]).then(() => {
    ready = true;
    draw(16);
  });
  const ro = new ResizeObserver(() => {
    size();
    draw(16);
  });
  ro.observe(el);
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(el);
  const move = (e: PointerEvent) => e.pointerType === "mouse" && point.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  let cancel = () => {};
  if (!still) {
    window.addEventListener("pointermove", move, { passive: true });
    gsap.ticker.add(tick);
    cancel = whenRevealed(() => {
      live = true;
      gsap.to(s, { in: 1, duration: 1.8, ease: "power2.out" });
    });
  }
  return {
    progress: (p: number) => void (s.want = p),
    dispose() {
      ready = false;
      cancel();
      gsap.killTweensOf(s);
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move);
      ro.disconnect();
      io.disconnect();
      letters.dispose();
      quad.geometry.dispose();
      for (const x of [barrel, blit, target, env]) x.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // phones allow about eight contexts, and a disposed one keeps its place until it is collected
      canvas.remove();
    },
  };
}
