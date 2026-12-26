import { Euler, LinearFilter, Matrix3, Matrix4, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";
import { bakeStudio } from "./studio";
import { keepPace, pace, paced } from "./pace";
import { rest } from "./rest";
import { warm } from "./warm";
import { SLOTS, sequence, type CutName } from "./cuts";

/**
 * Lead crystal, traced: light refracts in, bounces off the back facets, loses a
 * little red and green to the body of the glass and leaves slightly split by
 * wavelength. Where two facets meet, their normals are blended over a hair's
 * width: that is the polished bevel, and it also keeps every edge, including the
 * ones seen through the stone, free of stair-steps.
 */
const FRAG = /* glsl */ `
precision highp float;
#define N ${SLOTS}
uniform vec4 uP[N];
uniform mat3 uR;
uniform vec2 uRes;

uniform samplerCube uEnv;
uniform vec2 uJit;
uniform int uN;
vec3 studio(vec3 d){ return textureCube(uEnv,d).rgb; }
const float IOR = 1.74;
float fresnel(float c){ return 0.073 + 0.927*pow(1.0-clamp(c,0.0,1.0),5.0); }
vec3 bevel(vec3 m, vec3 m2, float dist, float w){ return normalize(mix(m,m2,0.5*(1.0-smoothstep(0.0,w,dist)))); }

void main(){
  vec2 uv = ((gl_FragCoord.xy+uJit)*2.0-uRes)/min(uRes.x,uRes.y);
  vec3 ro = vec3(0.0,0.0,3.8)*uR, rd = normalize(vec3(uv*1.46,-3.8))*uR;
  float t0=-1e4, tb=-1e4, db=0.0, t1=1e4; vec3 n=vec3(0.0,1.0,0.0), nb=n;
  for(int i=0;i<N;i++){
    if(i>=uN) break;
    vec3 q=uP[i].xyz; float dn=dot(q,rd), t=(uP[i].w-dot(q,ro))/dn;
    if(dn<0.0){
      if(t>t0){ if(dot(q,n)<0.9999){ tb=t0; nb=n; db=dot(n,rd); } t0=t; n=q; }
      else if(t>tb && dot(q,n)<0.9999){ tb=t; nb=q; db=dn; }
    } else t1=min(t1,t);
  }
  float len = t1-t0;
  float px = 2.0*1.46/min(uRes.x,uRes.y);
  float a = clamp(len/clamp(fwidth(len),1e-5,px*10.0)+0.5,0.0,1.0);
  if(a<=0.0){ gl_FragColor=vec4(0.0); return; }
  mat3 W = transpose(uR);
  vec3 p = ro+rd*t0;
  float edge = max(db*(tb-t0),0.0);
  vec3 fn = bevel(n,nb,edge,max(0.017,px*2.0));
  float f = fresnel(-dot(rd,fn));
  vec3 col = studio(W*reflect(rd,fn))*f;
  vec3 d = refract(rd,fn,1.0/IOR);
  vec3 through = vec3(1.0-f);
  float w0 = max(0.007,px*3.2);
  for(int b=0;b<4;b++){
    float t=1e4, t2=1e4, d2=0.0; vec3 m=vec3(0.0,1.0,0.0), m2=m;
    for(int i=0;i<N;i++){
    if(i>=uN) break;
      vec3 q=uP[i].xyz; float dn=dot(q,d);
      if(dn>1e-4){
        float s=(uP[i].w-dot(q,p))/dn;
        if(s<t){ if(dot(q,m)<0.9999){ t2=t; m2=m; d2=dot(m,d); } t=s; m=q; }
        else if(s<t2 && dot(q,m)<0.9999){ t2=s; m2=q; d2=dn; }
      }
    }
    t=max(t,0.0);
    p += d*t;
    through *= exp(-t*vec3(0.20,0.30,0.045));
    m = bevel(m,m2,max(d2*(t2-t),0.0),w0);
    vec3 r=refract(d,-m,IOR-0.022), g=refract(d,-m,IOR), v=refract(d,-m,IOR+0.034);
    float k=0.0;
    if(dot(g,g)>0.0){
      // ease into total internal reflection, otherwise its boundary cuts a hard line
      float cosOut=-dot(g,-m);
      k=(1.0-fresnel(cosOut))*smoothstep(0.0,0.22,cosOut);
      vec3 lg=studio(W*g);
      vec3 o=vec3(dot(r,r)>0.0?studio(W*r).r:lg.r, lg.g, dot(v,v)>0.0?studio(W*v).b:lg.b);
      o.g=min(o.g,max(o.b*0.98,o.r*0.55));
      col += through*k*o;
    }
    through *= 1.0-k;
    if(max(through.r,through.b)<0.04) break;
    d = reflect(d,m);
  }
  // light caught in the thickness left over after the last bounce
  col += through*vec3(0.05,0.03,0.15);
  col *= 1.18;
  col = (col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);
  col = pow(clamp(col,0.0,1.0),vec3(0.80));
  col += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;
  gl_FragColor = vec4(max(col,0.0)*a,a);
}`;

/** Blends jittered frames into clean edges and drops lone bright pixels no neighbour agrees with. */
const RESOLVE = /* glsl */ `
precision highp float;
uniform sampler2D uNow, uPast;
uniform vec2 uRes;
uniform float uMix;
void main(){
  vec2 e = 1.0/uRes, uv = gl_FragCoord.xy*e;
  vec4 c = texture2D(uNow,uv), lo = vec4(9.0), hi = vec4(-9.0), sum = vec4(0.0);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    if(x==0&&y==0) continue;
    vec4 s = texture2D(uNow,uv+vec2(float(x),float(y))*e);
    lo=min(lo,s); hi=max(hi,s); sum+=s;
  }
  vec4 mean = sum/8.0;
  c = clamp(c, mix(lo,mean,0.25), mix(hi,mean,0.25));
  vec4 past = clamp(texture2D(uPast,uv), min(lo,c), max(hi,c));
  gl_FragColor = mix(past,c,uMix);
}`;
/**
 * Puts the traced picture on the canvas, which always has the screen's own
 * resolution. A smaller picture is enlarged with a sharp cubic filter, held
 * within its neighbours so no edge rings; a larger one is averaged down.
 */
const COPY = /* glsl */ `
precision highp float;
uniform sampler2D uNow;
uniform vec2 uRes, uOut;
void main(){
  vec2 uv = gl_FragCoord.xy/uOut;
  if(uRes.x>=uOut.x){ gl_FragColor = texture2D(uNow,uv); return; }
  vec2 p = uv*uRes, c = floor(p-0.5)+0.5, f = p-c;
  vec2 w0 = f*(-0.5+f*(1.0-0.5*f)), w1 = 1.0+f*f*(-2.5+1.5*f), w2 = f*(0.5+f*(2.0-1.5*f)), w3 = f*f*(-0.5+0.5*f);
  vec2 w12 = w1+w2, e = 1.0/uRes, t0 = (c-1.0)*e, t12 = (c+w2/w12)*e, t3 = (c+2.0)*e;
  vec4 o = texture2D(uNow,vec2(t12.x,t0.y))*w12.x*w0.y + texture2D(uNow,vec2(t0.x,t12.y))*w0.x*w12.y + texture2D(uNow,t12)*w12.x*w12.y
    + texture2D(uNow,vec2(t3.x,t12.y))*w3.x*w12.y + texture2D(uNow,vec2(t12.x,t3.y))*w12.x*w3.y;
  o /= w12.x*w0.y + w0.x*w12.y + w12.x*w12.y + w3.x*w12.y + w12.x*w3.y;
  vec4 a = texture2D(uNow,c*e), b = texture2D(uNow,(c+vec2(1.0,0.0))*e), g = texture2D(uNow,(c+vec2(0.0,1.0))*e), h = texture2D(uNow,(c+1.0)*e);
  gl_FragColor = clamp(o, min(min(a,b),min(g,h)), max(max(a,b),max(g,h)));
}`;

/**
 * How finely stones are traced, as the longest side in pixels. Found by trying:
 * it climbs while frames come easily and settles below the first size that does
 * not hold. Detail comes first: a stone turns slowly, so it is only traced on
 * every frame once it is as fine as the screen can show. Shared by every stone and kept for the visit, so it is learnt once.
 */
const LOW = 600;
const HIGH = 2400;
const quality = { side: 1000, ceiling: HIGH, drops: 0, smooth: false };
const KEY = "stone-quality";
try {
  const [side, ceiling] = (sessionStorage.getItem(KEY) ?? "").split(",").map(Number);
  if (side >= LOW && ceiling >= side) Object.assign(quality, { side, ceiling });
} catch {}
const remember = () => {
  try {
    sessionStorage.setItem(KEY, `${Math.round(quality.side)},${Math.round(quality.ceiling)}`);
  } catch {}
};
const VERT = "void main(){gl_Position=vec4(position.xy,0.,1.);}";
const JITTER = [[0, 0.17], [-0.25, -0.17], [0.25, 0.39], [-0.375, 0.06], [0.125, -0.28], [-0.125, 0.28], [0.375, -0.06], [0.44, -0.39]];

/** Mounts a stone in el. Throws when WebGL is missing. */
export function mountGem(el: HTMLElement, cuts: CutName[], tilt: number) {
    const renderer = new WebGLRenderer({ alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shapes = sequence(cuts);
    const planes = shapes[0].slice();
    const env = bakeStudio(renderer);
    const live = new Float32Array(SLOTS * 4);
    const uniforms = { uP: { value: live }, uN: { value: 0 }, uEnv: { value: env.texture }, uJit: { value: new Vector2() }, uR: { value: new Matrix3() }, uRes: { value: new Vector2(1, 1) } };
    const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, blending: NoBlending, depthTest: false });
    const rt = () => new WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
    const now0 = rt();
    let past = rt();
    let next = rt();
    const resolve = new ShaderMaterial({ vertexShader: VERT, fragmentShader: RESOLVE, uniforms: { uNow: { value: now0.texture }, uPast: { value: past.texture }, uRes: uniforms.uRes, uMix: { value: 1 } }, blending: NoBlending, depthTest: false });
    const copy = new ShaderMaterial({ vertexShader: VERT, fragmentShader: COPY, uniforms: { uNow: { value: next.texture }, uRes: uniforms.uRes, uOut: { value: new Vector2(1, 1) } }, blending: NoBlending, depthTest: false });
    // planes that coincide cost time and add nothing
    const pack = () => {
      let n = 0;
      for (let i = 0; i < planes.length; i += 4) {
        let dup = false;
        for (let j = 0; j < n && !dup; j++) dup = Math.abs(planes[i] - live[j * 4]) + Math.abs(planes[i + 1] - live[j * 4 + 1]) + Math.abs(planes[i + 2] - live[j * 4 + 2]) + Math.abs(planes[i + 3] - live[j * 4 + 3]) < 2e-3;
        if (!dup) live.set(planes.subarray(i, i + 4), n++ * 4);
      }
      uniforms.uN.value = n;
    };
    pack();
    const quad = new Mesh<PlaneGeometry, ShaderMaterial>(new PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const scene = new Scene();
    scene.add(quad);
    const camera = new OrthographicCamera();
    renderer.domElement.className = "absolute inset-0 size-full";
    el.appendChild(renderer.domElement);

    const m4 = new Matrix4();
    const euler = new Euler();
    const want = { x: 0, y: 0, px: 0, py: 0 };
    const now = { x: 0, y: 0, px: 0, py: 0 };
    let side = 0; // what this stone is traced at now
    let most = 0; // beyond this, more pixels cannot be seen
    let slow = 0;
    let hard = 0; // frames missed during a scroll, to act on once it ends
    let sum = 0;
    let count = 0;
    let best = 99; // the screen's own frame time, as far as seen
    let calm = 0;
    let drawn = 0;
    let tried = -1e9;
    let from = 0; // frames are not judged while the page is still loading or just came back
    let spin = 0.4;
    let raf = 0;
    let last = 0;
    let visible = false;
    let ready = false;

    let fresh = true;
    let frame = 0;
    let lastAngle = 0;
    const pass = (m: ShaderMaterial, to: WebGLRenderTarget | null) => {
      quad.material = m;
      renderer.setRenderTarget(to);
      renderer.render(scene, camera);
    };
    const cap = () => (still ? HIGH : paced([HIGH, 1300, 900, 700]));
    const trace = () => {
      const w = Math.max(el.clientWidth, 1);
      const h = Math.max(el.clientHeight, 1);
      side = Math.min(still ? Math.max(quality.side, 1400) : quality.side, most, cap());
      const k = side / Math.max(w, h);
      uniforms.uRes.value.set(Math.round(w * k), Math.round(h * k));
      for (const t of [now0, past, next]) t.setSize(uniforms.uRes.value.x, uniforms.uRes.value.y);
      fresh = true;
    };
    const size = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      renderer.setPixelRatio(ratio);
      renderer.setSize(el.clientWidth, el.clientHeight, false);
      renderer.getDrawingBufferSize(copy.uniforms.uOut.value);
      most = Math.min(HIGH, Math.max(el.clientWidth, el.clientHeight, 1) * ratio * (ratio > 1.5 ? 1.4 : 1.9));
      trace();
    };
    const tune = (t: number, dt: number) => {
      // new sizes mean new buffers, which would themselves drop frames: they wait for the page to stop
      if (!rest(140)) return void (slow = sum = count = 0, hard = dt > 19 ? hard + 1 : hard);
      if (hard > 12) slow = 13;
      hard = 0;
      if (side !== Math.min(quality.side, most, cap())) trace(); // another stone has learnt something
      slow = dt > 19 ? slow + 1 : Math.max(0, slow - 0.5);
      sum += dt;
      const full = ++count >= 40;
      const mean = sum / count;
      if (slow > 12 || (full && mean > 18.6)) {
        slow = sum = count = calm = 0;
        if (quality.smooth) return void (quality.smooth = false);
        if (side <= LOW) return;
        // a step up that failed at once marks the limit; so does falling back again and again
        if (t - tried < 2500 || ++quality.drops > 2) quality.ceiling = Math.max(LOW, side * 0.86);
        quality.side = Math.max(LOW, side * 0.84);
        remember();
        return trace();
      }
      if (!full) return;
      sum = count = 0;
      best = Math.min(best, mean);
      // fast screens may give up some of their spare frames for detail, a 60 Hz one has none to give
      // a limit found under a passing load is worth testing again after a while
      if (t - tried > 40000) quality.ceiling = Math.min(HIGH, quality.ceiling * 1.25);
      calm = mean < Math.min(18.4, Math.max(best * 1.1, 15.5)) ? calm + 1 : 0;
      const up = Math.min(side * 1.22, quality.ceiling, most, cap());
      if (calm < 2 || pace.scrolling) return;
      if (up < side * 1.04) {
        if (side >= most * 0.96 && calm > 3) quality.smooth = true;
        return;
      }
      calm = 0;
      tried = t;
      quality.side = up;
      remember();
      trace();
    };
    const draw = () => {
      if (!ready) return;
      euler.set(tilt + now.x + now.py * 0.35, spin + now.y + now.px * 0.6, 0.08);
      uniforms.uR.value.setFromMatrix4(m4.makeRotationFromEuler(euler));
      const j = JITTER[frame++ % JITTER.length];
      uniforms.uJit.value.set(j[0], j[1]);
      const angle = euler.x + euler.y;
      // the faster it turns, the less of the past is still true
      const shift = Math.abs(angle - lastAngle) * uniforms.uRes.value.y * 0.4;
      lastAngle = angle;
      resolve.uniforms.uMix.value = fresh ? 1 : Math.min(0.9, 0.22 + shift * 0.16);
      fresh = false;
      resolve.uniforms.uPast.value = past.texture;
      pass(material, now0);
      pass(resolve, next);
      copy.uniforms.uNow.value = next.texture;
      pass(copy, null);
      [past, next] = [next, past];
    };
    const settle = () => {
      for (let i = 0; i < (still ? 16 : 1); i++) draw();
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(t - (last || t), 60);
      last = t;
      spin += dt * 0.00014;
      const k = 1 - Math.exp(-dt / 130);
      for (const a of ["x", "y", "px", "py"] as const) now[a] += (want[a] - now[a]) * k;
      if (t > from) tune(t, dt);
      if (t - drawn < (pace.scrolling && pace.level ? 32 : quality.smooth ? 13 : 26)) return;
      drawn = t;
      draw();
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      from = performance.now() + 1500;
      slow = sum = count = 0;
      if (visible && !still && !document.hidden) raf = requestAnimationFrame(loop);
    };
    keepPace(renderer);
    Promise.all([env.ready, warm(renderer, [[material, now0], [resolve, now0], [copy, null]])]).then(() => {
      ready = true;
      settle();
    });
    const ro = new ResizeObserver(() => {
      size();
      settle();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    }, { rootMargin: "10%" });
    io.observe(el);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      want.px = (e.clientX / innerWidth) * 2 - 1;
      want.py = (e.clientY / innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return {

        cut(f: number) {
          const c = Math.max(0, Math.min(shapes.length - 1, f));
          const i = Math.min(Math.floor(c), Math.max(shapes.length - 2, 0));
          const a = shapes[i];
          const b = shapes[Math.min(i + 1, shapes.length - 1)];
          const t = c - i;
          for (let p = 0; p < planes.length; p += 4) {
            const x = a[p] + (b[p] - a[p]) * t;
            const y = a[p + 1] + (b[p + 1] - a[p + 1]) * t;
            const z = a[p + 2] + (b[p + 2] - a[p + 2]) * t;
            const l = Math.hypot(x, y, z) || 1;
            planes[p] = x / l;
            planes[p + 1] = y / l;
            planes[p + 2] = z / l;
            planes[p + 3] = a[p + 3] + (b[p + 3] - a[p + 3]) * t;
          }
          pack();
        },
        turn(y: number, x = 0) {
          want.y = y;
          want.x = x;
        },
        dispose() {
      ready = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      quad.geometry.dispose();
      for (const x of [material, resolve, copy, env, now0, past, next]) x.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // phones allow about eight contexts, and a disposed one keeps its place until it is collected
      renderer.domElement.remove();
    },
    };
}
