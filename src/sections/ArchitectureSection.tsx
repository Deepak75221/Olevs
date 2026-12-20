import { useRef, type CSSProperties } from 'react';
import { Chapter } from '../components/Chapter';
import { EditorialHeading } from '../components/EditorialHeading';
import { SectionNumber } from '../components/SectionNumber';
import { createArchitectureAnimation } from '../animations/architectureAnimation';
import { explodedLayout, explodedUrl } from '../data/media';
import { architecture, chapters } from '../data/siteContent';
import { useGsap } from '../hooks/useGsap';

const layout = new Map(explodedLayout.parts.map((p) => [p.id, p]));
const bandRatio = explodedLayout.band.w / explodedLayout.band.h;

export function ArchitectureSection({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const chapter = chapters[2]!;

  useGsap(ref, (root) => (reducedMotion ? undefined : createArchitectureAnimation(root.closest('section')!)), [reducedMotion]);

  return (
    <Chapter chapter={chapter} labelledBy="arch-title" stillAlt={architecture.stillAlt} reducedMotion={reducedMotion} hideStill>
      <div ref={ref} className="flex h-full flex-col justify-between gap-4">
        <header className="flex flex-col gap-5 wide:flex-row wide:items-end wide:justify-between">
          <div className="flex flex-col gap-5 wide:gap-7">
            <SectionNumber number={chapter.number} label={chapter.name} />
            <div data-title>
              <EditorialHeading id="arch-title" lines={architecture.title} />
            </div>
          </div>
          <div className="relative wide:mb-2 wide:w-[clamp(17rem,24vw,24rem)] wide:shrink-0">
            <p className="t-body hidden wide:block" data-reveal data-intro>
              {architecture.intro}
            </p>
            <p className="t-statement text-bone mt-1 wide:absolute wide:right-0 wide:bottom-0 wide:mt-0 wide:whitespace-nowrap wide:text-right" data-statement>
              {architecture.statement.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </p>
          </div>
        </header>

        {/* Accessible description of the drawing; the visual labels repeat it. */}
        <ol className="sr-only motion-reduce:not-sr-only motion-reduce:order-last motion-reduce:grid motion-reduce:grid-cols-2 motion-reduce:gap-x-5 motion-reduce:gap-y-3 wide:motion-reduce:sr-only">
          {architecture.parts.map((p) => (
            <li key={p.id} className="text-[0.8125rem] text-bone/85">
              <span className="t-index mr-2">{p.number}</span>
              {p.name}
              <span className="sr-only">: {p.note}</span>
            </li>
          ))}
        </ol>

        <div className="arch__camera flex-1 items-center wide:pb-[clamp(4rem,10svh,6.5rem)]" data-camera>
          <div
            className="arch__assembly"
            style={{ '--band-ratio': bandRatio } as CSSProperties}
            data-assembly
            role="img"
            aria-label={architecture.assemblyLabel}
          >
            <div className="arch__glow" aria-hidden="true" />
            {architecture.parts.map((part, i) => {
              const geo = layout.get(part.id);
              if (!geo) return null;
              const long = i % 2 === 1;
              return (
                <div
                  key={part.id}
                  className="arch__part"
                  style={{ left: `${geo.left * 100}%`, width: `${geo.width * 100}%` }}
                  data-part
                  data-center={geo.center}
                  data-focus={part.id === architecture.focusPart}
                >
                  <img src={explodedUrl(part.id)} alt="" loading="lazy" decoding="async" draggable={false} />
                  <div
                    className={`arch__label ${long ? 'arch__label--long' : ''}`}
                    style={{ left: `${((geo.center - geo.left) / geo.width) * 100}%` }}
                    data-part-label
                    aria-hidden="true"
                  >
                    <span className="arch__leader" data-leader />
                    <span className="flex flex-col items-center gap-1" data-label-text>
                      <span className="t-index text-[0.75rem]">{part.number}</span>
                      <span className="arch__label-name" data-label-name>
                        {part.name}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="wide:hidden">
          <div className="arch__caption" aria-hidden="true">
            {architecture.parts.map((p) => (
              <div key={p.id} className="arch__caption-item" data-caption>
                <p className="flex items-baseline gap-3">
                  <span className="t-index">{p.number}</span>
                  <span className="text-[0.8125rem] font-semibold uppercase tracking-[0.16em]">{p.name}</span>
                </p>
                <p className="t-body mt-1">{p.note}</p>
              </div>
            ))}
          </div>
        </footer>
      </div>
    </Chapter>
  );
}
