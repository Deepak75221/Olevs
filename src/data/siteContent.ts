import type { ChapterStill } from './media';

/**
 * All copy lives here. Product statements are limited to what the supplied
 * assets show or label (the exploded-view reference names each component).
 * No ratings, calibres or water-resistance figures were supplied, so none are
 * claimed.
 */

export type ChapterId =
  | 'hero'
  | 'dial'
  | 'craftsmanship'
  | 'movement'
  | 'materials'
  | 'durability'
  | 'discover';

export interface Chapter {
  id: ChapterId;
  number: string;
  /** Short name used by the chapter rail and mobile menu. */
  name: string;
  still: ChapterStill;
  /** Section height in viewport units: the scroll length of the chapter. */
  length: number;
  /** Where in the chapter (0..1) navigation should land. */
  anchorAt: number;
}

export const chapters: Chapter[] = [
  { id: 'hero', number: '01', name: 'Time', still: 'hero', length: 190, anchorAt: 0 },
  { id: 'dial', number: '02', name: 'The dial', still: 'dial', length: 240, anchorAt: 0.35 },
  { id: 'craftsmanship', number: '03', name: 'Architecture', still: 'architecture', length: 560, anchorAt: 0.42 },
  { id: 'movement', number: '04', name: 'Movement', still: 'movement', length: 230, anchorAt: 0.3 },
  { id: 'materials', number: '05', name: 'Case and bracelet', still: 'case', length: 240, anchorAt: 0.3 },
  { id: 'durability', number: '06', name: 'Durability', still: 'durability', length: 220, anchorAt: 0.3 },
  { id: 'discover', number: '07', name: 'Discover', still: 'final', length: 170, anchorAt: 1 },
];

export const navigation: { label: string; target: ChapterId }[] = [
  { label: 'Craftsmanship', target: 'craftsmanship' },
  { label: 'Movement', target: 'movement' },
  { label: 'Materials', target: 'materials' },
  { label: 'Discover', target: 'discover' },
];

export const hero = {
  label: 'The mechanical skeleton watch',
  headline: ['Time', 'Beyond', 'Limits'],
  support: ['Precision engineering.', 'Crafted for every moment.'],
  stillAlt: 'The OLEVS watch, black steel with a gold bezel, resting on dark wet rock under blue light.',
};

export const dial = {
  title: ['A closer', 'look'],
  statement: ['Precision,', 'made visible.'],
  body: 'The skeleton dial opens the watch to the light. Gold wheels turn beneath black sub-dials and gold-toned hands.',
  details: [
    { term: 'Dial', detail: 'Skeleton, gold-toned' },
    { term: 'Sub-dials', detail: 'Moon phase and date' },
    { term: 'Accents', detail: 'Blue screws' },
    { term: 'Hands', detail: 'Gold-toned, faceted' },
  ],
  loupeAlt: 'Magnified detail: the open-heart balance with red jewels and a blue screw.',
  stillAlt: 'Macro view of the skeleton dial, moon-phase sub-dial and gold hands.',
};

export interface Part {
  id: string;
  number: string;
  name: string;
  note: string;
}

export const architecture = {
  title: ['Engineered', 'to perfection'],
  statement: ['Seven parts.', 'One architecture.'],
  intro: 'Scroll to separate the watch, layer by layer, from crystal to bracelet.',
  assemblyLabel:
    'Exploded view of the OLEVS watch, from front to back: crystal, bezel, dial, movement, case, back cover and bracelet.',
  parts: [
    { id: 'crystal', number: '01', name: 'Sapphire-coated crystal', note: 'Clear cover over the dial.' },
    { id: 'bezel', number: '02', name: 'Bezel', note: 'Frames and holds the crystal.' },
    { id: 'dial', number: '03', name: 'Dial with 3D index', note: 'Skeleton cut-outs, applied markers.' },
    { id: 'movement', number: '04', name: 'Precision movement', note: 'Gold wheels and bridges at the core.' },
    { id: 'case', number: '05', name: 'Stainless steel case', note: 'Houses the movement and crown.' },
    { id: 'back', number: '06', name: 'Back cover', note: 'Seals the movement from behind.' },
    { id: 'bracelet', number: '07', name: 'Stainless steel bracelet', note: 'Linked steel, fitted to the case.' },
  ] satisfies Part[],
  focusPart: 'movement',
  stillAlt: 'The crystal lifting away from the case, revealing the movement inside.',
};

export const movement = {
  title: ['The heart', 'in motion'],
  statement: ['Nothing hidden.', 'Everything in motion.'],
  stillAlt: 'Extreme macro of the movement: gold wheels, steel bridges and red jewels.',
};

export const materials = {
  title: ['Built', 'to last'],
  statement: ['Built in steel.', 'Refined by light.'],
  specs: [
    { term: 'Case', detail: 'Stainless steel' },
    { term: 'Bezel', detail: 'Gold-toned, notched edge' },
    { term: 'Bracelet', detail: 'Stainless steel links' },
    { term: 'Crystal', detail: 'Sapphire-coated' },
  ],
  stillAlt: 'Side profile of the case: the notched gold bezel, crown and black steel bracelet.',
};

export const durability = {
  title: ['Made for', 'real life'],
  statement: ['Water. Weather.', 'Every day.'],
  stillAlt: 'The watch standing in shallow water, a splash rising around the case.',
};

export const discover = {
  wordmark: 'OLEVS',
  tagline: 'Precision in every moment',
  cta: 'Discover the watch',
  /**
   * TODO: replace with the exact product page URL before launch.
   * Points at the brand home page so the button is never a dead link.
   */
  ctaHref: 'https://www.olevs.com/',
  stillAlt: 'The complete OLEVS watch, front on, in still blue water.',
};
