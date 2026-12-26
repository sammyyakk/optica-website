import { HalfFloatType, LinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget } from "three";
import { gsap } from "@/lib/motion/gsap";
import { keepPace, pace, paced } from "./pace";
import { warm } from "./warm";

/**
 * Folded dichroic film behind every page. Soft by nature, so it is drawn at a
 * third of the resolution, thirty times a second, a little taller than the
 * screen; frames in between slide the last drawing along with the page. The canvas
 * rides in the page too, so while scrolling it need not be redrawn for every frame. Alpha carries the fold height;
 * the glass pass turns that into fine contour lines at full resolution.
 */
const FILM = /* glsl */ `
precision highp float;
uniform vec2 uRes, uPoint, uAt; // uAt: page y of the first row, page px per texel, both in half screens
uniform float uTime, uSeed, uHalf;
float fold(vec2 p){
  float a = 0.0, s = 0.5;
  for(int i=0;i<4;i++){
    p += vec2(sin(p.y*1.35+uTime*0.11+uSeed*1.7), cos(p.x*1.15-uTime*0.09+uSeed))*0.72;
    a += s*sin(p.x*1.1+p.y*0.9); p = mat2(0.8,-0.6,0.6,0.8)*p*1.5; s *= 0.56;
  }
  return a;
}
void main(){
  // measured in the page, not the screen: scrolling can never make the pattern slip
  vec2 p = vec2((gl_FragCoord.x/uRes.x*2.0-1.0)*uHalf, 1.0-uAt.x-(1.0-gl_FragCoord.y/uRes.y)*uAt.y);
  p.x += uSeed*0.6; p *= 1.05;
  float e = 0.018, h = fold(p);
  vec2 g = vec2(fold(p+vec2(e,0.0))-h, fold(p+vec2(0.0,e))-h)/e;
  vec3 n = normalize(vec3(-g*0.62,1.0));
  vec3 l = normalize(vec3(uPoint.x*0.8-0.2, uPoint.y*0.6+0.45, 0.62));
  float spec = pow(max(dot(n,normalize(l+vec3(0.0,0.0,1.0))),0.0), 34.0);
  float rim = pow(1.0-n.z, 1.7);
  float film = 0.5+0.5*cos(h*9.0+rim*7.0+uSeed);
  vec3 hue = mix(vec3(0.33,0.21,0.92), vec3(0.72,0.07,0.36), smoothstep(0.55,1.0,film));
  vec3 c = vec3(0.028,0.008,0.092) + hue*rim*0.62;
  c += vec3(0.72,0.63,1.0)*spec*0.32;
  c += vec3(0.95,0.55,0.75)*pow(rim,3.0)*film*0.30;
  gl_FragColor = vec4(c, h);
}`;

/**
 * Liquid glass. Every on-screen .plate is a drop of glass lying on the film: a
 * rounded box with a domed edge that bends what is under it, splits it by
 * wavelength, catches the lamp on its rim and runs into its neighbours.
 */
const MAX = 16;
const GLASS = /* glsl */ `
precision highp float;
uniform sampler2D uFilm;
uniform vec2 uRes, uLamp;
uniform vec4 uBox[${MAX}];
uniform vec3 uMeta[${MAX}]; // radius, presence, height at which it has faded out
uniform int uCount;
uniform float uPx;
uniform vec4 uMap;
float box(vec2 p, vec4 b, float r){ vec2 q = abs(p-b.xy)-b.zw+r; return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r; }
// x: distance, y: how present the glass is
vec2 field(vec2 p){
  float d = 1e4, s = 0.0, k = 20.0*uPx;
  for(int i=0;i<${MAX};i++){
    if(i>=uCount) break;
    float e = box(p,uBox[i],uMeta[i].x) + (1.0-uMeta[i].y)*6.0*uPx;
    float h = clamp(0.5+0.5*(d-e)/k,0.0,1.0);
    s = mix(s,uMeta[i].y*smoothstep(uMeta[i].z,uMeta[i].z+84.0*uPx,p.y),h);
    d = mix(d,e,h)-k*h*(1.0-h);
  }
  return vec2(d,s);
}
vec4 raw(vec2 p){ return texture2D(uFilm, clamp(p*uMap.xy+uMap.zw,0.001,0.999)); }
float contour(float h, float w){ float x = h*17.0; float f = abs(fract(x)-0.5); return 1.0-smoothstep(0.0,max(w*17.0*1.15,0.012),0.5-f); }
vec3 under(vec2 p, float w, float lines){ vec4 t = raw(p); return t.rgb + vec3(0.40,0.31,0.86)*contour(t.a,w)*lines*(0.25+2.4*dot(t.rgb,vec3(0.5))); }
void main(){
  vec2 p = gl_FragCoord.xy;
  float fh = raw(p).a, hw = max(length(vec2(dFdx(fh),dFdy(fh))), 1e-5);
  vec3 c = under(p,hw,0.42);
  vec2 v = p/uRes-0.5;
#ifdef PLATES
  vec2 f = field(p);
  float d = f.x;
  float bevel = 30.0*uPx;
  if(d<-bevel-3.0*uPx){
    // the flat of the glass bends nothing: one look at the film is enough
    vec3 inside = under(p,hw,1.0)*1.42 + vec3(0.026,0.016,0.070) + vec3(0.16,0.10,0.42)*exp(d/(46.0*uPx))*0.55;
    inside += vec3(0.62,0.54,1.0)*exp(-dot(uLamp-p,uLamp-p)/(uPx*uPx*52000.0))*0.17;
    c = mix(under(p,hw,0.42),inside,f.y);
  } else if(d<70.0*uPx){
    float e = 1.0*uPx;
    vec2 g = vec2(field(p+vec2(e,0.0)).x-d, field(p+vec2(0.0,e)).x-d)/e;
    g /= max(length(g),1e-3);
    vec2 L = normalize(uLamp-p+vec2(0.001));
    float near = exp(-length(uLamp-p)/(520.0*uPx));
    // outside: a contact shadow, and light the drop has focused past its far edge
    float out1 = exp(-max(d,0.0)/(20.0*uPx))*f.y;
    vec3 o = c*(1.0-0.55*out1) + vec3(0.42,0.26,0.95)*pow(max(-dot(g,L),0.0),2.0)*exp(-max(d,0.0)/(12.0*uPx))*f.y*(0.10+0.5*near);
    // inside: a dome that falls away over the bevel
    float t = clamp(-d/bevel,0.0,1.0);
    float slope = (1.0-t)/sqrt(max(1.0-(1.0-t)*(1.0-t),0.03));
    vec2 bend = -g*min(slope,3.2)*19.0*uPx;
    vec3 r = under(p+bend*0.84,hw,1.0), m = under(p+bend,hw,1.0), b = under(p+bend*1.18,hw,1.0);
    vec3 inside = vec3(r.r,m.g,b.b)*1.42 + vec3(0.026,0.016,0.070);
    inside += vec3(0.16,0.10,0.42)*exp(d/(46.0*uPx))*0.55;
    float facing = dot(g,L);
    float line = smoothstep(2.4*uPx,0.4*uPx,abs(d+1.5*uPx));
    float band = exp(d/(7.0*uPx));
    vec3 lit = mix(vec3(0.72,0.62,1.0),vec3(1.0),pow(max(facing,0.0),2.0));
    inside += lit*line*(0.16 + 1.15*pow(max(facing,0.0),2.2)*(0.35+near) + 0.55*pow(max(-facing,0.0),4.0));
    inside += (lit*pow(max(facing,0.0),4.0)*(0.25+near) + vec3(1.0,0.35,0.62)*pow(max(-facing,0.0),3.0)*0.45)*band*0.42;
    // the lamp seen in the flat of the glass
    inside += vec3(0.62,0.54,1.0)*exp(-dot(uLamp-p,uLamp-p)/(uPx*uPx*52000.0))*0.17;
    c = mix(o, mix(c,inside,f.y), smoothstep(0.75*uPx,-0.75*uPx,d));
  }
#endif
  c *= 0.82 - 0.30*smoothstep(0.35,1.0,length(v*vec2(1.1,1.0))*1.4);
  c += (fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-0.5)/200.0;
  gl_FragColor = vec4(c,1.0);
}`;

/** How visible an element is made by its own inline style. */
const shown = ({ style }: HTMLElement) => (style.visibility === "hidden" ? 0 : style.opacity === "" ? 1 : +style.opacity);

/** Mounts the background in el. Throws when WebGL is missing. */
export function mountSilk(el: HTMLElement, seed: { current: number }) {
      const renderer = new WebGLRenderer({ antialias: false, depth: false, stencil: false, alpha: false });
  renderer.autoClear = false;
  const html = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const vertexShader = "void main(){gl_Position=vec4(position.xy,0.,1.);}";
  const film = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
  const u = { uRes: { value: new Vector2(1, 1) }, uPoint: { value: new Vector2(0.2, 0.3) }, uTime: { value: 10 }, uSeed: { value: seed.current }, uAt: { value: new Vector2() }, uHalf: { value: 1 } };
  const g = {
    uFilm: { value: film.texture },
    uRes: { value: new Vector2(1, 1) },
    uLamp: { value: new Vector2() },
    uBox: { value: Array.from({ length: MAX }, () => new Vector4()) },
    uMeta: { value: Array.from({ length: MAX }, () => new Vector3()) },
    uCount: { value: 0 },
    uPx: { value: 1 },
    uMap: { value: new Vector4() },
  };
  const silk = new ShaderMaterial({ vertexShader, fragmentShader: FILM, uniforms: u, depthTest: false, blending: NoBlending });
  const bare = new ShaderMaterial({ vertexShader, fragmentShader: GLASS, uniforms: g, depthTest: false, blending: NoBlending });
  const glass = new ShaderMaterial({ vertexShader, fragmentShader: GLASS, uniforms: g, defines: { PLATES: "" }, depthTest: false, blending: NoBlending });
  const quad = new Mesh<PlaneGeometry, ShaderMaterial>(new PlaneGeometry(2, 2), silk);
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);
  const camera = new OrthographicCamera();
  const canvas = renderer.domElement;
  canvas.className = "absolute inset-x-0 top-0 w-full will-change-transform";
  el.appendChild(canvas);

  // the plates that are on screen, kept by an observer so a frame only measures what it draws
  const live = new Set<HTMLElement>();
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target as HTMLElement) : live.delete(e.target as HTMLElement))), { rootMargin: "20%" });
  let dirty = true;
  const mo = new MutationObserver(() => (dirty = true));
  mo.observe(document.body, { childList: true, subtree: true });

  let W = 1;
  let H = 1;
  let over = 0;
  let spare = 0; // film drawn beyond the canvas, above and below
  let tall = 1;
  let filmTop = 0;
  let ratio = 1;
  let level = 0;
  let ready = false;
  const size = () => {
    W = document.documentElement.clientWidth;
    // the canvas rides in the page, so on touch it overhangs to cover scrolling that outruns a frame
    over = Math.round(innerHeight * (mouse ? 0.2 : 0.3));
    level = pace.level;
    ratio = Math.min(devicePixelRatio, paced(mouse ? [1.25, 1, 0.8, 0.66] : [1.5, 1.25, 1, 0.8]));
    H = innerHeight + over * 2;
    spare = Math.round(innerHeight * 0.3);
    tall = H + spare * 2;
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, true);
    renderer.getDrawingBufferSize(g.uRes.value);
    g.uPx.value = ratio;
    film.setSize(Math.round(W * 0.34), Math.round(tall * 0.34));
    u.uRes.value.set(film.width, film.height);
    u.uHalf.value = W / innerHeight;
    u.uAt.value.y = (tall * 2) / innerHeight;
    tick(true);
  };
  const target = new Vector2(0.2, 0.3);
  const lamp = { x: innerWidth * 0.7, y: innerHeight * 0.25 };
  let filmAt = 0;
  let prevY = scrollY;
  let idle = 0;
  let drawnAt = 0;
  let drawnY = 0;
  // where each plate stood in the page when it was last drawn, to tell the ones that move by themselves
  const stood = new WeakMap<HTMLElement, number>();
  const wanders = () => {
    let any = false;
    live.forEach((e) => {
      const was = stood.get(e);
      if (any || was === undefined) return;
      const b = e.getBoundingClientRect();
      any = b.top < innerHeight && b.bottom > 0 && Math.abs(b.top + scrollY - was) > 0.6;
    });
    return any;
  };

  let areas: number[][] = [];
  let boxes: number[][] = [];
  const measure = (top: number) => {
    if (dirty) {
      dirty = false;
      document.querySelectorAll<HTMLElement>(".plate").forEach((e) => !seen.has(e) && (seen.add(e), io.observe(e)));
    }
    const list: { b: DOMRect; k: number; r: number; end: number }[] = [];
    live.forEach((e) => {
      if (!e.isConnected) return live.delete(e);
      const w = e.offsetWidth;
      const h = e.offsetHeight;
      if (w < 90 || h < 48) return;
      const b = e.getBoundingClientRect();
      stood.set(e, b.top + scrollY);
      if (b.bottom < top - 80 || b.top > top + H + 80 || !b.width) return;
      // the canvas knows nothing of overflow: a plate with data-fade melts away before the end of its section
      const end = "fade" in e.dataset ? e.closest("section")!.getBoundingClientRect().bottom : Infinity;
      if (end < top) return;
      // a plate turned in 3D is not a box on the page: its glass melts away until it lies flat
      const skew = Math.abs(b.width / w - b.height / h) * 18;
      const cap = e.closest<HTMLElement>("[data-cap]");
      const k = Math.max(0, 1 - skew) * shown(e) * (cap ? shown(cap) : 1);
      if (k > 0.02) list.push({ b, k, r: Math.min(parseFloat(e.dataset.r ?? "") || (W < 768 ? 24 : 30), b.height / 2), end });
    });
    list.sort((a, b) => b.b.width * b.b.height - a.b.width * a.b.height);
    const n = Math.min(list.length, MAX);
    for (let i = 0; i < n; i++) {
      const { b, k, r, end } = list[i];
      g.uBox.value[i].set((b.left + b.width / 2) * ratio, (H - (b.top - top + b.height / 2)) * ratio, (b.width / 2) * ratio, (b.height / 2) * ratio);
      g.uMeta.value[i].set(r * ratio, k, end === Infinity ? -1e5 : (H - (end - top)) * ratio);
    }
    g.uCount.value = n;
    boxes = g.uBox.value.slice(0, n).map((v, k) => [...v.toArray(), ...g.uMeta.value[k].toArray()]);
    areas = [];
    for (let i = 0; i < n; i++) {
      const { b, end } = list[i];
      let a = [Math.max(0, b.left - 72), Math.max(0, H - (Math.min(b.bottom + 72, end) - top)), Math.min(W, b.right + 72), Math.min(H, H - (b.top - top) + 72)];
      if (a[2] <= a[0] || a[3] <= a[1]) continue;
      // overlapping neighbours share one pass
      for (let j = 0; j < areas.length; j++) {
        const o = areas[j];
        if (a[0] < o[2] && o[0] < a[2] && a[1] < o[3] && o[1] < a[3]) {
          a = [Math.min(a[0], o[0]), Math.min(a[1], o[1]), Math.max(a[2], o[2]), Math.max(a[3], o[3])];
          areas.splice(j, 1);
          j = -1;
        }
      }
      areas.push(a);
    }
  };

  function tick(force = false) {
    if (!ready || document.hidden || (!force && (html.hasAttribute("data-covered") || html.hasAttribute("data-lens") || html.hasAttribute("data-room")))) return;
    const now = performance.now();
    const y = scrollY;
    const moved = y !== prevY;
    idle = moved ? 0 : idle + 1;
    // at rest thirty frames a second is plenty; while scrolling the glass must stay glued to its text
    if (!force && idle > 12 && now - filmAt < 30) return;
    // the last drawing travels with the page and reaches past both ends of the screen, so it can stand in for a frame or two
    if (!force && moved && now - drawnAt < paced([12, 24, 30, 36]) && Math.abs(y - drawnY) < over * 0.6 && !wanders()) {
      prevY = y;
      return;
    }
    if (level !== pace.level && !force) return size();
    drawnAt = now;
    drawnY = y;
    const top = -over;
    canvas.style.transform = `translate3d(0,${y + top}px,0)`;
    const slid = y + top - spare - filmTop;
    if (force || now - filmAt >= 30 || Math.abs(slid) > spare) {
      const s = Math.min(now - filmAt, 80) / 1000;
      filmAt = now;
      u.uTime.value += s;
      filmTop = y + top - spare;
      u.uAt.value.x = (filmTop * 2) / innerHeight;
      u.uSeed.value += (seed.current - u.uSeed.value) * 0.06;
      u.uPoint.value.lerp(target, 0.07);
      quad.material = silk;
      renderer.setRenderTarget(film);
      renderer.render(scene, camera);
    }
    prevY = y;
    const lx = mouse ? (u.uPoint.value.x * 0.5 + 0.5) * innerWidth : innerWidth * (0.5 + 0.7 * Math.sin(y / 260));
    const ly = mouse ? (0.5 - u.uPoint.value.y * 0.5) * innerHeight : innerHeight * (0.4 + 0.3 * Math.cos(y / 410));
    lamp.x += (lx - lamp.x) * 0.2;
    lamp.y += (ly - lamp.y) * 0.2;
    g.uLamp.value.set(lamp.x * ratio, (H - (lamp.y - top)) * ratio);
    measure(top);
    g.uMap.value.set(1 / (W * ratio), 1 / (tall * ratio), 0, (tall - H - (y + top) + filmTop) / tall);
    renderer.setRenderTarget(null);
    quad.material = bare;
    renderer.render(scene, camera);
    if (g.uCount.value) {
      // the glass is the dear part: only draw it where there is some
      quad.material = glass;
      renderer.setScissorTest(true);
      for (const [x0, y0, x1, y1] of areas) {
        // each pass only knows the plates that reach into it
        let m = 0;
        for (const [bx, by, bw, bh, br, bk, bz] of boxes) {
          if (bx / ratio + bw / ratio < x0 || bx / ratio - bw / ratio > x1 || by / ratio + bh / ratio < y0 || by / ratio - bh / ratio > y1) continue;
          g.uBox.value[m].set(bx, by, bw, bh);
          g.uMeta.value[m++].set(br, bk, bz);
        }
        g.uCount.value = m;
        renderer.setScissor(x0, y0, x1 - x0, y1 - y0);
        renderer.render(scene, camera);
      }
      renderer.setScissorTest(false);
    }
  }
  const move = (e: PointerEvent) => e.pointerType === "mouse" && target.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  let lastW = 0;
  const resize = () => {
    // phone toolbars resize the window constantly; only a real change is worth a new buffer
    if (!mouse && innerWidth === lastW) return;
    lastW = innerWidth;
    if (ready) size();
  };
  keepPace(renderer);
  let gone = false;
  warm(renderer, [[silk, film], [bare, null], [glass, null]]).then(() => {
    if (gone) return;
    ready = true;
    html.setAttribute("data-glass", "");
    size();
  });
  const run = () => tick();
  const onScroll = () => tick(true);
  if (still) window.addEventListener("scroll", onScroll, { passive: true });
  else gsap.ticker.add(run);
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", move, { passive: true });
  return () => {
    gone = true;
    gsap.ticker.remove(run);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", move);
    io.disconnect();
    mo.disconnect();
    html.removeAttribute("data-glass");
    quad.geometry.dispose();
    for (const x of [silk, bare, glass, film]) x.dispose();
    renderer.dispose();
    renderer.forceContextLoss(); // phones allow about eight contexts, and a disposed one keeps its place until it is collected
    canvas.remove();
  };
}
