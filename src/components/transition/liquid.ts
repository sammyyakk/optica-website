import { CanvasTexture, LinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, type WebGLRenderTarget } from "three";
import { gsap } from "@/lib/motion/gsap";
import { isViolet, STACKED } from "@/components/brand/mark";
import { bakeStudio } from "@/components/optics/studio";

/**
 * The page transition: a sheet of liquid glass floods the page from the click,
 * carries the name of the next page inside it, then drains to show it. The front
 * is a height field, so its lip is thick, bends the light and throws droplets.
 */
const FRAG = /* glsl */ `
precision highp float;
uniform samplerCube uEnv; uniform sampler2D uWord;
uniform vec2 uRes, uFrom; uniform float uTime, uIn, uOut, uWordIn; uniform int uMode;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float flow(vec2 p){ p+=vec2(noise(p*1.3+uTime*0.35),noise(p*1.3-uTime*0.3+7.0))*0.9; return noise(p*1.5+uTime*0.2)*0.62+noise(p*3.4-uTime*0.3)*0.38; }
// how far point q is from where the wave starts, 0 near to 1 far
float order(vec2 q, vec2 ext, vec2 o){
  float far = length(ext)+length(o);
  if(uMode==1){ float c=floor((q.x/ext.x*0.5+0.5)*7.0); return (ext.y+(mod(c,2.0)<1.0?q.y:-q.y))/(2.0*ext.y)*0.72+hash(vec2(c,3.0))*0.28; }
  if(uMode==2){ float k=7.0; vec2 g=floor(q*k*0.5),f=fract(q*k*0.5); float m=9.0; vec2 at=g; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 n=vec2(float(x),float(y)); vec2 c=n+0.5+0.38*(vec2(hash(g+n),hash(g+n+31.0))-0.5)*2.0; float d=length(c-f); if(d<m){m=d;at=g+c;} } return length(at/(k*0.5)-o)/far*0.8+m*0.22; }
  if(uMode==3) return (q.y+ext.y)/(2.0*ext.y)*0.86+0.14*(0.5+0.5*sin(q.x*3.0));
  if(uMode==4){ vec2 d=q-o; float a=atan(d.y,d.x)/6.28318+0.5; return fract(a+length(d)*0.22)*0.55+length(d)/far*0.45; }
  if(uMode==5) return ((q.x+ext.x)/(2.0*ext.x)+(q.y+ext.y)/(2.0*ext.y))*0.5;
  return length(q-o)/far;
}
float height(vec2 q, vec2 ext){
  float n = flow(q)-0.5;
  float a = uIn*1.5-0.2-order(q,ext,uFrom)+n*0.22;
  float b = uOut*1.5-0.2-order(q,ext,vec2(0.0))+n*0.26;
  float h = min(a, uOut>0.0 ? -b : 9.0);
  return h;
}
float surf(vec2 q, vec2 ext){ float h=height(q,ext); float lip=smoothstep(0.0,0.10,h); return sqrt(lip)*0.15+exp(-pow((h-0.085)/0.05,2.0))*0.06+flow(q*1.25)*0.17; }
void main(){
  float s=min(uRes.x,uRes.y); vec2 q=(gl_FragCoord.xy*2.0-uRes)/s, ext=uRes/s;
  float h=height(q,ext), w=fwidth(h)*1.2, a=smoothstep(-w,w,h);
  float shadow=smoothstep(-0.10,0.0,h)*0.5;
  if(a<=0.0){ gl_FragColor=vec4(0.0,0.0,0.0,shadow); return; }
  float e=0.005, z=surf(q,ext); vec2 g=vec2(surf(q+vec2(e,0.0),ext)-z,surf(q+vec2(0.0,e),ext)-z)/e;
  vec3 n=normalize(vec3(-g*1.55,1.0)), v=normalize(vec3(q*0.32,-1.7));
  float f=0.05+0.95*pow(1.0-max(-dot(v,n),0.0),4.0);
  vec3 r=textureCube(uEnv,reflect(v,n)).rgb;
  vec3 t=vec3(textureCube(uEnv,refract(v,n,0.72)).r,textureCube(uEnv,refract(v,n,0.68)).g,textureCube(uEnv,refract(v,n,0.63)).b);
  vec3 c=vec3(0.010,0.003,0.036)+t*vec3(0.30,0.18,0.52)*0.17+r*clamp(f+0.05,0.0,1.0)*1.35;
  float film=0.5+0.5*cos(z*46.0+q.x*2.0); c+=mix(vec3(0.30,0.18,0.95),vec3(0.95,0.16,0.48),film)*pow(clamp(length(g)*0.42,0.0,1.0),2.0)*0.42;
  c+=vec3(1.0,0.96,1.0)*pow(max(dot(n,normalize(vec3(-0.35,0.6,0.8))),0.0),70.0)*0.9;
  c+=vec3(0.80,0.70,1.0)*exp(-h*38.0)*0.7;
  // the name lies under the surface, bent and split by it, and settles as the glass calms
  vec2 bend=g*mix(0.42,0.028,uWordIn); vec2 u=q/vec2(min(ext.x*0.92,1.7))*vec2(0.5,2.0)+0.5;
  vec3 m=vec3(texture2D(uWord,u+bend*0.94).a,texture2D(uWord,u+bend).a,texture2D(uWord,u+bend*1.06).a)*uWordIn;
  c=mix(c,vec3(3.2,3.0,3.4)+r*0.3,m);
  c=(c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14); c=pow(clamp(c,0.0,1.0),vec3(0.86));
  gl_FragColor=vec4(c*a,max(a,shadow));
}`;

const MODES: [(p: string) => boolean, number, string][] = [
  [(p) => p === "/", 0, "BVP Optica"],
  [(p) => p.startsWith("/events"), 1, "Events"],
  [(p) => p.startsWith("/team"), 2, "Team"],
  [(p) => p.startsWith("/blog"), 3, "Blog"],
  [(p) => p.startsWith("/about"), 4, "About"],
  [(p) => p.startsWith("/optiarchitects"), 5, "OptiArchitects"],
  [(p) => p.startsWith("/sponsor"), 4, "Sponsor"],
];

function build() {
  const renderer = new WebGLRenderer({ alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  const env: WebGLRenderTarget = bakeStudio(renderer);
  const sheet = document.createElement("canvas");
  sheet.width = 2048;
  sheet.height = 512;
  const word = new CanvasTexture(sheet);
  word.generateMipmaps = false;
  word.minFilter = LinearFilter;
  const u = {
    uEnv: { value: env.texture }, uWord: { value: word }, uRes: { value: new Vector2(1, 1) }, uFrom: { value: new Vector2() },
    uTime: { value: 0 }, uIn: { value: 0 }, uOut: { value: 0 }, uWordIn: { value: 0 }, uMode: { value: 0 },
  };
  const material = new ShaderMaterial({ uniforms: u, fragmentShader: FRAG, vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", depthTest: false, blending: NoBlending });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);
  const camera = new OrthographicCamera();
  renderer.domElement.className = "absolute inset-0 size-full";
  const draw = (_: number, dt: number) => {
    u.uTime.value += Math.min(dt, 50) / 1000;
    renderer.render(scene, camera);
  };
  renderer.compile(scene, camera);
  return { renderer, u, sheet, word, draw };
}

let stage: ReturnType<typeof build> | null = null;

/** Compiles ahead of the first click so the wave never starts late. */
export function warm() {
  try {
    stage ??= build();
  } catch {
    stage = null;
  }
  return stage;
}

/** Writes the destination's name on the sheet. */
export function name(path: string) {
  if (!stage) return;
  const { u, sheet, word } = stage;
  const [, mode, label] = MODES.find(([t]) => t(path)) ?? [null, 0, path === "/links" ? "Links" : ""];
  const x = sheet.getContext("2d")!;
  x.clearRect(0, 0, 2048, 512);
  x.font = `600 300px ${getComputedStyle(document.querySelector("h1,h2") ?? document.body).fontFamily}`;
  x.letterSpacing = "-12px";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#fff";
  if (path === "/") {
    // the sheet is four to one; the mark sits in it at full height
    const k = 500 / STACKED.h;
    x.setTransform(k, 0, 0, k, 1024 - (STACKED.w * k) / 2, 6);
    STACKED.parts.forEach((l) => {
      x.globalAlpha = isViolet(l.id) ? 0.55 : 1;
      x.fill(new Path2D(l.d));
    });
    x.resetTransform();
    x.globalAlpha = 1;
  } else x.fillText(label, 1024, 262, 1960);
  word.needsUpdate = true;
  u.uMode.value = mode;
}

/** Floods the host. Returns null when WebGL is unavailable, and the caller just navigates. */
export function flood(host: HTMLElement, path: string, at: { x: number; y: number }) {
  const s = warm();
  if (!s) return null;
  const { u, renderer } = s;
  name(path);
  const short = Math.min(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1) * (innerWidth > 1600 ? 0.75 : 1));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.getDrawingBufferSize(u.uRes.value);
  u.uFrom.value.set((at.x * 2 - innerWidth) / short, (innerHeight - at.y * 2) / short);
  u.uIn.value = u.uOut.value = u.uWordIn.value = 0;
  host.replaceChildren(renderer.domElement);
  gsap.ticker.add(s.draw);
  return {
    cover: gsap.timeline().to(u.uIn, { value: 1, duration: 1.15, ease: "power2.inOut" }).to(u.uWordIn, { value: 1, duration: 0.8, ease: "power3.out" }, 0.55),
    reveal: () =>
      gsap
        .timeline({
          onComplete: () => {
            gsap.ticker.remove(s.draw);
            host.replaceChildren();
          },
        })
        .to(u.uWordIn, { value: 0, duration: 0.55, ease: "power2.in" })
        .to(u.uOut, { value: 1, duration: 1.3, ease: "power2.inOut" }, 0.15),
  };
}
