import { HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, RGBFormat, Scene, ShaderMaterial, UnsignedInt101111Type, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, type DataTexture } from "three";
import { warm } from "@/components/optics/warm";
import { gsap } from "@/lib/motion/gsap";
import { sheet, SHEET, type Shape } from "./shapes";
import { LAMPS, SHOW, type Shot } from "./show";

/** Half the width and height of the floor the light is worked out for. */
const FLOOR = { w: 960, h: 600 };
const MELT = 7; // seconds one act takes to become the next

const COMMON = /* glsl */ `
precision highp float;
#define LAMPS ${LAMPS}
uniform sampler2D uA, uB;
uniform float uMix;
uniform vec2 uTurn; // how far each shape has turned
uniform vec4 uLamp[LAMPS]; // xyz, brightness
uniform vec3 uHue[LAMPS];
const vec2 SHEET = vec2(${SHEET.w.toFixed(1)},${SHEET.h.toFixed(1)});
const vec2 FLOOR = vec2(${FLOOR.w.toFixed(1)},${FLOOR.h.toFixed(1)});
float one(sampler2D s, vec2 p, float a){
  float c = cos(a), n = sin(a);
  vec2 q = vec2(c*p.x+n*p.y, n*p.x-c*p.y)/SHEET+0.5, e = clamp(q,0.002,0.998);
  return texture2D(s,e).r + length((q-e)*SHEET);
}
// halfway between two shapes the glass swells and runs together
float sdf(vec2 p){
  if(uMix<=0.0) return one(uA,p,uTurn.x);
  if(uMix>=1.0) return one(uB,p,uTurn.y);
  return mix(one(uA,p,uTurn.x),one(uB,p,uTurn.y),uMix) - 34.0*uMix*(1.0-uMix);
}
vec3 stain(vec2 p){
  float x = clamp(p.x/660.0+0.5+p.y/1500.0,0.0,1.0);
  return x<0.5 ? mix(vec3(0.24,0.24,1.0),vec3(0.62,0.32,1.0),x*2.0) : mix(vec3(0.62,0.32,1.0),vec3(1.0,0.15,0.48),x*2.0-1.0);
}`;

/** Light reaching every point of the floor: walk to each lamp and let the glass in the way colour what gets through. */
const LIGHT = COMMON + /* glsl */ `
uniform vec2 uRes;
uniform vec3 uBeam[LAMPS]; // direction, how much of the light is in it
uniform float uWave, uPhase, uRing, uRingOn;
void main(){
  vec2 p = (gl_FragCoord.xy/uRes*2.0-1.0)*FLOOR;
  float grain = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
  vec3 sum = vec3(0.0), mean = vec3(0.0); vec2 swing = vec2(0.0); float total = 0.0;
  for(int l=0;l<LAMPS;l++){
    float power = uLamp[l].w;
    if(power<0.004) continue;
    vec2 v = uLamp[l].xy-p; float D = length(v); v /= max(D,1e-3);
    float cone = mix(1.0, smoothstep(0.955,0.997,dot(-v,uBeam[l].xy))*2.6 + 0.05, uBeam[l].z);
    float fall = 1.0/(1.0+pow(D/mix(215.0,360.0,uBeam[l].z),2.0))*smoothstep(960.0,260.0,D);
    float ring = l==0 ? uRingOn*exp(-pow((D-uRing)/(16.0+uRing*0.05),2.0)) : 0.0;
    if((fall*cone+ring)*power<0.012) continue;
    float t = grain*3.0, soft = 1.0, thick = 0.0; vec3 tint = vec3(0.0);
    for(int i=0;i<26;i++){
      if(t>=D) break;
      vec2 q = p+v*t; float d = sdf(q);
      float s = max(abs(d)*0.92,2.6+t*0.016);
      float inside = smoothstep(1.2,-1.2,d)*min(s,D-t);
      if(inside>0.0){ tint += stain(q)*inside; thick += inside; }
      soft = min(soft,0.3+7.0*max(d,0.0)/(0.08*t+3.0));
      t += s;
    }
    vec3 through = vec3(1.0);
    vec3 hue = uHue[l];
    if(thick>0.01){
      // what comes out has the colour of the glass, brightest where the glass is thin and gathers the light
      vec3 g = tint/thick; float k = 1.0-exp(-thick/5.0);
      hue = mix(hue,g*(0.55+0.45*dot(hue,vec3(0.34)))*1.5,k*(0.86-0.62*uBeam[l].z));
      through = vec3((0.30+0.70*exp(-thick/120.0))*(1.0+1.1*k*exp(-thick/26.0)));
    }
    // light grazing an edge splits: each colour is held back a little more than the last
    through *= mix(vec3(0.60,0.50,0.80),vec3(1.0),clamp(vec3(soft*0.9,soft*0.96,soft*1.25),0.0,1.0));
    vec3 L = hue*through*fall*power*cone;
    L += hue*through*ring*(0.25+fall)*power;
    L += mix(uHue[l],vec3(1.0),0.6)*exp(-D/9.0)*0.7*power;
    sum += L;
    float a = sqrt(max(L.r+L.g+L.b,0.0)), ph = D*0.21-uPhase*(l==0?1.0:0.86);
    swing += a*vec2(cos(ph),sin(ph)); total += a*a;
  }
  float fringe = dot(swing,swing)/max(total,1e-4);
  sum *= mix(1.0,pow(fringe*0.72,1.5)*1.25,uWave);
  vec2 e = abs(p)/FLOOR;
  gl_FragColor = vec4(min(sum,vec3(12.0))*smoothstep(1.0,0.72,max(e.x,e.y)),1.0);
}`;

/** The camera walks each line of sight down through the glass to the floor. */
const ROOM = COMMON + /* glsl */ `
uniform sampler2D uLight;
uniform vec2 uRes;
uniform vec3 uEye, uRight, uUp, uFwd;
uniform float uTall, uTime, uLens;
vec3 at(vec2 p){ return texture2D(uLight,p/FLOOR*0.5+0.5).rgb; }
// the room is black: faint light is swallowed, only pools and shafts stay
vec3 pool(vec2 p){ vec3 L = at(p); return L*smoothstep(0.16,1.5,max(L.r,max(L.g,L.b))); }
vec2 grad(vec2 p){
  vec2 g = vec2(sdf(p+vec2(1.4,0.0))-sdf(p-vec2(1.4,0.0)),sdf(p+vec2(0.0,1.4))-sdf(p-vec2(0.0,1.4)));
  return g/max(length(g),1e-3);
}
// the studio: a black room with a few hard-edged strip lights that drift overhead, seen only in what reflects them
float strip(float x, float w){ return smoothstep(w,w*0.72,abs(x)); }
vec3 sky(vec3 r){
  vec2 q = r.xy/(max(r.z,0.0)+0.16);
  float u = q.x*0.94+q.y*0.34, v = q.y*0.94-q.x*0.34;
  float key = strip(u-0.85*sin(uTime*0.13),0.085)*strip(v-0.4,1.5)*(0.55+0.45*sin(v*2.0+1.0));
  key += 0.45*strip(u-0.85*sin(uTime*0.13)-0.17,0.022)*strip(v-0.4,1.5);
  float pink = strip(u+1.9+0.5*cos(uTime*0.10),0.34)*strip(v,2.6);
  float blue = strip(u-2.1+0.5*sin(uTime*0.08),0.40)*strip(v,2.6);
  float back = strip(v-2.9,0.42)*strip(u,3.4);
  return vec3(0.92,0.88,1.0)*key*1.25+vec3(1.0,0.36,0.62)*pink*0.9+vec3(0.36,0.42,1.0)*blue*0.9+vec3(0.72,0.62,1.0)*back*0.7;
}
// walk the slab of glass from a to b; w is the distance where glass is met, or -1
float walk(vec3 ro, vec3 rd, float a, float b, int n){
  float t = a, flat_ = max(length(rd.xy),0.04);
  for(int i=0;i<64;i++){
    if(i>=n||t>b) return -1.0;
    float d = sdf(ro.xy+rd.xy*t);
    if(d<0.05) return t;
    t += max(d*0.94,0.07)/flat_;
  }
  return -1.0;
}
float gBend; // 1 on the chamfer: its curve squeezes the whole studio into a pixel or two, so there the lights are seen blurred
vec3 studio(vec3 o, float blur){ return blur<1.0 ? mix(sky(o),vec3(0.13,0.11,0.19),blur) : vec3(0.13,0.11,0.19); }
// lamps glinting off a polished face, and off the cut edges
vec3 glints(vec3 p, vec3 n, vec3 o, float rim){
  vec3 c = vec3(0.0);
  for(int l=0;l<LAMPS;l++){
    if(uLamp[l].w<0.004) continue;
    vec3 v = uLamp[l].xyz+vec3(0.0,0.0,26.0)-p; float D = length(v); v /= D;
    float near = uLamp[l].w/(1.0+D*D/30000.0), k = max(dot(o,v),0.0);
    c += mix(uHue[l],vec3(1.0),0.5)*near*(pow(k,mix(260.0,24.0,gBend))*mix(7.0,0.9,gBend)+pow(k,28.0)*0.35+rim*(0.05+1.1*pow(max(dot(n,v),0.0),3.0)));
  }
  return c;
}
vec3 facet(vec3 p, float far, out float rim){ // a narrow polished chamfer between wall and top, never thinner than the pixels showing it
  float w = max(3.0,far*uLens/uRes.y*13.0), top = smoothstep(w,0.0,uTall-p.z), side = smoothstep(w,0.0,-sdf(p.xy));
  rim = top*side;
  gBend = clamp(min(top,side)*14.0,0.0,1.0);
  if(side<=0.0) return vec3(0.0,0.0,1.0); // the flat of the top
  return normalize(vec3(grad(p.xy)*(side+0.001),top+0.001));
}
void main(){
  vec2 s = (gl_FragCoord.xy*2.0-uRes)/uRes.y*uLens;
  vec3 rd = normalize(uFwd+s.x*uRight+s.y*uUp), ro = uEye;
  float grain = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
  rd.z = min(rd.z,-0.002);
  float t0 = max((uTall-ro.z)/rd.z,0.0), t1 = -ro.z/rd.z;
  float hit = walk(ro,rd,t0,t1,64);
  float end = hit<0.0 ? t1 : hit, rim;
  vec3 c;
  if(hit<0.0){
    vec3 p = ro+rd*t1;
    c = pool(p.xy)*0.30;
    vec3 r = vec3(rd.xy,-rd.z);
    float reach = uTall/r.z*length(r.xy);
    if(sdf(p.xy)<reach){
      float m = walk(p,r,0.3,uTall/r.z,22);
      if(m>0.0){
        vec3 q = p+r*m, n = facet(q,t1+m,rim), hue = stain(q.xy), o = reflect(r,n);
        float f = 0.06+0.94*pow(1.0-max(dot(-r,n),0.0),5.0);
        vec3 h = hue*hue*0.03+at(q.xy+n.xy*3.0)*(hue*0.42+0.04)+min(studio(vec3(o.xy,abs(o.z)),gBend)*(min(f,0.4)+0.05)*2.6,vec3(0.6))+glints(q,n,o,rim)*0.8*smoothstep(0.02,0.30,dot(-r,n));
        c += h*(0.46+0.54*pow(1.0-r.z,3.0))*exp(-q.z/60.0);
      }
    }
  } else {
    vec3 p = ro+rd*hit, n = facet(p,hit,rim), hue = stain(p.xy), o = reflect(rd,n); float bend = gBend;
    float facing = smoothstep(0.02,0.30,dot(-rd,n)); // a face seen edge-on is thinner than a pixel and would only flicker
    float f = 0.055+0.945*pow(1.0-max(dot(-rd,n),0.0),5.0);
    // into the glass, on to the far wall or the floor, and back in once if the wall throws it back
    vec3 r = refract(rd,n,0.66), q = p-n*1.2; float run = 0.0; vec3 seen = vec3(0.0);
    for(int k=0;k<2;k++){
      float flat_ = max(length(r.xy),0.03), t = 1.2, lid = r.z<0.0 ? -q.z/r.z : (uTall-q.z)/max(r.z,1e-3);
      bool wall = false;
      for(int i=0;i<12;i++){
        float d = -sdf(q.xy+r.xy*t);
        if(d<0.15){ wall = true; break; }
        t += max(d,0.3)/flat_;
        if(t>lid){ t = lid; break; }
      }
      q += r*t; run += t;
      if(!wall){
        if(r.z<0.0) seen = pool(q.xy)*1.1; else seen = sky(refract(r,vec3(0.0,0.0,-1.0),1.5))*0.6;
        break;
      }
      vec3 w = vec3(-grad(q.xy),0.0), x = refract(r,w,1.5);
      if(dot(x,x)<0.5){ r = reflect(r,w); q += w*0.5; seen = pool(q.xy)*0.6; continue; }
      if(x.z<0.0){
        // each colour leaves at its own angle
        vec2 go = x.xy/max(-x.z,0.14)*q.z; go *= min(1.0,190.0/max(length(go),1.0));
        seen = vec3(pool(q.xy+go*0.80).r,pool(q.xy+go).g,pool(q.xy+go*1.24).b);
      } else seen = sky(x)*0.7;
      break;
    }
    vec3 dense = (1.0-hue)*0.064+0.017;
    vec3 body = seen*exp(-dense*max(run,34.0))*mix(1.25,0.7,rim); // even a sliver at the edge is tinted
    // light held inside, strongest where a lamp stands against the glass
    vec3 lit = at(p.xy-n.xy*5.0);
    body += lit*hue*hue*(0.09+0.34*exp(-p.z/13.0))+hue*hue*0.010;
    c = body*(1.0-f);
    // what the polished face gives back: the studio above, its neighbours and the floor below
    vec3 back;
    if(o.z>0.0) back = studio(o,bend)*4.2;
    else back = pool(p.xy+o.xy/max(-o.z,0.12)*p.z)*0.8+studio(vec3(o.xy,-o.z),bend)*1.9; // the floor, and the lights mirrored in it
    if(o.z<0.55&&n.z<0.5){
      float m = walk(p+n*2.0,o,3.0,130.0,10);
      if(m>0.0){ vec3 h = p+o*m; if(h.z>0.0&&h.z<uTall) back = at(h.xy)*stain(h.xy)*0.9+stain(h.xy)*0.02; }
    }
    c += min(back*(min(f,0.5)+0.07),vec3(0.62))*mix(0.25,1.0,facing)+glints(p,n,o,rim)*facing+mix(hue,vec3(1.0),0.6)*vec3(0.11,0.10,0.14)*rim*facing;
  }
  // a breath of haze, only around the light
  vec3 air = ro+rd*mix(t0,end,0.35+0.4*grain), h = at(air.xy);
  c += h*h/(h+0.8)*0.02;
  // the lamps themselves
  for(int l=0;l<LAMPS;l++){
    if(uLamp[l].w<0.004) continue;
    vec3 v = uLamp[l].xyz-ro; float a = dot(v,rd);
    vec3 off = v-rd*a; float b = length(off);
    float front = smoothstep(-14.0,14.0,end-a);
    vec3 veil = mix(hit<0.0?vec3(0.5):stain(ro.xy+rd.xy*hit)*0.55,vec3(1.0),front);
    float deep = dot(v,uFwd), size = a/900.0;
    float x = dot(v,uRight)-dot(rd,uRight)/dot(rd,uFwd)*deep, y = dot(v,uUp)-dot(rd,uUp)/dot(rd,uFwd)*deep;
    float g = exp(-b*b/(20.0*(0.4+size)))*5.0 + 0.5/(1.0+b*b/(130.0*(0.3+size)));
    g += 0.34*exp(-abs(y)/(1.6*(0.3+size)))/(1.0+abs(x)/(34.0*(0.3+size)));
    c += mix(uHue[l],vec3(1.0),clamp(0.25+exp(-b*b/90.0),0.0,1.0))*veil*g*min(uLamp[l].w,1.3)*0.8;
  }
  // settled into 0..1 here, so the picture fits a compact format that is quick to read back
  gl_FragColor = vec4(1.0-exp(-c*1.35)+(grain-0.5)/500.0,1.0);
}`;

/** Glow, gathered from the smaller copies of the picture on a small sheet of its own. */
const GLOW = /* glsl */ `
precision highp float;
uniform sampler2D uPic;
uniform vec2 uRes, uSmall;
vec3 wide(vec2 u, float lod){
  vec2 e = exp2(lod)/uRes*0.75;
  return (textureLod(uPic,u+e*vec2(1.0,0.35),lod).rgb+textureLod(uPic,u+e*vec2(-0.35,1.0),lod).rgb+textureLod(uPic,u-e*vec2(1.0,0.35),lod).rgb+textureLod(uPic,u+e*vec2(0.35,-1.0),lod).rgb)*0.25;
}
void main(){
  vec2 u = gl_FragCoord.xy/uSmall;
  vec3 c = wide(u,3.0)*0.34+wide(u,4.5)*0.33+wide(u,6.0)*0.33;
  gl_FragColor = vec4(-log(1.0-min(c,vec3(0.985)))/1.35,1.0);
}`;

/** Edges smoothed along their own direction, the rest sharpened, colours settled. */
const LOOK = /* glsl */ `
precision highp float;
uniform sampler2D uPic, uGlow;
uniform vec2 uRes, uOut;
uniform float uFade;
vec3 px(vec2 u){ return textureLod(uPic,u,0.0).rgb; }
float luma(vec3 c){ return dot(c,vec3(0.35,0.5,0.15)); }
void main(){
  vec2 u = gl_FragCoord.xy/uOut, e = 1.0/uRes;
  vec3 m = px(u), A = px(u+e*vec2(-1,-1)), B = px(u+e*vec2(1,-1)), C = px(u+e*vec2(-1,1)), D = px(u+e*vec2(1,1));
  float a = luma(A), b = luma(B), c = luma(C), d = luma(D), o = luma(m);
  float lo = min(o,min(min(a,b),min(c,d))), hi = max(o,max(max(a,b),max(c,d)));
  vec3 crisp = m+(m-(A+B+C+D)*0.25)*0.4;
  crisp = clamp(crisp,min(m,min(min(A,B),min(C,D))),max(m,max(max(A,B),max(C,D))));
  float jag = smoothstep(0.03,0.11,hi-lo);
  if(jag>0.0){
    vec2 k = vec2(-((a+b)-(c+d)),(a+c)-(b+d));
    k = clamp(k/(min(abs(k.x),abs(k.y))+max((a+b+c+d)*0.03,0.008)),-4.0,4.0)*e;
    vec3 x = 0.5*(px(u+k*-0.1667)+px(u+k*0.1667)), y = x*0.5+0.25*(px(u-k*0.5)+px(u+k*0.5));
    float l = luma(y);
    crisp = mix(crisp,(l<lo||l>hi) ? x : y,jag);
  }
  m = 1.0-(1.0-crisp)*exp(-max(texture2D(uGlow,u).rgb-0.02,0.0)*0.17);
  vec2 q = u-0.5;
  m *= 1.0-dot(q,q)*0.6;
  m = m*uFade+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/200.0;
  gl_FragColor = vec4(m,1.0);
}`;

/** How wide the picture may be drawn, and the light under it. A slow show needs sharpness more than it needs 60 frames. */
const DETAIL = [
  { pic: 2560, light: 1280 },
  { pic: 1920, light: 1120 },
  { pic: 1600, light: 960 },
  { pic: 1280, light: 800 },
  { pic: 1024, light: 640 },
];
const SLOW = 36; // ms a frame may take before detail has to give

const HUES = [new Vector3(0.6, 0.44, 1), new Vector3(1, 0.34, 0.6), new Vector3(0.32, 0.46, 1), new Vector3(0.92, 0.88, 1)];
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export function mountStage(el: HTMLElement) {
  const renderer = new WebGLRenderer({ antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  const small = { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter } as const;
  const light = new WebGLRenderTarget(1, 1, small);
  const pic = new WebGLRenderTarget(1, 1, { ...small, format: RGBFormat, type: UnsignedInt101111Type, minFilter: LinearMipmapLinearFilter, generateMipmaps: true });
  const glow = new WebGLRenderTarget(1, 1, small);
  const four = <T,>(make: () => T) => Array.from({ length: LAMPS }, make);
  const u = {
    uA: { value: null as DataTexture | null }, uB: { value: null as DataTexture | null }, uMix: { value: 0 }, uTurn: { value: new Vector2() },
    uLamp: { value: four(() => new Vector4()) }, uHue: { value: four(() => new Vector3()) },
  };
  const uLight = { uRes: { value: new Vector2() }, uBeam: { value: four(() => new Vector3()) }, uWave: { value: 0 }, uPhase: { value: 0 }, uRing: { value: 0 }, uRingOn: { value: 0 } };
  const uRoom = {
    uLight: { value: light.texture }, uRes: { value: new Vector2() }, uEye: { value: new Vector3() }, uRight: { value: new Vector3() }, uUp: { value: new Vector3() }, uFwd: { value: new Vector3() },
    uTall: { value: 46 }, uTime: { value: 0 }, uLens: { value: 0.31 },
  };
  const uGlow = { uPic: { value: pic.texture }, uRes: uRoom.uRes, uSmall: { value: new Vector2() } };
  const uLook = { uPic: { value: pic.texture }, uGlow: { value: glow.texture }, uRes: uRoom.uRes, uOut: { value: new Vector2() }, uFade: { value: 0 } };
  const vertexShader = "void main(){gl_Position=vec4(position.xy,0.,1.);}";
  const make = (fragmentShader: string, uniforms: ShaderMaterial["uniforms"]) => new ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, blending: NoBlending });
  const trace = make(LIGHT, { ...u, ...uLight });
  const show = make(ROOM, { ...u, ...uRoom });
  const bloom = make(GLOW, uGlow);
  const look = make(LOOK, uLook);
  const quad = new Mesh<PlaneGeometry, ShaderMaterial>(new PlaneGeometry(2, 2), trace);
  quad.frustumCulled = false;
  const scene = new Scene().add(quad) as Scene;
  const camera = new OrthographicCamera();
  const canvas = renderer.domElement;
  canvas.className = "absolute inset-0 size-full";
  el.appendChild(canvas);

  const sheets = new Map<Shape, DataTexture>();
  const total = SHOW.reduce((s, a) => s + a.secs, 0);
  // #t=90 opens the show at that second
  let clock = Number(new URLSearchParams(location.hash.slice(1)).get("t")) || 0;
  let ran = 0;
  // built-in graphics start two steps down and climb if there is room
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  let level = /nvidia|geforce|rtx|radeon rx|apple|arc/i.test(chip) ? 1 : 3;
  let ready = false;
  let dead = false;
  let wide = 1;
  let fresh = true; // the light has to be worked out again
  // detail follows what this machine can carry
  let sum = 0;
  let count = 0;
  let rest = 2;
  let slow = 0;
  const failed = new Map<number, number>();
  const judge = (dt: number) => {
    rest -= dt / 1000;
    if (rest > 0) return;
    sum += dt;
    if (++count < 45) return;
    const mean = sum / count;
    sum = count = 0;
    // one slow moment is no reason to go soft; the last step down is for machines that really cannot
    slow = mean > (level === DETAIL.length - 2 ? SLOW * 1.4 : SLOW) ? slow + 1 : 0;
    if (slow > 1 && level < DETAIL.length - 1) {
      slow = 0;
      failed.set(level, ran);
      level++;
    } else if (level > 0 && mean * (DETAIL[level - 1].pic / DETAIL[level].pic) ** 2 < SLOW * 0.8 && ran - (failed.get(level - 1) ?? -1e9) > 45 && el.clientWidth * devicePixelRatio * 1.5 > DETAIL[level].pic) level--;
    else return;
    rest = 1.5;
    size();
  };

  const size = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const full = w * devicePixelRatio;
    // with room to spare it is drawn larger than the screen, which is what makes edges truly smooth
    const px = Math.min(full * 1.5, DETAIL[level].pic);
    canvas.dataset.width = String(Math.round(px));
    const out = Math.min(full, 2560);
    renderer.setSize(Math.round(out), Math.round((out * h) / w), false);
    renderer.getDrawingBufferSize(uLook.uOut.value);
    pic.setSize(Math.round(px), Math.round((px * h) / w));
    uRoom.uRes.value.set(pic.width, pic.height);
    glow.setSize(Math.round(px / 5), Math.round((px * h) / w / 5));
    uGlow.uSmall.value.set(glow.width, glow.height);
    const l = DETAIL[level].light;
    light.setSize(l, Math.round((l * FLOOR.h) / FLOOR.w));
    uLight.uRes.value.set(light.width, light.height);
    fresh = true;
    wide = Math.max(1, 1.7 / (w / h)); // on a tall screen, stand further back
  };

  // a hand on the mouse takes the first lamp
  const hand = new Vector2();
  const spot = new Vector2();
  let held = -1e9;
  let grip = 0;
  const onMove = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    hand.set(((e.clientX - b.left) * 2 - b.width) / b.height, (b.height - (e.clientY - b.top) * 2) / b.height);
    held = performance.now();
  };

  const ray = new Vector3();
  const aim = (s: Shot) => {
    const { uEye, uRight, uUp, uFwd } = uRoom;
    const far = s.far * wide;
    uFwd.value.set(Math.sin(s.yaw) * Math.cos(s.rise), Math.cos(s.yaw) * Math.cos(s.rise), -Math.sin(s.rise));
    uEye.value.set(s.x, s.y, s.tall * 0.4).addScaledVector(uFwd.value, -far);
    uRight.value.set(Math.cos(s.yaw), -Math.sin(s.yaw), 0);
    uUp.value.crossVectors(uRight.value, uFwd.value);
    const c = Math.cos(s.roll);
    const n = Math.sin(s.roll);
    ray.copy(uRight.value);
    uRight.value.multiplyScalar(c).addScaledVector(uUp.value, n);
    uUp.value.multiplyScalar(c).addScaledVector(ray, -n);
  };

  const pose = (dt: number) => {
    let t = clock % total;
    let i = 0;
    while (t >= SHOW[i].secs) t -= SHOW[i++].secs;
    const act = SHOW[i];
    const j = (i + 1) % SHOW.length;
    const next = SHOW[j];
    // acts overlap: the next one is already under way while this one melts into it
    const left = act.secs - t;
    const m = clamp(1 - left / MELT);
    const run = (n: number, x: number) => SHOW[n].at(x, x / (SHOW[n].secs + MELT));
    const a = run(i, t + MELT);
    const b = m > 0 ? run(j, MELT - left) : a;
    const k = ease(m);
    const s = { ...a } as Shot;
    for (const key of ["x", "y", "far", "yaw", "rise", "roll", "tall", "wave"] as const) s[key] = mix(a[key], b[key], k);
    aim(s);
    uRoom.uTall.value = s.tall;
    uLight.uWave.value = s.wave;
    uLight.uPhase.value = (clock * 1.5) % (Math.PI * 200);
    uRoom.uTime.value = clock % 6283.185;
    u.uA.value = sheets.get(act.shape)!;
    u.uB.value = sheets.get(next.shape)!;
    u.uMix.value = act.shape === next.shape ? 0 : ease(clamp((m - 0.12) / 0.76));
    u.uTurn.value.set((act.spin ?? 0) * (t + MELT), (next.spin ?? 0) * (MELT - left));

    grip = mix(grip, performance.now() - held < 2600 ? 1 : 0, 1 - Math.exp(-dt / 0.35));
    if (grip > 0.002) {
      ray.copy(uRoom.uFwd.value).addScaledVector(uRoom.uRight.value, hand.x * uRoom.uLens.value).addScaledVector(uRoom.uUp.value, hand.y * uRoom.uLens.value);
      const d = (34 - uRoom.uEye.value.z) / Math.min(ray.z, -0.05);
      spot.set(uRoom.uEye.value.x + ray.x * d, uRoom.uEye.value.y + ray.y * d).clampLength(0, 700);
    }
    for (let l = 0; l < LAMPS; l++) {
      const p = a.lamps[l];
      const q = b.lamps[l];
      const g = l ? 0 : grip;
      u.uLamp.value[l].set(mix(mix(p.x, q.x, k), spot.x, g), mix(mix(p.y, q.y, k), spot.y, g), mix(p.z, q.z, k), mix(mix(p.p, q.p, k), 1.2, g));
      u.uHue.value[l].lerpVectors(HUES[p.hue], HUES[q.hue], k);
      const from = p.beam ? p.aim : q.aim;
      const angle = mix(from, q.beam ? q.aim : from, k);
      uLight.uBeam.value[l].set(Math.cos(angle), Math.sin(angle), mix(p.beam, q.beam, k) * (1 - g));
    }
    // every so often a ring of light leaves the first lamp
    const beat = clock % 11;
    uLight.uRing.value = beat * 190;
    uLight.uRingOn.value = Math.max(0, 1 - beat / 4.2) * Math.min(1, beat * 2);
    uLook.uFade.value = clamp(ran / 3.5);
  };

  const draw = () => {
    // lamps drift slowly: their light is worked out on every other frame, twice as fine
    fresh = !fresh;
    if (!fresh) {
      quad.material = trace;
      renderer.setRenderTarget(light);
      renderer.render(scene, camera);
    }
    quad.material = show;
    renderer.setRenderTarget(pic);
    renderer.render(scene, camera);
    quad.material = bloom;
    renderer.setRenderTarget(glow);
    renderer.render(scene, camera);
    quad.material = look;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  };
  let last = 0;
  const tick = () => {
    if (!ready || document.hidden) return;
    const now = performance.now();
    if (now - last < 12) return; // past 70 or so frames a second there is nothing to gain
    const dt = now - last;
    last = now;
    if (dt < 400) judge(dt);
    const d = Math.min(dt, 80) / 1000;
    clock += d;
    ran += d;
    pose(d);
    draw();
  };

  size();
  (async () => {
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo");
    await Promise.all([document.fonts.load(`650 100px ${family}`).catch(() => {}), warm(renderer, [[trace, light], [show, pic], [bloom, glow], [look, null]])]);
    // all shapes are made before the lights go up, so nothing has to stop for them later
    for (const { shape } of SHOW) {
      if (dead) return;
      if (sheets.has(shape)) continue;
      const s = sheet(shape);
      sheets.set(shape, s);
      renderer.initTexture(s);
      await new Promise((r) => setTimeout(r));
    }
    if (dead) return void sheets.forEach((s) => s.dispose());
    ready = true;
  })();
  const ro = new ResizeObserver(size);
  ro.observe(el);
  gsap.ticker.add(tick);
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    dead = true;
    ready = false;
    gsap.ticker.remove(tick);
    window.removeEventListener("pointermove", onMove);
    ro.disconnect();
    quad.geometry.dispose();
    for (const x of [trace, show, bloom, look, light, pic, glow, ...sheets.values()]) x.dispose();
    renderer.dispose();
    renderer.forceContextLoss(); // phones allow about eight contexts, and a disposed one keeps its place until it is collected
    canvas.remove();
  };
}
