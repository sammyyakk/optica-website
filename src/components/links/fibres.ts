import { gsap } from "@/lib/motion/gsap";

/** One colour per link, violet through to pink. */
const STOPS = [[118, 88, 255], [164, 143, 245], [214, 196, 255], [255, 143, 184], [233, 44, 112]];
export function ray(i: number, n: number) {
  const f = (n > 1 ? i / (n - 1) : 0) * (STOPS.length - 1);
  const k = Math.min(Math.floor(f), STOPS.length - 2);
  return STOPS[k].map((v, c) => Math.round(v + (STOPS[k + 1][c] - v) * (f - k))).join(" ");
}

/**
 * A white beam falls on the stone and leaves it as one glass fibre per link,
 * each running to its own row. `grow` 0 to 1 lays the light down; `focus` picks a row.
 */
export function mountFibres(canvas: HTMLCanvasElement, logo: HTMLElement, stone: HTMLElement, rows: HTMLElement[]) {
  const ctx = canvas.getContext("2d")!;
  const n = rows.length;
  const ink = rows.map((_, i) => ray(i, n).replaceAll(" ", ","));
  const heat = new Float32Array(n);
  let paths: { p: Path2D; len: number; port: [number, number] }[] = [];
  let beam = { p: new Path2D(), len: 1, x: 0, y: 0 };
  let w = 0;
  let h = 0;
  let time = 0;
  let visible = true;
  const s = { grow: 0, focus: -1 };

  const size = () => {
    const box = canvas.parentElement!.getBoundingClientRect();
    w = box.width;
    h = box.height;
    const dpr = Math.min(devicePixelRatio, w < 768 ? 2 : 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const b = stone.getBoundingClientRect();
    const cx = b.left - box.left + b.width / 2;
    const cy = b.top - box.top + b.height / 2;
    const R = b.width / 2;
    const wide = w >= 768;
    const from: [number, number] = wide ? [cx + R * 0.14, -10] : [cx, logo.getBoundingClientRect().bottom - box.top + 4];
    const p = new Path2D();
    p.moveTo(...from);
    p.lineTo(cx, cy);
    beam = { p, len: Math.hypot(cx - from[0], cy - from[1]), x: cx, y: cy };
    const measure = document.createElementNS("http://www.w3.org/2000/svg", "path");
    paths = rows.map((el, i) => {
      const r = el.parentElement!.getBoundingClientRect(); // the row itself may be sliding in
      const x = r.left - box.left;
      const y = r.top - box.top + r.height / 2;
      let d: string;
      if (wide) {
        const sy = cy + (i - (n - 1) / 2) * Math.min(9, 60 / n);
        d = `M${cx} ${cy} L${cx + R * 0.42} ${sy} C${cx + (x - cx) * 0.62} ${sy} ${cx + (x - cx) * 0.55} ${y} ${x} ${y}`;
      } else {
        // a ribbon down the margin; each fibre turns off at its own row, none ever cross
        const lane = x - 5 - i * Math.min(3.2, (x - 7) / n);
        const sx = cx + ((n - 1) / 2 - i) * 7;
        const top = rows[0].parentElement!.getBoundingClientRect().top - box.top - 14;
        d = `M${cx} ${cy} L${sx} ${cy + R * 0.46} C${sx} ${top - 10} ${lane} ${cy + R * 0.55} ${lane} ${top} L${lane} ${y - 9} Q${lane} ${y} ${x} ${y}`;
      }
      measure.setAttribute("d", d);
      return { p: new Path2D(d), len: measure.getTotalLength(), port: [x, y] };
    });
  };

  const stroke = (p: Path2D, width: number, style: string, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.strokeStyle = style;
    ctx.stroke(p);
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const inn = Math.min(1, s.grow / 0.3);
    ctx.setLineDash([beam.len * inn, 1e5]);
    ctx.lineDashOffset = 0;
    stroke(beam.p, 26, "rgb(140,115,255)", 0.07);
    stroke(beam.p, 9, "rgb(190,175,255)", 0.2);
    stroke(beam.p, 2.4, "#fff", 0.95);
    const out = Math.max(0, (s.grow - 0.28) / 0.72);
    if (out > 0)
      paths.forEach(({ p, len, port }, i) => {
        const k = heat[i];
        const some = s.focus >= 0 ? 1 : 0;
        const dim = 1 - some * (1 - k) * 0.55;
        const c = `rgb(${ink[i]})`;
        ctx.setLineDash([len * out, 1e5]);
        ctx.lineDashOffset = 0;
        stroke(p, 7 + k * 7, c, (0.13 + k * 0.17) * dim);
        stroke(p, 1.5 + k * 1.3, c, 0.85 * dim);
        if (out < 1) return;
        // light travelling down the glass
        const gap = len * 0.5 + 60;
        ctx.setLineDash([16 + k * 30, gap]);
        ctx.lineDashOffset = -((time * (120 + (i % 3) * 26)) % (gap + 16 + k * 30));
        stroke(p, 2.2, "#fff", (0.6 + k * 0.4) * dim);
        ctx.globalAlpha = 0.9 * dim;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(port[0], port[1], 3.2 + k * 2.4, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 0.16 * dim + k * 0.16;
        ctx.beginPath();
        ctx.arc(port[0], port[1], 11 + k * 12, 0, 7);
        ctx.fill();
      });
    ctx.globalAlpha = 1;
  };
  const tick = (_: number, dt: number) => {
    if (!visible || document.hidden) return;
    time += Math.min(dt, 50) / 1000;
    for (let i = 0; i < n; i++) heat[i] += ((i === s.focus ? 1 : 0) - heat[i]) * (1 - Math.exp(-dt / 110));
    draw();
  };
  const ro = new ResizeObserver(() => {
    size();
    draw();
  });
  ro.observe(canvas.parentElement!);
  size();
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(canvas);
  return {
    state: s,
    draw,
    remeasure: size,
    start: () => gsap.ticker.add(tick),
    dispose() {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
    },
  };
}
