import { useRef } from 'react';
import { Chapter } from '../components/Chapter';
import { EditorialHeading } from '../components/EditorialHeading';
import { ScrollIndicator } from '../components/ScrollIndicator';
import { createHeroScroll, playHeroIntro } from '../animations/heroAnimation';
import { chapters, hero } from '../data/siteContent';
import { useGsap } from '../hooks/useGsap';

export function HeroSection({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const chapter = chapters[0]!;

  useGsap(
    ref,
    (root) => {
      if (reducedMotion) return;
      const section = root.closest('section')!;
      const stopIntro = playHeroIntro(root);
      const stopScroll = createHeroScroll(section);
      return () => {
        stopIntro();
        stopScroll();
      };
    },
    [reducedMotion],
  );

  return (
    <Chapter chapter={chapter} labelledBy="hero-title" stillAlt={hero.stillAlt} reducedMotion={reducedMotion}>
      <div ref={ref} className="flex h-full flex-col justify-between">
        <div data-hero-label>
          <p className="flex items-center gap-3" data-reveal>
            <span className="t-index">{chapter.number}</span>
            <span className="rule rule--gold w-8 wide:w-12" aria-hidden="true" />
            <span className="t-label">{hero.label}</span>
          </p>
        </div>

        <div className="flex flex-col gap-8 wide:gap-0">
          <div data-headline>
            <EditorialHeading
              as="h1"
              id="hero-title"
              lines={hero.headline}
              className="t-display"
              indents={[0, 0.62, 0.18]}
            />
          </div>

          <div className="flex items-end justify-between gap-6 wide:mt-[6svh]">
            <div data-support>
              <p className="t-label leading-[1.9] text-bone/80" data-reveal>
                {hero.support.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
            </div>
            <div data-cue-wrap className="shrink-0 wide:mr-[30vw]">
              <ScrollIndicator />
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
