import { useRef } from 'react';
import { Chapter } from '../components/Chapter';
import { EditorialHeading } from '../components/EditorialHeading';
import { SectionNumber } from '../components/SectionNumber';
import { createMaterialsAnimation } from '../animations/sectionAnimations';
import { chapters, materials } from '../data/siteContent';
import { useGsap } from '../hooks/useGsap';

export function CaseSection({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const chapter = chapters[4]!;
  useGsap(ref, (root) => (reducedMotion ? undefined : createMaterialsAnimation(root.closest('section')!)), [reducedMotion]);

  return (
    <Chapter chapter={chapter} labelledBy="materials-title" stillAlt={materials.stillAlt} reducedMotion={reducedMotion}>
      <div ref={ref} className="flex h-full flex-col justify-end wide:grid wide:grid-cols-12 wide:gap-x-[var(--gutter)]">
        <div className="flex flex-col gap-6 wide:col-span-5 wide:col-start-8 wide:justify-center wide:gap-10">
          <SectionNumber number={chapter.number} label={chapter.name} />
          <div data-title>
            <EditorialHeading id="materials-title" lines={materials.title} />
          </div>
          <p className="t-statement text-bone" data-reveal>
            {materials.statement.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </p>
          <dl>
            {materials.specs.map((s) => (
              <div key={s.term} className="spec !py-[0.7rem]">
                <dt className="t-label">{s.term}</dt>
                <dd className="text-[0.8125rem] text-bone/85">{s.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Chapter>
  );
}
