import { useRef } from 'react';
import { Chapter } from '../components/Chapter';
import { EditorialHeading } from '../components/EditorialHeading';
import { SectionNumber } from '../components/SectionNumber';
import { createDurabilityAnimation } from '../animations/sectionAnimations';
import { chapters, durability } from '../data/siteContent';
import { useGsap } from '../hooks/useGsap';

export function DurabilitySection({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const chapter = chapters[5]!;
  useGsap(ref, (root) => (reducedMotion ? undefined : createDurabilityAnimation(root.closest('section')!)), [reducedMotion]);

  return (
    <Chapter chapter={chapter} labelledBy="durability-title" stillAlt={durability.stillAlt} reducedMotion={reducedMotion} flip>
      <div ref={ref} className="flex h-full flex-col justify-end wide:justify-center">
        <div className="flex flex-col gap-6 wide:w-[42%] wide:gap-10">
          <SectionNumber number={chapter.number} label={chapter.name} />
          <div data-title>
            <EditorialHeading id="durability-title" lines={durability.title} />
          </div>
          <p className="t-statement text-bone" data-reveal>
            {durability.statement.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
