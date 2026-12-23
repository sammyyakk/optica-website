import { warm } from "./warm";
import { BackSide, CubeCamera, HalfFloatType, LinearFilter, Mesh, Scene, ShaderMaterial, SphereGeometry, WebGLCubeRenderTarget, type WebGLRenderer } from "three";

/** The dark photo studio every piece of glass on the site reflects: softbox, strips, a rose kicker, violet backdrop. */
const FRAG = /* glsl */ `
precision highp float;
varying vec3 vDir;
float panel(vec3 d, vec3 c, vec3 up, vec2 size, float soft){
  float z = dot(d,c); if(z<=0.02) return 0.0;
  vec3 x = normalize(cross(up,c)), y = cross(c,x);
  vec2 r = vec2(dot(d,x),dot(d,y))/z, q = abs(r)-size;
  float lamp = mix(1.0,0.28,clamp(length(r/size)*0.75,0.0,1.0));
  return lamp*(1.0-smoothstep(-soft,soft,q.x))*(1.0-smoothstep(-soft,soft,q.y));
}
void main(){
  vec3 d = normalize(vDir), Y = vec3(0.0,1.0,0.0);
  vec3 c = mix(vec3(0.008,0.003,0.034), vec3(0.075,0.045,0.25), smoothstep(0.1,1.0,d.y*0.5+0.5));
  c += vec3(0.16,0.10,0.50)*pow(max(-d.z,0.0),2.0)*(0.45+0.55*sin(d.x*3.6+d.y*2.7+0.7));
  c += vec3(0.30,0.05,0.20)*pow(max(-d.z,0.0),3.0)*max(sin(d.y*5.0-d.x*2.0+1.9),0.0);
  c += vec3(0.86,0.80,1.0)*4.2*panel(d,normalize(vec3(0.18,0.92,0.35)),vec3(0.0,0.0,1.0),vec2(0.62,0.30),0.20);
  c += vec3(0.80,0.74,1.0)*4.2*panel(d,normalize(vec3(-0.90,0.22,0.38)),Y,vec2(0.13,1.05),0.09);
  c += vec3(1.0,0.96,1.0)*4.4*panel(d,normalize(vec3(0.84,0.16,0.52)),Y,vec2(0.06,0.95),0.05);
  c += vec3(0.95,0.14,0.42)*2.3*panel(d,normalize(vec3(0.55,-0.62,0.55)),Y,vec2(0.42,0.20),0.22);
  c += vec3(0.42,0.30,1.0)*2.2*panel(d,normalize(vec3(-0.25,0.10,-0.96)),Y,vec2(0.50,0.26),0.30);
  c += vec3(0.95,0.90,1.0)*3.4*panel(d,normalize(vec3(0.62,0.48,-0.62)),Y,vec2(0.09,0.55),0.08);
  c += vec3(1.0,0.72,0.86)*2.6*panel(d,normalize(vec3(-0.55,-0.40,-0.73)),Y,vec2(0.05,0.60),0.05);
  gl_FragColor = vec4(c,1.0);
}`;

/** The picture is there once `ready` resolves. */
export function bakeStudio(renderer: WebGLRenderer, size = 256) {
  const target = new WebGLCubeRenderTarget(size, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false });
  const dome = new Mesh(new SphereGeometry(10, 48, 32), new ShaderMaterial({ side: BackSide, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: FRAG, vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }" }));
  const scene = new Scene();
  scene.add(dome);
  let gone = false;
  target.addEventListener("dispose", () => (gone = true));
  const ready = warm(renderer, [[dome.material, target]]).then(() => {
    if (!gone) new CubeCamera(0.1, 20, target).update(renderer, scene);
    dome.geometry.dispose();
    dome.material.dispose();
  });
  return Object.assign(target, { ready });
}
