import { useRef } from 'react';
import { Chapter } from '../components/Chapter';
import { EditorialHeading } from '../components/EditorialHeading';
import { SectionNumber } from '../components/SectionNumber';
import { createDialAnimation } from '../animations/sectionAnimations';
import { loupeUrl } from '../data/media';
import { chapters, dial } from '../data/siteContent';
import { useGsap } from '../hooks/useGsap';

export function DialSection({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const chapter = chapters[1]!;

  useGsap(ref, (root) => (reducedMotion ? undefined : createDialAnimation(root.closest('section')!)), [reducedMotion]);

  return (
    <Chapter chapter={chapter} labelledBy="dial-title" stillAlt={dial.stillAlt} reducedMotion={reducedMotion}>
      <div ref={ref} className="grid h-full grid-rows-[auto_1fr_auto] wide:grid-cols-12 wide:grid-rows-1 wide:gap-x-[var(--gutter)]">
        {/* Loupe: top-right on phones, at the film's edge on wide screens. */}
        <div className="row-start-1 flex justify-between wide:col-span-3 wide:col-start-5 wide:row-start-1 wide:items-end wide:pb-[8svh]">
          <SectionNumber number={chapter.number} label={chapter.name} className="wide:hidden" />
          <figure className="loupe w-[clamp(6.5rem,30vw,9rem)] wide:w-[clamp(12rem,17vw,17rem)]" data-loupe>
            <img src={loupeUrl} alt={dial.loupeAlt} loading="lazy" decoding="async" width={420} height={420} />
          </figure>
        </div>

        <div className="row-start-3 flex flex-col gap-6 wide:col-span-5 wide:col-start-8 wide:row-start-1 wide:justify-center wide:gap-10">
          <SectionNumber number={chapter.number} label={chapter.name} className="hidden wide:flex" />
          <div data-title>
            <EditorialHeading id="dial-title" lines={dial.title} />
          </div>
          <p className="t-statement text-bone" data-reveal>
            {dial.statement.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </p>
          <p className="t-body hidden wide:block" data-reveal>
            {dial.body}
          </p>
          <dl className="grid grid-cols-2 gap-x-5 short:hidden wide:block">
            {dial.details.map((d) => (
              <div key={d.term} className="spec !grid-cols-1 !gap-1 wide:!grid-cols-[minmax(6.5rem,auto)_1fr] wide:!gap-6">
                <dt className="t-label">{d.term}</dt>
                <dd className="text-[0.8125rem] text-bone/85">{d.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Chapter>
  );
}
