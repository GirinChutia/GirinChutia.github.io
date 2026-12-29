import type { Box, ObjectClass } from "./map-math";

/* Shared kit for the interactive figures: animation, pointer helpers and the illustrated street. */

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const f2 = (v: number) => v.toFixed(2);
export const f3 = (v: number) => v.toFixed(3);

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** A bag of numbers that glide to new values and redraw the figure on every frame. */
export class Glide<K extends string = string> {
  v: Record<K, number>;
  private raf = 0;
  private draw: () => void;
  constructor(initial: Record<K, number>, draw: () => void) {
    this.v = { ...initial };
    this.draw = draw;
  }
  set(next: Partial<Record<K, number>>) {
    this.stop();
    Object.assign(this.v, next);
    this.draw();
  }
  to(next: Partial<Record<K, number>>, ms = 450, linear = false): Promise<boolean> {
    this.stop();
    if (still() || ms <= 0) {
      this.set(next);
      return Promise.resolve(true);
    }
    const keys = Object.keys(next) as K[];
    const from = keys.map((k) => this.v[k]);
    const start = performance.now();
    return new Promise((done) => {
      const frame = (now: number) => {
        const t = clamp((now - start) / ms, 0, 1);
        const e = linear ? t : easeInOut(t);
        keys.forEach((k, i) => (this.v[k] = lerp(from[i], next[k] as number, e)));
        this.raf = t < 1 ? requestAnimationFrame(frame) : 0;
        this.draw();
        if (t >= 1) done(true);
      };
      this.raf = requestAnimationFrame(frame);
    });
  }
  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  get moving() {
    return this.raf !== 0;
  }
}

/** Runs once when at least 60% of the element is on screen. Skipped for readers who prefer less motion. */
export function onFirstView(el: Element, run: () => void) {
  if (still()) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      run();
    },
    { threshold: 0.6 },
  );
  io.observe(el);
}

export function onResize(el: Element, run: () => void) {
  let w = 0;
  new ResizeObserver(() => {
    if (el.clientWidth === w) return;
    w = el.clientWidth;
    run();
  }).observe(el);
}

export function svgPoint(svg: SVGSVGElement, e: PointerEvent): { x: number; y: number } {
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

/** Makes one SVG unit equal one screen pixel and picks a height that suits the width. */
export function fitChart(svg: SVGSVGElement, wide: number, narrow: number): { w: number; h: number } {
  const w = Math.round(svg.clientWidth) || 700;
  const h = Math.round(w * (w < 480 ? narrow : wide));
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  return { w, h };
}

/** SVG units per screen pixel, so labels keep the same readable size at any width. */
export function unit(svg: SVGSVGElement): number {
  const vb = svg.viewBox.baseVal.width;
  return vb / (svg.clientWidth || vb);
}

let ruler: CanvasRenderingContext2D | null = null;
export function textWidth(text: string, px: number): number {
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return text.length * px * 0.58;
  ruler.font = `600 ${px}px "Instrument Sans", sans-serif`;
  return ruler.measureText(text).width;
}

/* ---------- Boxes and labels ---------- */

export type Tone = "tp" | "fp" | "fn" | "gt" | "wait";
export const toneVar = (t: Tone) => `var(--bx-${t})`;
const n = (v: number) => v.toFixed(1);

export function text(
  x: number,
  y: number,
  s: string,
  u: number,
  o: { px?: number; anchor?: "start" | "middle" | "end"; fill?: string; weight?: number; op?: number } = {},
): string {
  return `<text x="${n(x)}" y="${n(y)}" font-size="${((o.px ?? 12.5) * u).toFixed(2)}" text-anchor="${o.anchor ?? "start"}" fill="${o.fill ?? "var(--muted)"}" font-weight="${o.weight ?? 400}" opacity="${o.op ?? 1}">${s}</text>`;
}

export function tag(
  x: number,
  y: number,
  s: string,
  tone: Tone,
  u: number,
  o: { below?: boolean; right?: number; maxX?: number; px?: number; op?: number } = {},
): string {
  const px = o.px ?? 12.5;
  const h = (px + 7) * u;
  const w = (textWidth(s, px) + 11) * u;
  let tx = o.right !== undefined ? o.right - w : x;
  if (o.maxX !== undefined) tx = Math.min(tx, o.maxX - w);
  tx = Math.max(0, tx);
  const ty = o.below ? y : Math.max(0, y - h);
  return (
    `<g opacity="${o.op ?? 1}"><rect x="${n(tx)}" y="${n(ty)}" width="${n(w)}" height="${n(h)}" rx="${n(2.5 * u)}" fill="${toneVar(tone)}"/>` +
    `<text x="${n(tx + w / 2)}" y="${n(ty + h / 2 + px * 0.35 * u)}" font-size="${(px * u).toFixed(2)}" text-anchor="middle" font-weight="600" fill="var(--bx-ink)">${s}</text></g>`
  );
}

export function frame(
  b: Box,
  tone: Tone,
  u: number,
  o: { dash?: boolean; fill?: number; op?: number; sw?: number } = {},
): string {
  const c = toneVar(tone);
  return `<rect x="${n(b.x)}" y="${n(b.y)}" width="${n(Math.max(0, b.w))}" height="${n(Math.max(0, b.h))}" rx="${n(2 * u)}" fill="${c}" fill-opacity="${o.fill ?? 0}" stroke="${c}" stroke-width="${((o.sw ?? 2.5) * u).toFixed(2)}" ${o.dash ? `stroke-dasharray="${n(6 * u)} ${n(4 * u)}"` : ""} opacity="${o.op ?? 1}"/>`;
}

/* ---------- The street ---------- */

const PAINT = ["#f1ede2", "#e5b549", "#7ba7dc", "#b9a7de", "#aeb6bf", "#5f7fa8"];

export function street(w: number, h: number, o: { edge?: number; lanes?: boolean; crosswalk?: number; trees?: boolean } = {}): string {
  const edge = o.edge ?? h * 0.13;
  const walk = edge * 0.42;
  const p: string[] = [
    `<rect width="${w}" height="${h}" fill="var(--st-grass)"/>`,
    `<rect y="${edge - walk}" width="${w}" height="${h - 2 * (edge - walk)}" fill="var(--st-walk)"/>`,
    `<rect y="${edge}" width="${w}" height="${h - 2 * edge}" fill="var(--st-road)"/>`,
    `<path d="M0 ${edge}H${w}M0 ${h - edge}H${w}" stroke="var(--st-curb)" stroke-width="2.5"/>`,
  ];
  let joints = "";
  for (let x = 22; x < w; x += 34) joints += `M${x} ${edge - walk}V${edge}M${x} ${h - edge}V${h - edge + walk}`;
  p.push(`<path d="${joints}" stroke="var(--st-curb)" stroke-width=".8" opacity=".55"/>`);
  if (o.lanes !== false) {
    p.push(`<path d="M10 ${h / 2}H${w}" stroke="var(--st-line)" stroke-width="3" stroke-dasharray="26 20" opacity=".75"/>`);
  }
  if (o.crosswalk !== undefined) {
    for (let y = edge + 8; y < h - edge - 8; y += 17) {
      p.push(`<rect x="${o.crosswalk}" y="${y}" width="36" height="9" fill="var(--st-line)" opacity=".85"/>`);
    }
  }
  if (o.trees !== false) {
    const r = (edge - walk) * 0.62;
    for (let i = 0, x = 26; x < w; x += 74 + ((i * 37) % 41), i++) {
      const top = i % 2 === 0;
      const y = top ? (edge - walk) * 0.42 : h - (edge - walk) * 0.42;
      const s = r * (0.85 + ((i * 13) % 5) * 0.08);
      p.push(
        `<circle cx="${x + 2}" cy="${y + 2}" r="${n(s)}" fill="#000" opacity=".16"/>`,
        `<circle cx="${x}" cy="${y}" r="${n(s)}" fill="var(--st-tree)"/>`,
        `<circle cx="${n(x - s * 0.25)}" cy="${n(y - s * 0.25)}" r="${n(s * 0.55)}" fill="var(--st-tree2)"/>`,
      );
    }
  }
  return p.join("");
}

/** Top-down car facing right, drawn to fill `b` exactly. */
export function car(b: Box, paint = 0, op = 1): string {
  const { x, y, w, h } = b;
  const c = PAINT[paint % PAINT.length];
  const X = (f: number) => n(x + w * f);
  const Y = (f: number) => n(y + h * f);
  const r = h * 0.26;
  const wheel = (fx: number, fy: number) =>
    `<rect x="${X(fx)}" y="${Y(fy)}" width="${n(w * 0.15)}" height="${n(h * 0.1)}" rx="${n(h * 0.03)}" fill="#15181c"/>`;
  return (
    `<g opacity="${op}"><rect x="${n(x + w * 0.02)}" y="${n(y + h * 0.1)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="#000" opacity=".24"/>` +
    wheel(0.14, 0) + wheel(0.7, 0) + wheel(0.14, 0.9) + wheel(0.7, 0.9) +
    `<path d="M${X(0.03)} ${Y(0.25)}Q${X(0.03)} ${Y(0.05)} ${X(0.13)} ${Y(0.04)}H${X(0.8)}Q${X(1)} ${Y(0.08)} ${X(1)} ${Y(0.3)}V${Y(0.7)}Q${X(1)} ${Y(0.92)} ${X(0.8)} ${Y(0.96)}H${X(0.13)}Q${X(0.03)} ${Y(0.95)} ${X(0.03)} ${Y(0.75)}Z" transform="translate(${n(-w * 0.015)} 0)" fill="${c}" stroke="#000" stroke-opacity=".28" stroke-width="${n(Math.max(0.5, h * 0.014))}"/>` +
    `<path d="M${X(0.6)} ${Y(0.14)}Q${X(0.72)} ${Y(0.18)} ${X(0.74)} ${Y(0.5)}Q${X(0.72)} ${Y(0.82)} ${X(0.6)} ${Y(0.86)}L${X(0.54)} ${Y(0.76)}V${Y(0.24)}Z" fill="#25313d"/>` +
    `<path d="M${X(0.19)} ${Y(0.16)}Q${X(0.14)} ${Y(0.5)} ${X(0.19)} ${Y(0.84)}L${X(0.27)} ${Y(0.76)}V${Y(0.24)}Z" fill="#25313d"/>` +
    `<path d="M${X(0.24)} ${Y(0.11)}H${X(0.56)}L${X(0.52)} ${Y(0.2)}H${X(0.29)}ZM${X(0.24)} ${Y(0.89)}H${X(0.56)}L${X(0.52)} ${Y(0.8)}H${X(0.29)}Z" fill="#25313d" opacity=".82"/>` +
    `<rect x="${X(0.28)}" y="${Y(0.23)}" width="${n(w * 0.25)}" height="${n(h * 0.54)}" rx="${n(h * 0.07)}" fill="#fff" opacity=".28"/>` +
    `<path d="M${X(0.78)} ${Y(0.24)}H${X(0.93)}M${X(0.78)} ${Y(0.76)}H${X(0.93)}" stroke="#000" stroke-opacity=".16" stroke-width="${n(Math.max(0.5, h * 0.016))}"/>` +
    `<path d="M${X(0.93)} ${Y(0.11)}L${X(0.98)} ${Y(0.26)}V${Y(0.32)}L${X(0.92)} ${Y(0.2)}ZM${X(0.93)} ${Y(0.89)}L${X(0.98)} ${Y(0.74)}V${Y(0.68)}L${X(0.92)} ${Y(0.8)}Z" fill="#fff6cf"/>` +
    `<path d="M${X(0.025)} ${Y(0.15)}h${n(w * 0.022)}v${n(h * 0.16)}h${n(-w * 0.022)}ZM${X(0.025)} ${Y(0.69)}h${n(w * 0.022)}v${n(h * 0.16)}h${n(-w * 0.022)}Z" fill="#a83a2e"/></g>`
  );
}

export function cyclist(b: Box): string {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const l = b.w * 0.94;
  const h = b.h * 0.94;
  return (
    `<g><ellipse cx="${n(cx + 2)}" cy="${n(cy + 3)}" rx="${n(l * 0.42)}" ry="${n(h * 0.3)}" fill="#000" opacity=".22"/>` +
    `<path d="M${n(cx - l / 2)} ${n(cy)}H${n(cx - l * 0.14)}M${n(cx + l * 0.14)} ${n(cy)}H${n(cx + l / 2)}" stroke="#15181c" stroke-width="${n(h * 0.1)}" stroke-linecap="round"/>` +
    `<path d="M${n(cx - l * 0.3)} ${n(cy)}H${n(cx + l * 0.3)}" stroke="#e5b549" stroke-width="${n(h * 0.06)}"/>` +
    `<path d="M${n(cx + l * 0.25)} ${n(cy - h * 0.42)}Q${n(cx + l * 0.2)} ${n(cy)} ${n(cx + l * 0.25)} ${n(cy + h * 0.42)}" stroke="#15181c" fill="none" stroke-width="${n(h * 0.07)}" stroke-linecap="round"/>` +
    `<path d="M${n(cx - l * 0.02)} ${n(cy - h * 0.3)}L${n(cx + l * 0.22)} ${n(cy - h * 0.36)}M${n(cx - l * 0.02)} ${n(cy + h * 0.3)}L${n(cx + l * 0.22)} ${n(cy + h * 0.36)}" stroke="#e8bf9d" stroke-width="${n(h * 0.12)}" stroke-linecap="round"/>` +
    `<ellipse cx="${n(cx - l * 0.07)}" cy="${n(cy)}" rx="${n(l * 0.14)}" ry="${n(h * 0.38)}" fill="#b9a7de"/>` +
    `<circle cx="${n(cx + l * 0.04)}" cy="${n(cy)}" r="${n(h * 0.2)}" fill="#f1ede2" stroke="#15181c" stroke-opacity=".5" stroke-width="1"/></g>`
  );
}

export function sign(b: Box): string {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const r = (Math.min(b.w, b.h) / 2) / Math.cos(Math.PI / 8);
  const oct = (q: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return `${n(cx + Math.cos(a) * q)},${n(cy + Math.sin(a) * q)}`;
    }).join(" ");
  return (
    `<g><polygon points="${oct(r)}" fill="#000" opacity=".2" transform="translate(${n(r * 0.08)} ${n(r * 0.12)})"/>` +
    `<polygon points="${oct(r)}" fill="#f6f3ea"/><polygon points="${oct(r * 0.86)}" fill="#2f66b5"/>` +
    `<path d="M${n(cx)} ${n(cy + r * 0.45)}V${n(cy - r * 0.4)}M${n(cx - r * 0.3)} ${n(cy - r * 0.1)}L${n(cx)} ${n(cy - r * 0.42)}L${n(cx + r * 0.3)} ${n(cy - r * 0.1)}" fill="none" stroke="#f6f3ea" stroke-width="${n(r * 0.18)}" stroke-linecap="round" stroke-linejoin="round"/></g>`
  );
}

export function thing(cls: ObjectClass, b: Box, paint = 0): string {
  return cls === "car" ? car(b, paint) : cls === "cyclist" ? cyclist(b) : sign(b);
}

/** Simplified car for scenes that hold a hundred of them. */
export function miniCar(b: Box, paint: number, op = 1): string {
  return `<g opacity="${op}"><rect x="${n(b.x)}" y="${n(b.y)}" width="${n(b.w)}" height="${n(b.h)}" rx="${n(b.h * 0.28)}" fill="${PAINT[paint % PAINT.length]}"/><path d="M${n(b.x + b.w * 0.56)} ${n(b.y + b.h * 0.16)}h${n(b.w * 0.14)}v${n(b.h * 0.68)}h${n(-b.w * 0.14)}zM${n(b.x + b.w * 0.17)} ${n(b.y + b.h * 0.16)}h${n(b.w * 0.09)}v${n(b.h * 0.68)}h${n(-b.w * 0.09)}z" fill="#25313d"/></g>`;
}
