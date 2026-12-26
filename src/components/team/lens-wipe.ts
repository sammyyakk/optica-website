import { LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, type Texture } from "three";
import { photo } from "@/components/optics/photo";
import { warm } from "@/components/optics/warm";

/**
 * A drop of glass grows across the portrait with the next one inside it. Its
 * domed rim bends what it covers, splits it into colours and catches the light;
 * at either end there is nothing but an untouched photograph.
 */
const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uA, uB;
uniform vec2 uRes, uCropA, uCropB;
uniform float uT, uSide;
vec2 on(vec2 p, vec2 crop){ vec2 q = clamp((p/vec2(uRes.x/uRes.y,1.0))*crop+0.5,0.001,0.999); return vec2(q.x,1.0-q.y); }
vec3 a(vec2 p){ return texture2D(uA, on(p,uCropA)).rgb; }
vec3 b(vec2 p){ return texture2D(uB, on(p,uCropB)).rgb; }
void main(){
  vec2 p = (gl_FragCoord.xy-0.5*uRes)/uRes.y;
  if(uT<=0.0){ gl_FragColor = vec4(a(p),1.0); return; }
  if(uT>=1.0){ gl_FragColor = vec4(b(p),1.0); return; }
  vec2 c = mix(vec2(0.34*uSide,-0.80), vec2(0.0), smoothstep(0.0,0.9,uT));
  float r = mix(0.02,max(0.96,0.5*length(vec2(uRes.x/uRes.y,1.0))+0.12),uT), swing = 4.0*uT*(1.0-uT);
  vec2 q = p-c;
  float g = atan(q.y,q.x);
  float d = length(q) - r + swing*(0.030*sin(g*3.0+uT*7.0)+0.016*sin(g*5.0-uT*11.0));
  vec2 n = q/max(length(q),1e-4);
  vec2 L = normalize(vec2(-0.55*uSide,0.84));
  float up = dot(n,L), px = 1.0/uRes.y;
  // outside: the old picture, pushed away a little by the drop and shaded beneath it
  float reach = exp(-max(d,0.0)/0.055);
  vec3 o = a(p*(1.0-0.05*uT) - n*reach*0.022);
  o *= 1.0-0.42*reach;
  o += vec3(0.46,0.30,1.0)*pow(max(-up,0.0),2.0)*exp(-max(d,0.0)/0.03)*0.35;
  // inside: flat in the middle, falling away towards the rim
  float w = 0.17, z = clamp(-d/w,0.0,1.0), k = 1.0-z;
  float slope = k*k/sqrt(max(1.0-k*k,0.05));
  vec2 bend = -n*slope*0.085;
  vec2 s = p*mix(0.90,1.0,uT);
  vec3 i = vec3(b(s+bend*0.82).r, b(s+bend).g, b(s+bend*1.22).b);
  i += vec3(0.20,0.12,0.50)*k*k*0.55;
  float line = smoothstep(4.0*px,0.5*px,abs(d+2.5*px));
  i += mix(vec3(0.72,0.62,1.0),vec3(1.0),max(up,0.0))*line*(0.30+0.9*pow(max(up,0.0),2.0));
  i += (vec3(1.0)*pow(max(up,0.0),5.0)*0.55 + vec3(1.0,0.32,0.60)*pow(max(-up,0.0),3.0)*0.5)*exp(d/0.028);
  gl_FragColor = vec4(mix(o,i,smoothstep(px,-px,d)),1.0);
}`;

/** Lays the drop over the photographs in el. Throws when WebGL is missing. */
export function mountWipe(el: HTMLElement, photos: (HTMLImageElement | null)[]) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: false, depth: false, stencil: false });
  const maps: (Texture<ImageBitmap> | null)[] = photos.map(() => null);
  const smooth = (t: Texture) => {
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = 4;
  };
  const u = { uA: { value: null as Texture | null }, uB: { value: null as Texture | null }, uRes: { value: new Vector2(1, 1) }, uCropA: { value: new Vector2(1, 1) }, uCropB: { value: new Vector2(1, 1) }, uT: { value: 0 }, uSide: { value: 1 } };
  const material = new ShaderMaterial({ vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: FRAG, uniforms: u, blending: NoBlending, depthTest: false });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);
  const camera = new OrthographicCamera();
  const canvas = renderer.domElement;
  canvas.className = "absolute inset-0 size-full";
  canvas.setAttribute("aria-hidden", "true");
  el.appendChild(canvas);

  let warmed = false;
  const ready = (i: number) => warmed && !!maps[i];
  const crop = (i: number, to: Vector2) => {
    const own = maps[i]!.image.width / maps[i]!.image.height;
    const box = u.uRes.value.x / u.uRes.value.y;
    to.set(Math.min(box / own, 1), Math.min(own / box, 1));
  };
  let at = 0;
  let from = 0;
  let to = 0;
  let t = 0;
  let gone = false;
  const draw = () => {
    const i = from;
    const j = to;
    // until both photographs are here, the plain ones underneath do the work
    const on = ready(i) && ready(j);
    canvas.style.visibility = on ? "visible" : "hidden";
    if (!on) return;
    u.uA.value = maps[i];
    u.uB.value = maps[j];
    crop(i, u.uCropA.value);
    crop(j, u.uCropB.value);
    u.uT.value = t;
    u.uSide.value = i % 2 ? -1 : 1;
    renderer.render(scene, camera);
  };
  const off = photos.map((img, i) => {
    if (!img) return () => {};
    // an image picked from a srcset reports a size scaled by density, which the upload trips over: use a plain copy
    const load = () => {
      photo(img.currentSrc || img.src, renderer, smooth, () => gone).then((t) => {
        if (!t) return;
        maps[i]?.dispose();
        maps[i] = t;
        draw();
      }, () => {});
    };
    if (img.complete && img.naturalWidth) load();
    img.addEventListener("load", load);
    return () => img.removeEventListener("load", load);
  });
  warm(renderer, [[material, null]]).then(() => {
    if (gone) return;
    warmed = true;
    draw();
  });
  const ro = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight, false);
    renderer.getDrawingBufferSize(u.uRes.value);
    draw();
  });
  ro.observe(el);
  return {
    show(f: number) {
      if (f === at) return;
      at = f;
      from = Math.min(Math.floor(f), photos.length - 1);
      to = Math.min(from + 1, photos.length - 1);
      t = Math.min(1, Math.max(0, (f - from - 0.06) / 0.88));
      draw();
    },
    /** Any photograph into any other. */
    between(i: number, j: number, k: number) {
      from = i;
      to = j;
      t = k;
      draw();
    },
    dispose() {
      gone = true;
      ro.disconnect();
      off.forEach((f) => f());
      maps.forEach((t) => {
        t?.dispose();
        t?.image.close();
      });
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // phones allow about eight contexts, and a disposed one keeps its place until it is collected
      canvas.remove();
    },
  };
}
