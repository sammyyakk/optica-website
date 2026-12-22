import { Color, DoubleSide, ExtrudeGeometry, Group, Mesh, ShaderMaterial, type IUniform, type Vector2 } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { isViolet, STACKED, VIOLET } from "@/components/brand/mark";
import { LETTER_FRAG, LETTER_VERT } from "./shaders";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const settle = (v: number) => 1 - Math.pow(1 - v, 4);
/** Pieces of one row, or one letter, share an anchor so they part without breaking the baseline. */
const ROW = (i: number) => (i < 4 ? 66 : i < 12 ? 100 : -86);
const JOINED: Record<string, number> = { T1: -38, T2: -38, A2: 246, A2b: 246 };

/** The mark as solid letters, sized in units of its own artwork and centred on the origin. */
export function buildLetters(env: IUniform, point: IUniform<Vector2>) {
  const group = new Group();
  const loader = new SVGLoader();
  const parts = STACKED.parts.map(({ id, d }, i) => {
    const small = i >= 4 && i <= 11;
    const bevel = small || id === "bar" ? 0.3 : 0.9;
    const path = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];
    let geometry = new ExtrudeGeometry(SVGLoader.createShapes(path), { depth: small || id === "bar" ? 2.4 : 5, curveSegments: small ? 12 : 48, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2 }) as ExtrudeGeometry;
    geometry.scale(1, -1, 1);
    geometry.computeBoundingBox();
    const b = geometry.boundingBox!;
    const x = (b.min.x + b.max.x) / 2;
    const y = (b.min.y + b.max.y) / 2;
    geometry.translate(-x, -y, -b.max.z);
    geometry = toCreasedNormals(geometry, 0.3) as ExtrudeGeometry;
    // the tint is written as display values, like the page around it
    const tint = new Color().setStyle(isViolet(id) ? VIOLET : "#ffffff", "srgb-linear");
    const material = new ShaderMaterial({ vertexShader: LETTER_VERT, fragmentShader: LETTER_FRAG, side: DoubleSide, transparent: true, premultipliedAlpha: true, uniforms: { uEnv: env, uPoint: point, uTint: { value: tint }, uA: { value: 0 } } });
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = 2;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { id, mesh, material, x: x - STACKED.w / 2, y: y + STACKED.h / 2, ax: JOINED[id] ?? x - STACKED.w / 2, ay: ROW(i), far: Math.hypot(JOINED[id] ?? x - STACKED.w / 2, ROW(i)) / 356 };
  });

  /**
   * t: seconds since the intro began. p: 0 to 1 over the first leg of the scroll.
   * k: world size of one artwork unit. top: where the mark sits. The letters never
   * tumble: they slide along the axis of the lens, and only the rings turn.
   */
  function pose(t: number, p: number, k: number, top: number) {
    parts.forEach((l) => {
      const { mesh: m } = l;
      const e = settle(clamp((t - 0.2 - l.far * 0.5) / 1.9));
      const away = 1 - e;
      let x = l.x * k * (1 + away * 0.5);
      let y = l.y * k * (1 + away * 0.5) + top;
      let z = away * -3.5;
      let rz = 0;
      let a = smooth(clamp(e * 1.25 - 0.25));
      if (l.id === "O" || l.id === "C") rz = away * (l.id === "C" ? -2.2 : 2.2);

      if (l.id === "O") {
        // the O comes to the middle, becomes the front ring of the lens, and we go through it
        const c = smooth(clamp(p / 0.6));
        const g = clamp((p - 0.24) / 0.76);
        x *= 1 - c;
        y *= 1 - c;
        z += g * g * g * 3.3;
        rz -= smooth(p) * Math.PI;
        if (p >= 1) a = 0;
      } else {
        // the rest part from the middle outward and pass either side of the eye
        const q = clamp((p - 0.04) / 0.66);
        const go = q * q * (1.6 - 0.6 * q);
        x += l.ax * k * go * 1.5;
        y += l.ay * k * go * 1.5 - top * go;
        z += go * 3;
        a *= 1 - smooth(clamp((q - 0.7) / 0.3));
      }
      m.position.set(x, y, z);
      m.rotation.set(0, 0, rz);
      m.scale.setScalar(k);
      m.visible = a > 0.004;
      l.material.uniforms.uA.value = a;
    });
  }
  const dispose = () => parts.forEach((l) => (l.mesh.geometry.dispose(), l.material.dispose()));
  return { group, pose, dispose };
}
