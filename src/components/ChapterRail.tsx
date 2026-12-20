import type { MouseEvent } from 'react';
import { scrollToChapter } from '../animations/navigation';
import { chapters, type ChapterId } from '../data/siteContent';
import { useLenis } from '../hooks/useLenis';

/** Desktop side index of the seven chapters. Active state is set by trackActiveChapter(). */
export function ChapterRail() {
  const lenis = useLenis();
  const go = (id: ChapterId) => (e: MouseEvent) => {
    e.preventDefault();
    scrollToChapter(id, lenis);
  };
  return (
    <nav className="rail" aria-label="Chapter index" data-rail>
      {chapters.map((c) => (
        <a
          key={c.id}
          href={`#${c.id}`}
          onClick={go(c.id)}
          className="rail__item"
          data-chapter-link={c.id}
          aria-current={c.id === 'hero' ? 'true' : 'false'}
        >
          <span className="rail__tick" aria-hidden="true" />
          <span>{c.number}</span>
          <span className="sr-only">{c.name}</span>
        </a>
      ))}
    </nav>
  );
}
