import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three";
import { keepPace, pace, paced } from "./pace";
import { warm } from "./warm";

/**
 * Six textbook light patterns, computed rather than drawn. `mode` runs 0 to 5
 * and may be fractional; neighbouring patterns superpose while it passes.
 */
const FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uMode;
uniform vec2 uPoint;

float newton(vec2 p, float k){ float r = length(p); return pow(0.5+0.5*cos(r*r*26.0*k - uTime*0.7), 2.0) * exp(-r*r*0.55); }
float slits(vec2 p, float k){
  float a = length(p-vec2(-1.25,-0.42)), b = length(p-vec2(-1.25,0.42));
  float w = cos(a*30.0*k - uTime*2.2) + cos(b*30.0*k - uTime*2.2);
  return pow(w*0.5, 2.0) * exp(-(a+b)*0.32) * 1.5;
}
float airy(vec2 p, float k){
  float x = length(p)*17.0*k + 1e-3;
  float j = x < 3.0 ? x*0.5 - x*x*x/16.0 + pow(x,5.0)/384.0 - pow(x,7.0)/18432.0 : sqrt(0.63662/x)*cos(x-2.35619+0.375/x);
  float i = 2.0*j/x;
  return pow(i*i, 0.34) * (0.92+0.08*sin(uTime));
}
float grating(vec2 p, float k){
  float s = 0.0;
  for(int m=-3;m<=3;m++){ float fm = float(m); float c = fm*0.46/k; float d = p.x - c - p.y*p.y*0.05*fm; s += exp(-d*d*(900.0/(1.0+fm*fm*1.6))) * (1.0 - abs(fm)*0.17); }
  return s * (0.62+0.38*cos(p.y*70.0 + uTime)) * exp(-p.y*p.y*0.9);
}
float caustic(vec2 p, float k){
  vec2 q = mod(p*2.6*k, 6.28318) - 250.0, i = q; float c = 1.0;
  for(int n=0;n<4;n++){ float t = uTime*0.35*(1.0-0.22*float(n)); i = q + vec2(cos(t-i.x)+sin(t+i.y), sin(t-i.y)+cos(t+i.x)); c += 1.0/length(vec2(q.x/(sin(i.x+t)/0.005), q.y/(cos(i.y+t)/0.005))); }
  c = 1.17 - pow(c/4.0, 1.4);
  return min(pow(abs(c), 8.0), 1.0) * 0.9 * exp(-dot(p,p)*0.18);
}
float moire(vec2 p, float k){
  vec2 o = vec2(cos(uTime*0.3), sin(uTime*0.3))*0.16;
  float a = 0.5+0.5*cos(length(p-o)*62.0*k), b = 0.5+0.5*cos(length(p+o)*62.0*k);
  return pow(a*b, 1.3)*1.2*exp(-dot(p,p)*0.4);
}
float field(int m, vec2 p, float k){
  if(m==0) return newton(p,k); if(m==1) return slits(p,k); if(m==2) return airy(p,k);
  if(m==3) return grating(p,k); if(m==4) return caustic(p,k); return moire(p,k);
}
// three wavelengths, so every fringe separates into colour the way white light does
vec3 light(int m, vec2 p){
  return vec3(0.435,0.29,1.0)*field(m,p,1.06) + vec3(0.42,0.38,0.32)*field(m,p,1.0) + vec3(0.62,0.05,0.24)*field(m,p,0.94);
}
void main(){
  vec2 p = (gl_FragCoord.xy*2.0 - uRes) / min(uRes.x,uRes.y);
  p -= uPoint*0.12;
  float f = clamp(uMode,0.0,5.0); int a = int(floor(f)); float t = smoothstep(0.25,0.75,fract(f));
  vec3 c = light(a,p*(1.0+t*0.35));
  if(t > 0.0) c = mix(c, light(min(a+1,5), p*(1.35-t*0.35)), t);
  gl_FragColor = vec4(vec3(0.039,0.012,0.125) + c, 1.0);
}`;

/** Mounts the field in el. Throws when WebGL is missing. */
export function mountInterference(el: HTMLElement, mode: number) {
    const renderer = new WebGLRenderer({ antialias: false, alpha: false, depth: false, stencil: false });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const uniforms = { uRes: { value: new Vector2(1, 1) }, uTime: { value: 4 }, uMode: { value: mode }, uPoint: { value: new Vector2() } };
    const material = new ShaderMaterial({ vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: FRAG, uniforms, depthTest: false });
    const quad = new Mesh(new PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const scene = new Scene().add(quad) as Scene;
    const camera = new OrthographicCamera();
    renderer.domElement.className = "absolute inset-0 size-full";
    el.appendChild(renderer.domElement);

    let visible = false;
    let raf = 0;
    let last = 0;
    let level = 0;
    let ready = false;
    const target = new Vector2();
    const render = () => ready && renderer.render(scene, camera);
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (last && t - last < 30) return;
      if (level !== pace.level) size();
      uniforms.uTime.value += Math.min(t - (last || t), 60) / 1000;
      last = t;
      uniforms.uPoint.value.lerp(target, 0.05);
      render();
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !still && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const size = () => {
      level = pace.level;
      renderer.setPixelRatio(paced([0.45, 0.4, 0.34, 0.28]));
      renderer.setSize(el.clientWidth, el.clientHeight, false);
      renderer.getDrawingBufferSize(uniforms.uRes.value);
      render();
    };
    keepPace(renderer);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    warm(renderer, [[material, null]]).then(() => {
      ready = true;
      render();
    });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const move = (e: PointerEvent) => target.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return {
      mode(m: number) {
        uniforms.uMode.value = m;
        if (still) render();
      },
      dispose() {
      ready = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // phones allow about eight contexts, and a disposed one keeps its place until it is collected
      renderer.domElement.remove();
    },
    };
}
