import { useRef } from 'react';
import { Chapter } from '../components/Chapter';
import { MagneticButton } from '../components/MagneticButton';
import { createFinalAnimation } from '../animations/sectionAnimations';
import { scrollToChapter } from '../animations/navigation';
import { chapters, discover } from '../data/siteContent';
import { useGsap } from '../hooks/useGsap';
import { useLenis } from '../hooks/useLenis';

/** Return to the complete watch. Calm, centred, nothing extra. */
export function FinalHeroSection({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const chapter = chapters[6]!;
  useGsap(ref, (root) => (reducedMotion ? undefined : createFinalAnimation(root.closest('section')!)), [reducedMotion]);

  return (
    <Chapter chapter={chapter} labelledBy="final-title" stillAlt={discover.stillAlt} reducedMotion={reducedMotion}>
      <div ref={ref} className="flex h-full flex-col items-center justify-end text-center">
        <h2 id="final-title" className="flex flex-col items-center gap-4" tabIndex={-1}>
          <span
            className="font-display text-[clamp(3.4rem,1.6rem+11vw,6.5rem)] leading-none font-[460] tracking-[0.18em] mr-[-0.18em] wide:text-[clamp(5.5rem,1rem+7.6vw,11rem)]"
            data-wordmark
          >
            {discover.wordmark}
          </span>
          <span className="t-label text-bone/80" data-reveal>
            {discover.tagline}
          </span>
        </h2>
        <div className="mt-[clamp(1.75rem,4svh,3rem)]" data-reveal>
          <MagneticButton href={discover.ctaHref} external>
            {discover.cta}
          </MagneticButton>
        </div>

        <footer className="mt-[clamp(2rem,6svh,4.5rem)] flex w-full items-center justify-between border-t border-[var(--hairline)] pt-4" data-reveal>
          <p className="t-label">© OLEVS</p>
          <button type="button" className="t-label py-2 hover:text-bone" onClick={() => scrollToChapter('hero', lenis)}>
            Back to the beginning
          </button>
        </footer>
      </div>
    </Chapter>
  );
}
