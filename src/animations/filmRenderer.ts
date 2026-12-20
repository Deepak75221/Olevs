import type { FilmState } from '../data/filmTimeline';
import type { FrameSequence } from './frameSequence';

const ASPECT = 9 / 16; // source frames are 720×1280
const INK: [number, number, number] = [5, 5, 5];
const ABYSS: [number, number, number] = [7, 21, 37];
const MAX_DPR = 1.5; // source frames are 720px wide; more pixels add cost, not detail

export type FilmLayout = 'wide' | 'narrow';

const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

export function toneFor(blue: number): string {
  const t = Math.min(1, Math.max(0, blue));
  return `rgb(${mix(INK[0], ABYSS[0], t)},${mix(INK[1], ABYSS[1], t)},${mix(INK[2], ABYSS[2], t)})`;
}

function rgba(rgb: string, a: number): string {
  return rgb.replace('rgb(', 'rgba(').replace(')', `,${a})`);
}

export class FilmRenderer {
  private readonly ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;

  constructor(private readonly canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
  }

  resize(): boolean {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    if (w === this.width && h === this.height && dpr === this.dpr) return false;
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingQuality = 'high';
    return true;
  }

  draw(s: FilmState, seq: FrameSequence, layout: FilmLayout): void {
    const { ctx, width: vw, height: vh } = this;
    if (!vw || !vh) return;
    const tone = toneFor(s.blue);

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, vw, vh);

    // Frame geometry: place the source focal point (fx, fy) at screen (x, cy).
    const base = layout === 'wide' ? vh : Math.max(vh, vw / ASPECT);
    const H = base * s.zoom;
    const W = H * ASPECT;
    const px = s.x * vw;
    const py = s.cy * vh;
    const left = px - s.fx * W;
    const top = py - s.fy * H;

    // Cross-dissolve between the two nearest available frames.
    const step = seq.step;
    const a = Math.floor(s.frame / step) * step;
    const t = (s.frame - a) / step;
    const imgA = seq.get(a) ?? seq.nearest(s.frame);
    const imgB = t > 0.02 ? seq.get(a + step) : null;

    if (imgA && s.alpha > 0.001) {
      ctx.save();
      if (s.rot) {
        ctx.translate(px, py);
        ctx.rotate((s.rot * Math.PI) / 180);
        ctx.translate(-px, -py);
      }
      ctx.globalAlpha = s.alpha;
      ctx.drawImage(imgA, left, top, W, H);
      if (imgB) {
        ctx.globalAlpha = s.alpha * t;
        ctx.drawImage(imgB, left, top, W, H);
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      if (s.sheen >= 0 && s.sheen <= 1) this.drawSheen(s.sheen, left, top, W, H);
      if (layout === 'wide') this.featherEdges(tone, left, top, W, H);
    }

    this.drawScrims(tone, s.scrimTop, s.scrimBottom);
  }

  /** A narrow band of light travelling across polished steel. */
  private drawSheen(p: number, left: number, top: number, W: number, H: number): void {
    const { ctx } = this;
    const eased = p * p * (3 - 2 * p);
    const cx = left + W * (-0.35 + eased * 1.7);
    const band = W * 0.22;
    const g = ctx.createLinearGradient(cx - band, top + H * 0.2, cx + band, top + H * 0.05);
    g.addColorStop(0, 'rgba(255,248,232,0)');
    g.addColorStop(0.5, 'rgba(255,248,232,0.34)');
    g.addColorStop(1, 'rgba(255,248,232,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = g;
    const x0 = Math.max(0, left);
    const y0 = Math.max(0, top);
    ctx.fillRect(x0, y0, Math.min(this.width, left + W) - x0, Math.min(this.height, top + H) - y0);
    ctx.restore();
  }

  /** Dissolve the portrait frame's edges into the page so it reads as light, not a box. */
  private featherEdges(tone: string, left: number, top: number, W: number, H: number): void {
    const { ctx, width: vw, height: vh } = this;
    const f = W * 0.24;
    const solid = rgba(tone, 1);
    const clear = rgba(tone, 0);

    if (left > -f) {
      const g = ctx.createLinearGradient(left, 0, left + f, 0);
      g.addColorStop(0, solid);
      g.addColorStop(1, clear);
      ctx.fillStyle = g;
      ctx.fillRect(left - 1, 0, f + 1, vh);
    }
    const right = left + W;
    if (right < vw + f) {
      const g = ctx.createLinearGradient(right - f, 0, right, 0);
      g.addColorStop(0, clear);
      g.addColorStop(1, solid);
      ctx.fillStyle = g;
      ctx.fillRect(right - f, 0, f + 1, vh);
    }
    const fv = H * 0.12;
    if (top > -fv) {
      const g = ctx.createLinearGradient(0, top, 0, top + fv);
      g.addColorStop(0, solid);
      g.addColorStop(1, clear);
      ctx.fillStyle = g;
      ctx.fillRect(0, top - 1, vw, fv + 1);
    }
    const bottom = top + H;
    if (bottom < vh + fv) {
      const g = ctx.createLinearGradient(0, bottom - fv, 0, bottom);
      g.addColorStop(0, clear);
      g.addColorStop(1, solid);
      ctx.fillStyle = g;
      ctx.fillRect(0, bottom - fv, vw, fv + 1);
    }
  }

  private drawScrims(tone: string, topAmt: number, bottomAmt: number): void {
    const { ctx, width: vw, height: vh } = this;
    if (topAmt > 0.01) {
      const h = vh * 0.42;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, rgba(tone, 0.92 * topAmt));
      g.addColorStop(1, rgba(tone, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, vw, h);
    }
    if (bottomAmt > 0.01) {
      const h = vh * 0.55;
      const g = ctx.createLinearGradient(0, vh - h, 0, vh);
      g.addColorStop(0, rgba(tone, 0));
      g.addColorStop(0.55, rgba(tone, 0.7 * bottomAmt));
      g.addColorStop(1, rgba(tone, 0.96 * bottomAmt));
      ctx.fillStyle = g;
      ctx.fillRect(0, vh - h, vw, h);
    }
  }
}
