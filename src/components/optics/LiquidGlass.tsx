"use client";

import { useEffect, useId, useRef } from "react";
import s from "./liquid-glass.module.css";

const RIM = 24; // how far in from the edge the glass is domed
const BEND = 46; // how far, at the very edge, it reaches for what it shows

/** Which way and how strongly every point of a w by h slab bends the view: red across, green down, grey not at all. */
function lensMap(w: number, h: number, radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const r = Math.min(radius, h / 2, w / 2);
  const rim = Math.min(RIM, h / 2);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - w / 2 + r;
      const qy = Math.abs(py) - h / 2 + r;
      const cx = Math.max(qx, 0);
      const cy = Math.max(qy, 0);
      const len = Math.hypot(cx, cy);
      const depth = r - len - Math.min(Math.max(qx, qy), 0);
      const k = 1 - Math.min(Math.max(depth, 0) / rim, 1);
      const slope = k * k * k;
      const nx = len ? (cx / len) * Math.sign(px) : qx > qy ? Math.sign(px) : 0;
      const ny = len ? (cy / len) * Math.sign(py) : qx > qy ? 0 : Math.sign(py);
      const i = (y * w + x) * 4;
      img.data[i] = 128 - nx * slope * 127;
      img.data[i + 1] = 128 - ny * slope * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/**
 * Liquid glass for bars that float over the page itself, where the background
 * shader cannot reach. Chromium lets an SVG filter work on the live backdrop, so
 * there the rim truly bends the page and splits its colours; elsewhere, and on
 * phones, the page is softened instead. Fills its positioned parent.
 */
export default function LiquidGlass() {
  const id = `glass${useId().replace(/\W/g, "")}`;
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    if (!/Chrome\//.test(navigator.userAgent) || !matchMedia("(min-width: 768px)").matches) return;
    const filter = el.querySelector("filter")!;
    const image = el.querySelector("feImage")!;
    const pane = el.querySelector<HTMLElement>("[data-pane]")!;
    let was = "";
    const fit = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (!w || !h || was === `${w} ${h}`) return;
      was = `${w} ${h}`;
      for (const n of [filter, image]) {
        n.setAttribute("width", String(w));
        n.setAttribute("height", String(h));
      }
      image.setAttribute("href", lensMap(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || h / 2));
      pane.style.backdropFilter = `url(#${id}) saturate(1.35) brightness(0.8)`;
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [id]);
  return (
    <div ref={root} aria-hidden className={s.glass}>
      <svg width="0" height="0" className="absolute">
        <filter id={id} x="0" y="0" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="soft" />
          {/* red and blue bend by different amounts; green is shared between them, so two passes give the whole spectrum */}
          <feDisplacementMap in="soft" in2="map" scale={BEND * 1.72} xChannelSelector="R" yChannelSelector="G" />
          <feColorMatrix values="1 0 0 0 0  0 0.5 0 0 0  0 0 0 0 0  0 0 0 1 0" result="warm" />
          <feDisplacementMap in="soft" in2="map" scale={BEND * 2.3} xChannelSelector="R" yChannelSelector="G" />
          <feColorMatrix values="0 0 0 0 0  0 0.5 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cool" />
          <feComposite in="warm" in2="cool" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
        </filter>
      </svg>
      <div data-pane className={s.pane} />
      <div className={s.shine} />
    </div>
  );
}
