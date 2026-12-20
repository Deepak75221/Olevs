import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { scrollToChapter } from '../animations/navigation';
import { chapters, navigation, type ChapterId } from '../data/siteContent';
import { useLenis } from '../hooks/useLenis';

export function Navbar() {
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const go = (id: ChapterId) => (e: MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    lenis?.start(); // the open menu stops Lenis; scrollTo is ignored while stopped
    scrollToChapter(id, lenis);
  };

  // Menu open: stop smooth scroll, trap focus, close on Escape.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const menu = menuRef.current;
    const focusables = () => Array.from(menu?.querySelectorAll<HTMLElement>('a, button') ?? []);
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      lenis?.start();
      buttonRef.current?.focus({ preventScroll: true });
    };
  }, [open, lenis]);

  return (
    <>
      <header className="nav" data-nav>
        <a href="#hero" onClick={go('hero')} className="nav__mark" aria-label="OLEVS, back to the beginning">
          OLEVS
        </a>

        <nav aria-label="Chapters" className="hidden wide:block">
          <ul className="flex items-center gap-10">
            {navigation.map((item) => (
              <li key={item.target}>
                <a
                  href={`#${item.target}`}
                  onClick={go(item.target)}
                  className="nav__link t-label"
                  data-chapter-link={item.target}
                  aria-current="false"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={buttonRef}
          type="button"
          className="t-label wide:hidden flex items-center gap-3 py-3 text-bone"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span>{open ? 'Close' : 'Menu'}</span>
          <span className="flex w-6 flex-col gap-[5px]" aria-hidden="true">
            <span className="rule bg-bone" />
            <span className="rule w-3.5 self-end bg-gold" />
          </span>
        </button>
      </header>

      <div
        ref={menuRef}
        id="site-menu"
        className="menu wide:hidden"
        hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Chapters"
      >
        <nav aria-label="Chapters">
          <ul>
            {chapters.slice(1).map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} onClick={go(c.id)} className="menu__link">
                  <span className="t-index">{c.number}</span>
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="t-label self-start py-3 text-bone" onClick={() => setOpen(false)}>
          Close menu
        </button>
      </div>
    </>
  );
}
