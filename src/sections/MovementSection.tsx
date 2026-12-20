import { useRef } from 'react';
import { Chapter } from '../components/Chapter';
import { EditorialHeading } from '../components/EditorialHeading';
import { SectionNumber } from '../components/SectionNumber';
import { createMovementAnimation } from '../animations/sectionAnimations';
import { chapters, movement } from '../data/siteContent';
import { useGsap } from '../hooks/useGsap';

/** The mechanism is the hero; type stays at the edges of the frame. */
export function MovementSection({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const chapter = chapters[3]!;
  useGsap(ref, (root) => (reducedMotion ? undefined : createMovementAnimation(root.closest('section')!)), [reducedMotion]);

  return (
    <Chapter chapter={chapter} labelledBy="movement-title" stillAlt={movement.stillAlt} reducedMotion={reducedMotion}>
      <div ref={ref} className="flex h-full flex-col justify-end gap-6 wide:flex-row wide:items-end wide:justify-between">
        <div className="flex flex-col gap-5 wide:gap-7">
          <SectionNumber number={chapter.number} label={chapter.name} />
          <div data-title>
            <EditorialHeading id="movement-title" lines={movement.title} />
          </div>
        </div>
        <p className="t-statement text-bone/90 wide:text-right" data-reveal data-statement>
          {movement.statement.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </p>
      </div>
    </Chapter>
  );
}
