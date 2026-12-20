import manifest from './media.generated.json';

/** Paths into /public/media, produced by scripts/prepare-assets.py. */
export const SOURCE_FRAMES = 240; // video 01: 10 s at 24 fps

export const filmSequences = {
  wide: {
    step: manifest.desktop.step,
    url: (i: number) => `/media/film/d/${String(i).padStart(4, '0')}.webp`,
  },
  narrow: {
    step: manifest.mobile.step,
    url: (i: number) => `/media/film/m/${String(i).padStart(4, '0')}.webp`,
  },
} as const;

export type ChapterStill =
  | 'hero'
  | 'dial'
  | 'architecture'
  | 'movement'
  | 'case'
  | 'durability'
  | 'final';

export const stillUrl = (name: ChapterStill) => `/media/stills/${name}.webp`;

export const explodedLayout = manifest.exploded;
export const explodedUrl = (id: string) => `/media/exploded/${id}.webp`;
export const loupeUrl = '/media/loupe-balance.webp';
