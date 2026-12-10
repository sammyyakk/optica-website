"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { sceneState } from "@/lib/motion/scene-state";

/** Keyframes along home-page stage progress. x/y are fractions of the viewport. */
const KEYS = [
  { p: 0.0, x: 0.2, y: 0.0, s: 1.0, ring: 0.78, cam: 9.5 },
  { p: 0.2, x: -0.28, y: 0.0, s: 1.0, ring: 1.0, cam: 8.5 },
  { p: 0.5, x: -0.28, y: 0.0, s: 1.0, ring: 1.0, cam: 8.5 },
  { p: 0.64, x: 0.3, y: 0.26, s: 0.55, ring: 0.7, cam: 10 },
  { p: 1.0, x: 0.3, y: 0.3, s: 0.4, ring: 0.6, cam: 11 },
] as const;

function sample(p: number) {
  const c = Math.min(Math.max(p, 0), 1);
  let i = 0;
  while (i < KEYS.length - 2 && c > KEYS[i + 1].p) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = THREE.MathUtils.smootherstep((c - a.p) / (b.p - a.p), 0, 1);
  const l = (k: "x" | "y" | "s" | "ring" | "cam") => THREE.MathUtils.lerp(a[k], b[k], t);
  return { x: l("x"), y: l("y"), s: l("s"), ring: l("ring"), cam: l("cam") };
}

const VERT = /* glsl */ `
uniform float uTime;
uniform float uNoise;
varying float vN;
varying vec3 vNormal;
varying vec3 vView;
float hash(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void main(){
  float n = noise(position*1.6 + uTime*0.35)*0.65 + noise(position*3.4 - uTime*0.5)*0.35;
  vN = n;
  vec3 p = position + normal * (n-0.5) * uNoise;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(p,1.0);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
varying float vN;
varying vec3 vNormal;
varying vec3 vView;
void main(){
  float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 1.6);
  vec3 violet = vec3(0.643,0.561,0.961);
  vec3 soft = vec3(0.79,0.74,0.98);
  vec3 pink = vec3(0.914,0.118,0.388);
  vec3 col = mix(violet, soft, smoothstep(0.35,0.75,vN));
  col = mix(col, pink, smoothstep(0.62,0.9,vN)*0.8);
  gl_FragColor = vec4(col*(0.4+fres*1.5), 0.3+fres*0.6);
}`;

function Foam({ mobile, animated }: { mobile: boolean; animated: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uNoise: { value: 0.55 } }), []);
  useFrame(({ clock }) => {
    if (mat.current && animated) mat.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh>
      <icosahedronGeometry args={[1.55, mobile ? 4 : 5]} />
      <shaderMaterial ref={mat} vertexShader={VERT} fragmentShader={FRAG} uniforms={uniforms} wireframe transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

const RINGS = [
  { r: 2.5, color: "#A48FF5", rot: [0, 0, 0], v: [0.34, 0.2, 0.3] },
  { r: 3.1, color: "#6F4CFF", rot: [Math.PI / 2, 0, 0], v: [0.2, 0.42, 0.22] },
  { r: 3.7, color: "#E91E63", rot: [0, Math.PI / 2, 0], v: [0.16, 0.24, 0.36] },
] as const;

function Rings({ scale, animated }: { scale: React.RefObject<number>; animated: boolean }) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = animated ? clock.elapsedTime : 0;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const v = RINGS[i].v;
      g.rotation.set(RINGS[i].rot[0] + t * v[0], RINGS[i].rot[1] + t * v[1], RINGS[i].rot[2] + t * v[2]);
      g.scale.setScalar(scale.current ?? 1);
    });
  });
  return (
    <>
      {RINGS.map((r, i) => (
        <group
          key={r.color}
          ref={(el) => {
            groups.current[i] = el;
          }}
        >
          <mesh>
            <torusGeometry args={[r.r, 0.016, 8, 160]} />
            <meshBasicMaterial color={new THREE.Color(r.color).multiplyScalar(2.2)} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Swarm({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    const rand = rng(1337);
    for (let i = 0; i < count; i++) {
      const r = 3 + rand() * 9;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      a[i * 3] = r * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
      a[i * 3 + 2] = r * Math.cos(ph) - 2;
    }
    return a;
  }, [count]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.025;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#c9bcfa" transparent opacity={0.7} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

const CRYSTALS = [
  { c: "#A48FF5", p: [3.4, 1.2, -0.5], s: 0.18 },
  { c: "#E91E63", p: [-3.2, -1.1, 0.4], s: 0.14 },
  { c: "#6F4CFF", p: [-2.2, 2.0, -1.2], s: 0.2 },
  { c: "#c9bcfa", p: [2.4, -2.0, 0.8], s: 0.12 },
  { c: "#A48FF5", p: [0.4, 3.0, -0.6], s: 0.1 },
] as const;

function Crystals({ animated }: { animated: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (g.current && animated) {
      g.current.rotation.y = clock.elapsedTime * 0.1;
      g.current.rotation.x = clock.elapsedTime * 0.06;
    }
  });
  return (
    <group ref={g}>
      {CRYSTALS.map((c, i) => (
        <mesh key={i} position={c.p as unknown as [number, number, number]} scale={c.s}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={new THREE.Color(c.c).multiplyScalar(2.4)} toneMapped={false} wireframe />
        </mesh>
      ))}
    </group>
  );
}

export default function CoreScene({ animated }: { animated: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const ringScale = useRef(1);
  const cur = useRef(sample(0));
  const { viewport, size } = useThree();
  const mobile = size.width < 768;

  useFrame(({ camera, clock }, dt) => {
    const target = sample(animated ? sceneState.progress : 0);
    const k = 1 - Math.pow(0.001, dt);
    const c = cur.current;
    c.x += (target.x - c.x) * k;
    c.y += (target.y - c.y) * k;
    c.s += (target.s - c.s) * k;
    c.ring += (target.ring - c.ring) * k;
    c.cam += (target.cam - c.cam) * k;
    ringScale.current = c.ring;

    const px = animated ? sceneState.pointer.x : 0;
    const py = animated ? sceneState.pointer.y : 0;
    const t = animated ? clock.elapsedTime : 0;
    if (rig.current) {
      const m = mobile ? 0.45 : 1;
      if (mobile) {
        rig.current.position.set(0, viewport.height * 0.26, 0);
        rig.current.scale.setScalar(0.62 * Math.max(0.45, 1 - sceneState.progress * 0.8));
      } else {
        rig.current.position.set(c.x * viewport.width * m, c.y * viewport.height, 0);
        rig.current.scale.setScalar(c.s);
      }
      rig.current.rotation.y = t * 0.08 + px * 0.3;
      rig.current.rotation.x = py * 0.2;
    }
    camera.position.set(Math.sin(t * 0.12) * 1.2 + px * 0.4, 0.6 + Math.sin(t * 0.18) * 0.4 - py * 0.3, c.cam);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <color attach="background" args={["#050510"]} />
      <fog attach="fog" args={["#0a0515", 9, 26]} />
      <Swarm count={mobile ? 500 : 1400} />
      <group ref={rig}>
        <Foam mobile={mobile} animated={animated} />
        <Rings scale={ringScale} animated={animated} />
        <Crystals animated={animated} />
      </group>
      <EffectComposer multisampling={0}>
        <Bloom intensity={mobile ? 1.1 : 1.4} luminanceThreshold={0.15} luminanceSmoothing={0.85} mipmapBlur />
      </EffectComposer>
    </>
  );
}
