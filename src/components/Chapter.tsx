import type { CSSProperties, ReactNode } from 'react';
import { stillUrl } from '../data/media';
import type { Chapter as ChapterData } from '../data/siteContent';

interface Props {
  chapter: ChapterData;
  labelledBy: string;
  stillAlt: string;
  reducedMotion: boolean;
  /** Reduced-motion still sits on the left on wide screens. */
  flip?: boolean;
  /** The chapter has its own static visual (the exploded drawing). */
  hideStill?: boolean;
  stageClassName?: string;
  children: ReactNode;
}

/** A chapter: tall scroll section + sticky stage. See styles/chapter.css. */
export function Chapter({ chapter, labelledBy, stillAlt, reducedMotion, flip, hideStill, stageClassName = '', children }: Props) {
  return (
    <section
      id={chapter.id}
      className={`chapter ${flip ? 'chapter--flip' : ''}`}
      style={{ '--chapter-length': chapter.length } as CSSProperties}
      data-chapter
      data-length={chapter.length}
      aria-labelledby={labelledBy}
    >
      <div className={`chapter__stage ${stageClassName}`} data-stage>
        {reducedMotion && !hideStill && (
          <img
            className="chapter__still"
            src={stillUrl(chapter.still)}
            alt={stillAlt}
            loading={chapter.id === 'hero' ? 'eager' : 'lazy'}
            decoding="async"
          />
        )}
        {!reducedMotion && <p className="sr-only">{stillAlt}</p>}
        {children}
      </div>
    </section>
  );
}
