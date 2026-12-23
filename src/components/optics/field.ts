import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat } from "three";

/** What is painted on a canvas as distances to its nearest edge, positive outside, in units of `k` pixels.
 * `fine` is for shapes whose walls are seen up close: counted in pixels, a slanted edge
 * comes out faintly wavy, so near the edge the distance is read from blurred coverage instead. */
export function field(ctx: CanvasRenderingContext2D, k: number, fine = false) {
  const { width: W, height: H } = ctx.canvas;
  const a = ctx.getImageData(0, 0, W, H).data;
  const INF = 1e12;
  const out = new Float64Array(W * H);
  const inn = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const v = a[i * 4 + 3] / 255;
    out[i] = v === 1 ? 0 : v === 0 ? INF : Math.max(0, 0.5 - v) ** 2;
    inn[i] = v === 1 ? INF : v === 0 ? 0 : Math.max(0, v - 0.5) ** 2;
  }
  // exact distance transform, one axis at a time
  const n = Math.max(W, H);
  const f = new Float64Array(n);
  const v = new Uint16Array(n);
  const z = new Float64Array(n + 1);
  const line = (g: Float64Array, from: number, step: number, len: number) => {
    let q = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    f[0] = g[from];
    for (let i = 1; i < len; i++) {
      f[i] = g[from + i * step];
      let s;
      do {
        const r = v[q];
        s = (f[i] - f[r] + i * i - r * r) / (i - r) / 2;
      } while (s <= z[q] && --q > -1);
      q++;
      v[q] = i;
      z[q] = s;
      z[q + 1] = INF;
    }
    q = 0;
    for (let i = 0; i < len; i++) {
      while (z[q + 1] < i) q++;
      g[from + i * step] = f[v[q]] + (i - v[q]) ** 2;
    }
  };
  for (const g of [out, inn]) {
    for (let x = 0; x < W; x++) line(g, x, W, H);
    for (let y = 0; y < H; y++) line(g, y * W, 1, W);
  }
  for (let i = 0; i < W * H; i++) out[i] = Math.sqrt(out[i]) - Math.sqrt(inn[i]);
  if (fine) {
    const cover = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) cover[i] = a[i * 4 + 3] / 255;
    // three running averages each way make a round blur
    for (let pass = 0; pass < 6; pass++) {
      const across = pass % 2 === 0;
      const len = across ? W : H;
      const step = across ? 1 : W;
      const rows = across ? H : W;
      for (let r = 0; r < rows; r++) {
        const from = r * (across ? W : 1);
        for (let i = 0; i < len; i++) f[i] = cover[from + i * step];
        let sum = 0;
        for (let i = -2; i <= 2; i++) sum += f[Math.max(0, i)];
        for (let i = 0; i < len; i++) {
          cover[from + i * step] = sum / 5;
          sum += f[Math.min(len - 1, i + 3)] - f[Math.max(0, i - 2)];
        }
      }
    }
    const spread = Math.sqrt(6); // of that blur, in pixels
    for (let i = 0; i < W * H; i++) {
      if (Math.abs(out[i]) > 7) continue;
      const c = Math.min(0.999, Math.max(0.001, cover[i]));
      const d = spread * 4.91 * ((1 - c) ** 0.14 - c ** 0.14); // how far from a straight edge the blur reads this much
      const w = Math.min(1, Math.max(0, (7 - Math.abs(out[i])) / 3));
      out[i] += (d - out[i]) * w;
    }
  }
  const data = new Uint16Array(W * H);
  for (let i = 0; i < W * H; i++) data[i] = DataUtils.toHalfFloat(out[i] / k);
  const t = new DataTexture(data, W, H, RedFormat, HalfFloatType);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}
