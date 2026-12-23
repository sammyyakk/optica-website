import { DataUtils, HalfFloatType, LinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, RedFormat, Scene, ShaderMaterial, DataTexture, Vector2, Vector4, WebGLRenderer, WebGLRenderTarget } from "three";
import { keepPace, pace, paced } from "@/components/optics/pace";
import { warm } from "@/components/optics/warm";
import { gsap } from "@/lib/motion/gsap";

/** The word as distances to its nearest edge, in glyph units: positive outside. */
function distances(parts: string[], box: { x: number; y: number; w: number; h: number }) {
  const W = 1280;
  const pad = 48;
  const k = (W - pad * 2) / box.w;
  const H = Math.ceil(box.h * k + pad * 2);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.setTransform(k, 0, 0, k, pad - box.x * k, pad - box.y * k);
  parts.forEach((d) => ctx.fill(new Path2D(d)));
  const a = ctx.getImageData(0, 0, W, H).data;
  const INF = 1e12;
  const out = new Float64Array(W * H);
  const inn = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const v = a[i * 4 + 3] / 255;
    out[i] = v === 1 ? 0 : v === 0 ? INF : Math.max(0, 0.5 - v) ** 2;
    inn[i] = v === 1 ? INF : v === 0 ? 0 : Math.max(0, v - 0.5) ** 2;
  }
  // exact distance transform, one axis at a time
  const n = Math.max(W, H);
  const f = new Float64Array(n);
  const v = new Uint16Array(n);
  const z = new Float64Array(n + 1);
  const line = (g: Float64Array, from: number, step: number, len: number) => {
    let q = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    f[0] = g[from];
    for (let i = 1; i < len; i++) {
      f[i] = g[from + i * step];
      let s;
      do {
        const r = v[q];
        s = (f[i] - f[r] + i * i - r * r) / (i - r) / 2;
      } while (s <= z[q] && --q > -1);
      q++;
      v[q] = i;
      z[q] = s;
      z[q + 1] = INF;
    }
    q = 0;
    for (let i = 0; i < len; i++) {
      while (z[q + 1] < i) q++;
      g[from + i * step] = f[v[q]] + (i - v[q]) ** 2;
    }
  };
  for (const g of [out, inn]) {
    for (let x = 0; x < W; x++) line(g, x, W, H);
    for (let y = 0; y < H; y++) line(g, y * W, 1, W);
  }
  const data = new Uint16Array(W * H);
  for (let i = 0; i < W * H; i++) data[i] = DataUtils.toHalfFloat((Math.sqrt(out[i]) - Math.sqrt(inn[i])) / k);
  const t = new DataTexture(data, W, H, RedFormat, HalfFloatType);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return { t, pad: pad / k };
}

const COMMON = /* glsl */ `
precision highp float;
uniform sampler2D uSdf;
uniform vec2 uSize, uLamp;
uniform vec4 uWord; // the texture's box on the page, px
uniform float uUnit; // px per glyph unit
float sdf(vec2 p){
  vec2 q = (p-uWord.xy)/uWord.zw, c = clamp(q,0.002,0.998);
  return texture2D(uSdf,c).r*uUnit + length((q-c)*uWord.zw);
}
vec3 stain(float x){ // what colour each part of the word gives the light
  return x<0.5 ? mix(vec3(0.30,0.20,1.0),vec3(0.62,0.34,1.0),x*2.0) : mix(vec3(0.62,0.34,1.0),vec3(1.0,0.14,0.46),x*2.0-1.0);
}`;

/** Light reaching every point: walk to the lamp and let each letter in the way colour what gets through. */
const LIGHT = COMMON + /* glsl */ `
uniform vec2 uRes;
uniform float uPower, uRing, uRingOn;
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uRes*uSize;
  vec2 v = uLamp-p; float D = length(v); v /= max(D,1e-3);
  float t = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))*5.0;
  vec3 thick = vec3(0.0); vec3 tint = vec3(0.0); float soft = 1.0;
  for(int i=0;i<28;i++){
    if(t>=D) break;
    vec2 q = p+v*t; float d = sdf(q);
    float s = max(abs(d)*0.92, 3.5+t*0.016);
    float in1 = smoothstep(1.5,-1.5,d)*min(s,D-t);
    if(in1>0.0){ vec3 c = stain(clamp((q.x-uWord.x)/uWord.z,0.0,1.0)); tint += c*in1; thick += in1; }
    // light grazing an edge splits: each colour is held back a little more than the last
    soft = min(soft, 0.35+7.0*max(d,0.0)/(0.09*t+4.0));
    t += s;
  }
  vec3 through = vec3(1.0);
  if(thick.x>0.01){ vec3 c = tint/thick.x; through = mix(vec3(1.0),c*0.95,1.0-exp(-thick/(9.0)))*(0.20+0.80*exp(-thick.x/70.0)); }
  through *= mix(vec3(0.62,0.52,0.80),vec3(1.0),clamp(vec3(soft*0.9,soft*0.96,soft*1.25),0.0,1.0));
  float R = min(uSize.x,uSize.y*1.4);
  float fall = 1.0/(1.0+pow(D/(R*0.30),2.0)) * smoothstep(R*1.35,R*0.35,D);
  float ring = uRingOn*exp(-pow((D-uRing)/(26.0+uRing*0.06),2.0));
  vec3 L = vec3(0.40,0.24,1.0)*through*(fall*uPower + ring*0.9*(0.3+fall));
  L += vec3(0.9,0.86,1.0)*exp(-D/16.0)*0.5*uPower;
  gl_FragColor = vec4(L,1.0);
}`;

/** The room and, in it, the glass. */
const ROOM = COMMON + /* glsl */ `
uniform sampler2D uLight;
uniform vec2 uRes;
uniform float uPx;
vec3 at(vec2 p){ vec2 q = p/uSize; return texture2D(uLight,vec2(q.x,1.0-q.y)).rgb; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uRes*uSize;
  float d = sdf(p);
  vec3 L = at(p);
  vec3 c = L*0.50;
  if(d<2.0){
    vec2 g = vec2(sdf(p+vec2(1.2,0.0))-sdf(p-vec2(1.2,0.0)), sdf(p+vec2(0.0,1.2))-sdf(p-vec2(0.0,1.2)));
    g /= max(length(g),1e-3);
    float bevel = uUnit*4.6, t = clamp(-d/bevel,0.0,1.0);
    float slope = (1.0-t)/sqrt(max(1.0-(1.0-t)*(1.0-t),0.05));
    vec2 bend = -g*slope*uUnit*5.0;
    vec3 r = vec3(at(p+bend*0.7).r, at(p+bend).g, at(p+bend*1.35).b);
    vec2 l = uLamp-p; float D = length(l); l /= max(D,1.0);
    float f = dot(g,l), near = exp(-D/(uSize.x*0.30));
    vec3 hue = stain(clamp((p.x-uWord.x)/uWord.z,0.0,1.0));
    vec3 b = vec3(0.040,0.018,0.105) + hue*0.12*(1.0-t*0.5) + r*(0.45+hue*1.9);
    float rim = smoothstep(uUnit*0.55+0.8,0.0,abs(d+uUnit*0.45));
    b += mix(hue,vec3(1.0),0.55)*rim*(0.24+2.3*pow(max(f,0.0),1.6)*(0.10+near)+0.55*pow(max(-f,0.0),3.0)*(0.15+near));
    b += mix(hue,vec3(1.0),0.35)*pow(max(f,0.0),3.0)*exp(d/(bevel*0.55))*near*1.5;
    c = mix(c,b,smoothstep(0.7,-0.7,d*uPx));
  }
  c = 1.0-exp(-c*1.5);
  float edge = smoothstep(0.0,0.22,p.y/uSize.y);
  float a = max(smoothstep(0.7,-0.7,d*uPx), 0.0);
  c += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/200.0;
  c = max(c,0.0)*mix(edge,1.0,a);
  gl_FragColor = vec4(c, a);
}`;

/**
 * The last room of every page: the word stands in it as coloured glass and the
 * pointer is the only lamp. Fingers carry it on touch; left alone it wanders.
 */
export function mountFooterLight(el: HTMLElement, word: HTMLElement, parts: string[], box: { x: number; y: number; w: number; h: number }) {
  const renderer = new WebGLRenderer({ alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sdf = distances(parts, box);
  const light = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
  const u = {
    uSdf: { value: sdf.t }, uSize: { value: new Vector2(1, 1) }, uLamp: { value: new Vector2() }, uWord: { value: new Vector4() }, uUnit: { value: 1 },
    uPower: { value: 1 }, uRing: { value: 0 }, uRingOn: { value: 0 },
  };
  const room = { uLight: { value: light.texture }, uRes: { value: new Vector2() }, uPx: { value: 1 } };
  const low = { uRes: { value: new Vector2() } };
  const vertexShader = "void main(){gl_Position=vec4(position.xy,0.,1.);}";
  const trace = new ShaderMaterial({ vertexShader, fragmentShader: LIGHT, uniforms: { ...u, ...low }, depthTest: false, blending: NoBlending });
  const show = new ShaderMaterial({ vertexShader, fragmentShader: ROOM, uniforms: { ...u, ...room }, depthTest: false, blending: NoBlending });
  const quad = new Mesh<PlaneGeometry, ShaderMaterial>(new PlaneGeometry(2, 2), trace);
  quad.frustumCulled = false;
  const scene = new Scene().add(quad) as Scene;
  const camera = new OrthographicCamera();
  const canvas = renderer.domElement;
  canvas.className = "absolute inset-0 size-full";
  el.appendChild(canvas);

  let w = 1;
  let h = 1;
  const lamp = u.uLamp.value;
  const want = new Vector2();
  let held = -1e9; // when a hand last moved the lamp
  let clock = 0;
  const wander = () => want.set(w * (0.5 + 0.42 * Math.sin(clock * 0.42)), h * (0.5 + 0.3 * Math.sin(clock * 0.61 + 1)));
  let ready = false;
  let level = 0;
  let drawn = 0;
  const draw = () => {
    if (!ready) return;
    quad.material = trace;
    renderer.setRenderTarget(light);
    renderer.render(scene, camera);
    quad.material = show;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  };
  // words and discs in the room that the lamp lights up, and where they stand
  const lit = Array.from(el.parentElement!.querySelectorAll<HTMLElement>("[data-glow]"));
  let spots: { x: number; y: number }[] = [];
  const seen = new Vector2(-1e4, 0);
  const glow = () => {
    if (seen.distanceToSquared(lamp) < 1) return;
    seen.copy(lamp);
    lit.forEach((e, i) => {
      e.style.setProperty("--x", `${Math.round(lamp.x - spots[i].x)}px`);
      e.style.setProperty("--y", `${Math.round(lamp.y - spots[i].y)}px`);
    });
  };
  const size = () => {
    w = el.clientWidth;
    h = el.clientHeight;
    if (!w || !h) return;
    level = pace.level;
    const detail = paced([0.4, 0.32, 0.26, 0.2]);
    const ratio = Math.min(devicePixelRatio, paced([1.25, 1, 0.8, 0.66]));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(room.uRes.value);
    room.uPx.value = ratio;
    light.setSize(Math.round(w * detail), Math.round(h * detail));
    low.uRes.value.set(light.width, light.height);
    u.uSize.value.set(w, h);
    const a = el.getBoundingClientRect();
    const b = word.getBoundingClientRect();
    const k = b.width / box.w;
    u.uUnit.value = k;
    const pad = sdf.pad * k;
    u.uWord.value.set(b.left - a.left - pad, b.top - a.top - pad, b.width + pad * 2, box.h * k + pad * 2);
    spots = lit.map((e) => {
      const q = e.getBoundingClientRect();
      return { x: q.left - a.left, y: q.top - a.top };
    });
    seen.x = -1e4;
    if (still) lamp.set(w * 0.36, h * 0.42);
    glow();
    draw();
  };
  let visible = false;
  const tick = (_t: number, dt: number) => {
    if (!visible || document.hidden) return;
    const d = Math.min(dt, 50);
    clock += d / 1000;
    if (performance.now() - held > 2600) wander();
    lamp.lerp(want, 1 - Math.exp(-d / (performance.now() - held > 2600 ? 700 : 90)));
    if (u.uRingOn.value > 0) {
      u.uRing.value += d * 1.5;
      u.uRingOn.value = Math.max(0, 1 - u.uRing.value / (Math.max(w, h) * 1.1));
    }
    // once the room fills the screen, what lies behind it need not be drawn
    document.documentElement.toggleAttribute("data-room", el.getBoundingClientRect().top < -0.24 * h);
    const now = performance.now();
    if (now - drawn < paced([12, 24, 30, 36])) return;
    drawn = now;
    if (level !== pace.level) size();
    glow();
    draw();
  };
  const carry = (x: number, y: number) => {
    const b = el.getBoundingClientRect();
    if (y < b.top) return;
    want.set(x - b.left, y - b.top);
    held = performance.now();
  };
  const onMove = (e: PointerEvent) => visible && e.pointerType === "mouse" && carry(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => visible && carry(e.touches[0].clientX, e.touches[0].clientY);
  const onDown = (e: PointerEvent) => {
    if (!visible) return;
    carry(e.clientX, e.clientY);
    u.uRing.value = 0;
    u.uRingOn.value = 1;
  };
  keepPace(renderer);
  warm(renderer, [[trace, light], [show, null]]).then(() => {
    ready = true;
    draw();
  });
  const ro = new ResizeObserver(size);
  ro.observe(el);
  document.fonts.ready.then(() => el.isConnected && size());
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) document.documentElement.removeAttribute("data-room");
  });
  io.observe(el);
  if (!still) {
    wander();
    lamp.copy(want);
    gsap.ticker.add(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
  }
  return () => {
    ready = false;
    gsap.ticker.remove(tick);
    document.documentElement.removeAttribute("data-room");
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("touchmove", onTouch);
    window.removeEventListener("pointerdown", onDown);
    ro.disconnect();
    io.disconnect();
    quad.geometry.dispose();
    for (const x of [trace, show, light, sdf.t]) x.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
