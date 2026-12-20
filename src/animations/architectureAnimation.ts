import { gsap } from './gsap';
import { chapterTimeline, fadeUp, revealLines, withMotion } from './motion';

/**
 * Inside architecture.
 *
 * The seven layers rest at their positions in the source drawing. The
 * timeline (pinned progress p, same scale as the film track):
 *
 *   0.00–0.17  film: the crystal lifts off the real case
 *   0.17–0.30  film dims; the layers appear compressed into one body
 *   0.30–0.70  parts separate in build order, crystal → bracelet
 *   0.72–0.80  everything but the movement recedes; the movement grows
 *   0.82–0.95  the watch recombines and dissolves into the movement macro
 *
 * Wide screens see the whole drawing, labelled like a technical plate.
 * Narrow screens follow each part with a camera pan and one caption.
 */

const COMPRESS_TO = 0.6; // fraction across the drawing where the body sits
const COMPRESS = 0.8;
const SEPARATE_START = 0.3;
const SEPARATE_STEP = 0.057;
const SEPARATE_SPAN = 0.1;

export function createArchitectureAnimation(section: HTMLElement): () => void {
  return withMotion(({ wide }) => {
    const { tl, at } = chapterTimeline(section);
    const assembly = section.querySelector<HTMLElement>('[data-assembly]')!;
    const camera = section.querySelector<HTMLElement>('[data-camera]')!;
    const parts = gsap.utils.toArray<HTMLElement>('[data-part]', section);
    const labels = gsap.utils.toArray<HTMLElement>('[data-part-label]', section);
    const captions = gsap.utils.toArray<HTMLElement>('[data-caption]', section);
    const centers = parts.map((p) => Number(p.dataset.center));
    const focus = parts.findIndex((p) => p.dataset.focus === 'true');
    const spread = wide ? 0.12 : 0.34;

    const W = () => assembly.offsetWidth;
    const compX = (c: number) => (COMPRESS_TO - c) * COMPRESS * W();
    const spreadX = (c: number) => (c - 0.5) * spread * W();
    /** Camera offset that brings drawing fraction f to the screen centre. */
    const camTo = (f: number) => (wide ? 0 : (0.5 - f) * W());
    const spreadCenter = (c: number) => c + (c - 0.5) * spread;
    const dur = (p: number) => at(p) - at(0);

    // Title and copy.
    revealLines(tl, section.querySelector('[data-title]')!, 45, 40);
    fadeUp(tl, section.querySelectorAll('[data-reveal]'), 70, 24);
    // The intro gives way to the statement once the parts start to separate.
    tl.to(section.querySelector('[data-intro]'), { autoAlpha: 0, duration: dur(0.04) }, at(0.42));
    tl.fromTo(section.querySelector('[data-statement]'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: dur(0.06), ease: 'power2.out' }, at(0.46));

    gsap.set(assembly, { transformOrigin: `${(centers[focus] ?? 0.5) * 100}% 50%` });

    // Assembled body appears from the film.
    tl.fromTo(assembly, { autoAlpha: 0, scale: 0.88 }, { autoAlpha: 1, scale: 1, duration: dur(0.13), ease: 'power2.out' }, at(0.17));
    parts.forEach((part, i) => {
      gsap.set(part, { x: compX(centers[i]!), zIndex: parts.length - i });
    });
    tl.fromTo(camera, { x: () => camTo(COMPRESS_TO) }, { x: () => camTo(COMPRESS_TO), duration: 1 }, at(0.17));
    gsap.set(labels.map((l) => l.querySelector('[data-leader]')), { scaleY: 0 });
    gsap.set(labels.map((l) => l.querySelector('[data-label-text]')), { autoAlpha: 0 });
    gsap.set(captions, { autoAlpha: 0 });

    // Separation in build order.
    parts.forEach((part, i) => {
      const c = centers[i]!;
      const start = at(SEPARATE_START + i * SEPARATE_STEP);
      const span = dur(SEPARATE_SPAN);
      tl.fromTo(part, { x: () => compX(c) }, { x: () => spreadX(c), duration: span, ease: 'power3.inOut' }, start);
      tl.fromTo(part, { scale: 1.06 }, { scale: 1, duration: span, ease: 'power2.out' }, start);
      if (!wide) {
        tl.to(camera, { x: () => camTo(spreadCenter(c)), duration: span, ease: 'power2.inOut' }, start);
      }

      const label = labels[i];
      if (label) {
        tl.to(label.querySelector('[data-leader]'), { scaleY: 1, duration: span * 0.5, ease: 'power2.out' }, start + span * 0.55);
        tl.to(label.querySelector('[data-label-text]'), { autoAlpha: 1, duration: span * 0.5 }, start + span * 0.6);
        // The part being separated is named in gold, then returns to bone.
        tl.fromTo(label.querySelector('[data-label-name]'), { color: '#d8a84e' }, { color: '#f5f1e8', duration: span * 0.6 }, start + span * 1.1);
      }

      const caption = captions[i];
      if (caption) {
        tl.fromTo(caption, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: span * 0.3 }, start + span * 0.3);
        // Out before the next caption comes in: never two at once.
        if (i !== focus) tl.to(caption, { autoAlpha: 0, y: -12, duration: span * 0.2 }, at(SEPARATE_START + (i + 1) * SEPARATE_STEP) + span * 0.05);
      }
    });

    // Focus: the movement becomes the subject.
    const focusAt = at(0.72);
    const others = parts.filter((_, i) => i !== focus);
    const otherLabels = labels.filter((_, i) => i !== focus);
    const focusCaption = captions[focus];
    if (focusCaption) {
      // Movement caption returns after the bracelet's.
      tl.to(captions[parts.length - 1] ?? [], { autoAlpha: 0, duration: dur(0.02) }, focusAt);
      tl.to(focusCaption, { autoAlpha: 1, y: 0, duration: dur(0.03) }, focusAt + dur(0.01));
    }
    tl.to(others, { opacity: 0.2, duration: dur(0.06), ease: 'power2.inOut' }, focusAt)
      .to(otherLabels, { opacity: 0.25, duration: dur(0.06) }, focusAt)
      .to(parts[focus]!, { scale: wide ? 1.16 : 1.22, duration: dur(0.08), ease: 'power2.inOut' }, focusAt)
      .to(labels[focus]?.querySelector('[data-label-name]') ?? [], { color: '#d8a84e', duration: dur(0.03) }, focusAt);
    if (!wide) tl.to(camera, { x: () => camTo(spreadCenter(centers[focus]!)), duration: dur(0.06), ease: 'power2.inOut' }, focusAt);

    // Recombine, then dissolve into the movement macro on film.
    const back = at(0.82);
    parts.forEach((part, i) => {
      const c = centers[i]!;
      tl.to(part, { x: () => compX(c), opacity: 1, duration: dur(0.1), ease: 'power3.inOut' }, back);
    });
    tl.to(labels, { autoAlpha: 0, duration: dur(0.04) }, back)
      .to(focusCaption ?? [], { autoAlpha: 0, duration: dur(0.04) }, back + dur(0.06))
      .to(camera, { x: () => camTo(COMPRESS_TO), duration: dur(0.1), ease: 'power3.inOut' }, back)
      .to(assembly, { scale: 1.35, autoAlpha: 0, duration: dur(0.1), ease: 'power2.in' }, at(0.88))
      .to(section.querySelector('[data-statement]'), { autoAlpha: 0, duration: dur(0.05) }, at(0.86));
  });
}
