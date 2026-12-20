/**
 * Progressive image sequence for scroll scrubbing.
 *
 * Frames load coarse-to-fine (every 16th, then 8th, 4th, 2nd, all), so the
 * entire film can be scrubbed within the first few hundred kilobytes and fills
 * in detail as bandwidth allows. `nearest()` always returns the closest decoded
 * frame, so the canvas never shows a blank.
 */
export interface SequenceConfig {
  total: number;
  step: number;
  url: (index: number) => string;
  /** Stop refining at this stride (Save-Data / slow connections). */
  finestStride?: number;
  concurrency?: number;
  onFrame?: (index: number) => void;
}

export class FrameSequence {
  readonly step: number;
  private readonly images = new Map<number, HTMLImageElement>();
  private readonly queue: number[] = [];
  private active = 0;
  private disposed = false;
  private readonly cfg: Required<Omit<SequenceConfig, 'onFrame'>> & Pick<SequenceConfig, 'onFrame'>;

  constructor(cfg: SequenceConfig) {
    this.cfg = { concurrency: 6, finestStride: cfg.step, ...cfg };
    this.step = cfg.step;
    this.queue = this.buildOrder();
  }

  start(): void {
    this.pump();
  }

  dispose(): void {
    this.disposed = true;
    this.queue.length = 0;
    this.images.clear();
  }

  /** Index of the closest available source frame at or around `index`. */
  nearest(index: number): HTMLImageElement | null {
    const { total, step } = this.cfg;
    const base = Math.max(0, Math.min(total - 1, Math.round(index / step) * step));
    for (let d = 0; d < total; d += step) {
      const lo = this.images.get(base - d);
      if (lo) return lo;
      const hi = this.images.get(base + d);
      if (hi) return hi;
    }
    return null;
  }

  /** Exact frame if decoded, else null. */
  get(index: number): HTMLImageElement | null {
    return this.images.get(index) ?? null;
  }

  private buildOrder(): number[] {
    const { total, step, finestStride } = this.cfg;
    const seen = new Set<number>();
    const order: number[] = [];
    const strides = [16, 8, 4, 2, 1].map((s) => s * step).filter((s) => s >= finestStride);
    for (const stride of strides) {
      for (let i = 0; i < total; i += stride) {
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      }
    }
    const last = Math.floor((total - 1) / step) * step;
    if (!seen.has(last)) order.splice(1, 0, last);
    return order;
  }

  private pump(): void {
    while (!this.disposed && this.active < this.cfg.concurrency && this.queue.length) {
      const index = this.queue.shift()!;
      this.active++;
      void this.load(index).finally(() => {
        this.active--;
        this.pump();
      });
    }
  }

  private async load(index: number): Promise<void> {
    const img = new Image();
    img.decoding = 'async';
    if (index === 0) img.fetchPriority = 'high';
    img.src = this.cfg.url(index);
    try {
      await img.decode();
    } catch {
      return; // A missing frame is covered by nearest().
    }
    if (this.disposed) return;
    this.images.set(index, img);
    this.cfg.onFrame?.(index);
  }
}
