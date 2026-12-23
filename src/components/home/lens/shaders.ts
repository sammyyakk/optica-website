/**
 * Looking down a camera lens, traced along its axis. A ray crosses the barrel
 * station by station: it may strike the threaded wall of the tube, the metal
 * ring that holds an element, a blade of the iris, or pass through coated glass,
 * which mirrors the studio in both of its faces and bends the ray on its way to
 * the light at the far end. The camera travels through it all.
 */
export const BARREL = /* glsl */ `
precision highp float;
uniform samplerCube uEnv;
uniform vec2 uRes, uPoint; uniform float uTime, uCam, uIris, uIn, uOut, uHush;
const float END = 7.8;
float sq(float x){ return x*x; }
// the two long lights over the bench, as a turned surface shows them: a bow tie that swings with the pointer
float bow(float an, float k){ return pow(abs(cos(an-1.02-uPoint.x*0.35+uPoint.y*0.2)),k) + 0.55*pow(abs(cos(an+0.62-uPoint.x*0.25)),k*1.7); }

// inside of the tube: matt black, cut with a fine thread that kills stray light but for a glancing sheen
vec3 wall(vec3 P, vec2 s, float R, float dz, float z0, float z1, float px){
  vec2 c=P.xy/R; float an=atan(c.y,c.x);
  vec3 d=normalize(vec3(s,1.0));
  float pitch=0.034, w=dz*dz*px/R/pitch, cut=smoothstep(0.55,0.12,w);
  float x=fract(P.z/pitch), tooth=(x<0.72?x/0.72:(1.0-x)/0.28);
  float lean=(x<0.72?-0.42:1.0)*cut;
  vec3 n=normalize(vec3(-c,lean));
  vec3 m=reflect(d,n);
  float graze=pow(1.0-abs(dot(d,vec3(-c,0.0))),3.0);
  float far=exp(-(END-P.z)*0.30);
  vec3 col=vec3(0.010,0.006,0.026);
  col+=vec3(0.50,0.38,1.0)*pow(max(m.z,0.0),7.0)*graze*(0.22+1.5*far);
  col+=vec3(0.34,0.26,0.78)*bow(an,9.0)*(0.10+0.42*max(-n.z,0.0)+0.12*(1.0-cut));
  col+=vec3(0.80,0.16,0.42)*pow(0.5+0.5*cos(an+2.2),5.0)*0.045;
  col*=mix(1.0,0.35+0.65*tooth,cut);
  // corners where the tube meets a ring hold the dark
  return col*(1.0-0.85*exp(-(z1-P.z)/0.07))*(1.0-0.7*exp(-(P.z-z0)/0.10));
}

// a ring that holds an element: a polished chamfer, a turned land, a step, then a matt field with two spanner slots
vec3 ring(vec2 p, float R, float fi, float e, float dz){
  float r=length(p), an=atan(p.y,p.x), x=(r-R)/R;
  float turned=bow(an,26.0), soft=bow(an,4.0);
  float grain=0.5+0.5*sin(r*900.0+sin(an*3.0)*2.0), seen=smoothstep(0.006,0.0015,e);
  vec3 metal=vec3(0.56,0.47,0.92), c;
  float land=smoothstep(0.012,0.012+e/R,x)*(1.0-smoothstep(0.075,0.075+e/R,x));
  c=vec3(0.011,0.007,0.028)+metal*(0.012+0.085*soft);
  c=mix(c,vec3(0.030,0.022,0.066)+metal*(1.05*turned+0.13*soft)*(0.80+0.20*grain*seen),land);
  float slot=smoothstep(0.050,0.040,abs(mod(an+fi*0.7,3.14159)-1.5708))*land;
  c=mix(c,vec3(0.004,0.002,0.012),slot*0.92);
  // two hard edges, lit from above
  float up=0.25+0.75*sq(0.5+0.5*sin(an+0.5));
  float ch=1.0-smoothstep(0.0,0.012+e/R,abs(x-0.004));
  c+=vec3(0.93,0.88,1.0)*ch*(0.10+0.55*up*(0.3+turned)+0.20*exp(-(END-uCam-dz)*0.4));
  c+=metal*(1.0-smoothstep(0.0,0.004+e/R,abs(x-0.077)))*(0.05+0.40*turned);
  c*=1.0-0.65*smoothstep(0.076,0.092,x)*(1.0-smoothstep(0.092,0.17,x));
  return c;
}

void main(){
  vec2 q=(gl_FragCoord.xy*2.0-uRes)/min(uRes.x,uRes.y), ext=uRes/min(uRes.x,uRes.y);
  float asp=mix(1.0,max(ext.x,ext.y)*0.62,0.45), px=2.0/min(uRes.x,uRes.y);
  vec3 col=vec3(0.0); float T=1.0;
  // the eye sits a touch off axis, so everything slides past everything else
  vec2 p=uPoint*0.05, s=q-uPoint*0.035;
  float z=uCam, was=uCam-0.6;
  for(int i=0;i<9;i++){
    float fi=float(i), at=1.0+fi*0.85, dz=at-z;
    if(dz<=0.0){ was=at; continue; }
    float R=(1.36+0.13*sin(fi*2.1))*asp, tube=R*1.24, dist=at-uCam, e=px*dist*1.4;
    // the wall between here and the next station
    float A=dot(s,s), B=dot(p,s), C=dot(p,p)-tube*tube;
    float t=(-B+sqrt(max(B*B-A*C,0.0)))/max(A,1e-6);
    if(t<dz){ vec3 P=vec3(p+s*t,z+t); col+=T*wall(P,s,tube,P.z-uCam,was,at,px); T=0.0; break; }
    p+=s*dz; z=at; was=at;
    float r=length(p), hold=smoothstep(R-e,R+e,r);
    if(hold>0.0){ col+=T*hold*ring(p,R,fi,e,dist); T*=1.0-hold; if(T<0.01) break; }
    if(i==4){
      // nine blades, each lying over the next
      float ap=1e4, sec=1e4, own=0.0;
      for(int b=0;b<9;b++){ float a=float(b)*0.698132+uTime*0.05+uIris*1.3; float k=uIris*R*0.92-dot(p,vec2(cos(a),sin(a))); if(k<ap){sec=ap;ap=k;own=a;} else sec=min(sec,k); }
      float m=1.0-smoothstep(-e,e,ap);
      if(m>0.0){
        float an=atan(p.y,p.x), lie=an-own;
        vec2 along=vec2(-sin(own),cos(own));
        float brush=0.92+0.08*sin(dot(p,along)*9.0+dot(p,vec2(cos(own),sin(own)))*420.0*smoothstep(0.008,0.002,e));
        float sheen=pow(abs(cos(own*1.0-0.9-uPoint.x*0.5+lie*0.7)),7.0);
        vec3 blade=vec3(0.016,0.010,0.038)+vec3(0.40,0.32,0.80)*(0.10+0.95*sheen)*brush;
        blade*=0.30+0.70*smoothstep(0.0,0.16,sec-ap); // the shadow of the neighbour
        blade+=vec3(0.62,0.50,1.0)*exp(ap/0.07)*0.26;
        blade+=vec3(0.95,0.88,1.0)*exp(-abs(ap)/(e*0.9+0.0025))*(0.35+0.65*sheen);
        col+=T*m*blade; T*=1.0-m; if(T<0.01) break;
      }
      continue;
    }
    // glass: a bright reflection from the near face, and a dimmer, upside down one from the far face
    float g=min(r/R,1.0), g2=g*g, near=smoothstep(0.02,0.45,dist);
    vec3 v=normalize(vec3(s*0.62,-1.35));
    float bulge=(mod(fi,2.0)<1.0?0.62:0.40)+0.10*sin(fi*3.7);
    vec3 n1=normalize(vec3(p/R*bulge,1.0)), n2=normalize(vec3(-p/R*(0.86-0.4*bulge),1.0));
    vec3 swing=vec3(uPoint*vec2(0.5,0.18),0.0);
    vec3 r1=textureCube(uEnv,normalize(reflect(v,n1)+swing)).rgb, r2=textureCube(uEnv,normalize(reflect(v,n2)-swing*0.6)).rgb;
    float k=mod(fi,4.0), F=0.030+0.62*g2*g2*g2, tilt=smoothstep(0.1,1.0,g);
    vec3 coat=k<1.0?mix(vec3(0.42,0.34,1.0),vec3(0.86,0.40,1.0),tilt):k<2.0?mix(vec3(0.95,0.26,0.58),vec3(1.0,0.50,0.70),tilt):k<3.0?mix(vec3(0.30,0.46,1.0),vec3(0.52,0.36,1.0),tilt):mix(vec3(0.74,0.66,1.0),vec3(1.0,0.72,0.86),tilt);
    vec3 back=coat.brg*vec3(0.9,0.6,1.0);
    vec3 sheet=r1*coat*F*1.75 + r2*back*(0.018+0.16*g2*g2)*1.2;
    // the ground edge of the element, just inside its ring
    float edge=smoothstep(0.945,0.985,g);
    sheet=mix(sheet,sheet*0.25+vec3(0.10,0.07,0.24)*(0.4+bow(atan(p.y,p.x),5.0)),edge*0.8);
    col+=T*near*sheet;
    T*=1.0-near*(0.022+0.10*g2*g2*g2+0.45*edge);
    // and it bends what lies behind it
    s-=p*near*(mod(fi,2.0)<1.0?0.060:-0.046)*(1.0+0.7*g2);
  }
  float a=1.0-T;
  if(T>0.01){
    // what the lens looks out on: light, split at its rim, that thins as we come out into it
    float dz=max(8.65-uCam,0.5); vec2 h=(p+s*max(8.65-z,0.0))/pow(dz,0.2);
    float r=length(h);
    vec3 c=vec3(exp(-r*r*0.98),exp(-r*r*1.38),exp(-r*r*0.80))*vec3(0.62,0.44,1.0)+vec3(1.0,0.96,1.0)*exp(-r*r*4.6)*0.95;
    float k=(1.0-uOut)*T; col+=c*k*1.15; a+=k*clamp(c.b,0.0,1.0);
  }
  // a little of that light hangs in the glass in front of it
  col+=vec3(0.34,0.24,0.80)*exp(-dot(q,q)*3.2)*0.10*(1.0-uOut);
  // the glare drops behind the mark so every letter reads
  col*=1.0-0.70*uHush*exp(-pow(length((q-vec2(0.0,0.05))/vec2(min(ext.x,0.86),0.46)),4.0));
  col*=1.0-0.55*uHush*exp(-pow(length((q-vec2(0.0,-0.66))/vec2(min(ext.x,0.80),0.26)),4.0));
  col=col/(1.0+col*0.12);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/200.0*a;
  gl_FragColor=vec4(max(col,0.0),a)*uIn;
}`;

export const COPY = /* glsl */ `precision highp float; uniform sampler2D uTex; uniform vec2 uRes; void main(){ gl_FragColor=texture2D(uTex,gl_FragCoord.xy/uRes); }`;

/** Letters: a thin machined plate. The face is the brand colour in satin; its fine edge catches the light. */
export const LETTER_VERT = /* glsl */ `
varying vec3 vN, vW; varying float vFace;
void main(){ vFace=abs(normal.z); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const LETTER_FRAG = /* glsl */ `
precision highp float;
uniform samplerCube uEnv; uniform vec3 uTint; uniform float uA; uniform vec2 uPoint;
varying vec3 vN, vW; varying float vFace;
void main(){
  vec3 n=normalize(vN), v=normalize(vW-cameraPosition); if(dot(n,v)>0.0) n=-n;
  float glance=1.0-max(-dot(n,v),0.0);
  vec3 e=textureCube(uEnv,reflect(v,n)+vec3(uPoint*0.4,0.0)).rgb; e=e/(1.0+e);
  // a broad soft light crosses the faces as the pointer moves
  float d=dot(vW.xy-uPoint*vec2(0.9,0.5),normalize(vec2(0.8,0.6)));
  float satin=0.94+0.06*exp(-d*d*2.2);
  vec3 face=uTint*satin;
  vec3 lit=normalize(vec3(-0.35+uPoint.x*0.6,0.75+uPoint.y*0.3,0.55));
  float key=max(dot(n,lit),0.0);
  vec3 edge=mix(uTint,vec3(1.0),0.55)*(0.30+0.75*key)+e*0.35;
  vec3 side=vec3(0.055,0.035,0.13)+uTint*0.10+e*mix(uTint,vec3(1.0),0.4)*(0.35+0.5*glance);
  vec3 c=mix(side,edge,smoothstep(0.02,0.30,vFace)); c=mix(c,face,smoothstep(0.93,0.995,vFace));
  gl_FragColor=vec4(min(c,1.0),1.0)*uA;
}`;
