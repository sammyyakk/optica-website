"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Violet light tunnel: glowing cables streaming toward the viewer. Ported from
 * the previous ogl implementation to three / react-three-fiber. One canvas,
 * dpr capped at 1.5. The parent decides whether to mount it (reduced motion /
 * no WebGL fall back to a static CSS layer).
 */

const vertex = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uBase;
uniform vec3 uCable;
uniform vec3 uPulse;

const float CABLES = 22.0;

void main() {
  vec2 res = uRes;
  vec2 uv = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);
  uv -= uMouse;
  uv /= 2.0;

  float r = length(uv);
  float angle = atan(uv.y, uv.x);
  float depth = -log(r + 0.0001);

  float speedBase = -0.4;
  float swing = sin(uTime * 0.15) * 0.25;
  float waveOffset = sin(depth * 1.2 + uTime * speedBase * 0.25) * 0.045;

  float a = fract(angle / 6.2831853 + 0.5 + waveOffset + swing);
  float id = floor(a * CABLES);
  float gv = fract(a * CABLES) - 0.5;

  float rnd = fract(sin(id * 12.9898) * 43758.5453);
  float spd = (0.4 + rnd * 0.6) * speedBase * 2.0;
  float thick = (0.0 + 0.1225 + 0.05) * (0.6 + rnd * 0.4);

  vec3 col = uCable * (1.0 + (rnd - 0.5) * 0.4);
  col = mix(col, uPulse, rnd * 0.25);

  float scroll = depth + uTime * spd;
  float pf = fract(scroll);
  float d = abs(gv);

  float rim = smoothstep(0.0525, 0.0, abs(d - thick));
  float wire = smoothstep(thick, thick - 0.05, d);

  float pd = abs(pf - 0.5);
  float pulse = 1.0 - smoothstep(0.0, 0.28, pd);
  pulse *= wire;

  vec3 fiber = col * rim * 1.3 + uPulse * pulse * 3.0;
  float fade = smoothstep(0.0, 0.5, r) * smoothstep(2.0, 1.1, r);
  float inten = clamp(rim + pulse, 0.0, 1.0) * fade;

  vec3 rgb = uBase + fiber * inten;
  float g = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime) * 43758.5453) - 0.5) * 0.035;
  gl_FragColor = vec4(clamp(rgb + g, 0.0, 1.0), 1.0);
}
`;

function Tunnel() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const target = useRef(new THREE.Vector2(0, 0));
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const uniforms = useMemo(
    () => ({
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uBase: { value: new THREE.Vector3(0.039, 0.008, 0.133) },
      uCable: { value: new THREE.Vector3(0.643, 0.561, 0.961) },
      uPulse: { value: new THREE.Vector3(0.788, 0.737, 0.98) },
    }),
    [],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.set(
        (e.clientX / window.innerWidth - 0.5) * 0.1,
        (0.5 - e.clientY / window.innerHeight) * 0.1,
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state) => {
    const u = material.current?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uRes.value.set(size.width * dpr, size.height * dpr);
    u.uMouse.value.lerp(target.current, 0.05);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function LightTunnel() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}
      className="!absolute inset-0"
      aria-hidden
    >
      <Tunnel />
    </Canvas>
  );
}
