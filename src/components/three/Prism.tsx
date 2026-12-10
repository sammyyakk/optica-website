"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial, Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { sceneState } from "@/lib/motion/scene-state";

/** Keyframes along home-page scroll progress. x/y are fractions of the viewport. */
const KEYS = [
  { p: 0.0, x: 0.2, y: 0.02, s: 1.0, ry: 0.5, rx: 0.1, spread: 0.2 },
  { p: 0.25, x: -0.22, y: 0.0, s: 1.15, ry: 2.4, rx: 0.4, spread: 0.9 },
  { p: 0.55, x: 0.3, y: 0.3, s: 0.6, ry: 4.1, rx: -0.2, spread: 0.5 },
  { p: 0.8, x: 0.0, y: 0.2, s: 0.5, ry: 5.9, rx: 0.2, spread: 0.7 },
  { p: 1.0, x: 0.0, y: 0.4, s: 0.3, ry: 7.2, rx: 0.0, spread: 1 },
] as const;

function sample(p: number) {
  const c = Math.min(Math.max(p, 0), 1);
  let i = 0;
  while (i < KEYS.length - 2 && c > KEYS[i + 1].p) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = THREE.MathUtils.smootherstep((c - a.p) / (b.p - a.p), 0, 1);
  const l = (k: keyof typeof a) => THREE.MathUtils.lerp(a[k] as number, b[k] as number, t);
  return { x: l("x"), y: l("y"), s: l("s"), ry: l("ry"), rx: l("rx"), spread: l("spread") };
}

const BEAM_COLORS = ["#6f56d6", "#A48FF5", "#c9bcfa"];

function Beams({ spread }: { spread: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const fans = useRef<(THREE.Group | null)[]>([]);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 0.012), []);
  useFrame(() => {
    const sp = spread.current ?? 0.2;
    fans.current.forEach((m, i) => {
      if (!m) return;
      const dir = i - 1;
      m.rotation.z = dir * (0.05 + sp * 0.2);
    });
  });
  return (
    <group ref={group}>
      {/* incoming white ray */}
      <mesh geometry={geo} position={[-4.0, 0.62, 0]} scale={[6, 1.6, 1]} rotation={[0, 0, -0.2]}>
        <meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      {/* refracted fan, each ray pivots at the prism exit face */}
      {BEAM_COLORS.map((c, i) => (
        <group
          key={c}
          position={[0.55, 0, 0]}
          ref={(el) => {
            fans.current[i] = el;
          }}
        >
          <mesh geometry={geo} position={[3.5, 0, 0]} scale={[7, 2.4, 1]}>
            <meshBasicMaterial color={c} toneMapped={false} transparent opacity={0.9} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 18;
      a[i * 3 + 1] = (Math.random() - 0.5) * 10;
      a[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    return a;
  }, [count]);
  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.y += dt * 0.015;
      ref.current.position.y = sceneState.progress * 2.2;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#c9bcfa" transparent opacity={0.55} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export default function PrismScene({ animated }: { animated: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const prism = useRef<THREE.Mesh>(null);
  const spread = useRef(0.2);
  const cur = useRef(sample(0));
  const { viewport, size } = useThree();
  const mobile = size.width < 768;

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const r = 1.15;
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 2.2,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    g.center();
    return g;
  }, []);

  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(geometry, 30), [geometry]);

  useFrame((state, dt) => {
    const target = sample(animated ? sceneState.progress : 0);
    const k = 1 - Math.pow(0.0008, dt);
    const c = cur.current;
    c.x += (target.x - c.x) * k;
    c.y += (target.y - c.y) * k;
    c.s += (target.s - c.s) * k;
    c.ry += (target.ry - c.ry) * k;
    c.rx += (target.rx - c.rx) * k;
    c.spread += (target.spread - c.spread) * k;
    spread.current = c.spread;

    const px = animated ? sceneState.pointer.x : 0;
    const py = animated ? sceneState.pointer.y : 0;
    if (rig.current) {
      const m = mobile ? 0.5 : 1;
      rig.current.position.set(c.x * viewport.width * m, c.y * viewport.height + (mobile ? 1.1 : 0), 0);
      rig.current.scale.setScalar(c.s * (mobile ? 0.72 : 1));
      rig.current.rotation.y = c.ry * 0.35 + px * 0.25;
      rig.current.rotation.x = c.rx + py * -0.15;
    }
    if (prism.current && animated) prism.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.08;
  });

  return (
    <>
      <color attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#000000", 6, 16]} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={6} position={[-5, 2, -3]} scale={[8, 1.2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={4} position={[5, -1, -3]} scale={[8, 1.6, 1]} color="#A48FF5" />
        <Lightformer form="ring" intensity={3} position={[0, 4, 3]} scale={4} color="#c9bcfa" />
        <Lightformer form="rect" intensity={2} position={[0, -4, 2]} scale={[10, 1, 1]} color="#6f56d6" />
      </Environment>
      <Dust count={mobile ? 220 : 520} />
      <group ref={rig}>
        <Beams spread={spread} />
        <mesh ref={prism} geometry={geometry} rotation={[0, 0, 0]}>
          <MeshTransmissionMaterial
            backside
            samples={mobile ? 4 : 8}
            resolution={mobile ? 512 : 1024}
            transmission={1}
            thickness={1.4}
            roughness={0.02}
            ior={1.45}
            chromaticAberration={0.12}
            anisotropicBlur={0.08}
            distortion={0.1}
            distortionScale={0.4}
            temporalDistortion={0}
            color="#d9d0ff"
            attenuationColor="#A48FF5"
            attenuationDistance={4}
          />
        </mesh>
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial color="#c9bcfa" transparent opacity={0.55} toneMapped={false} />
        </lineSegments>
      </group>
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.9} luminanceThreshold={0.7} luminanceSmoothing={0.2} mipmapBlur />
      </EffectComposer>
    </>
  );
}
