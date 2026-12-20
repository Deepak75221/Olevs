import { useEffect, useLayoutEffect, useState } from 'react';
import type Lenis from 'lenis';
import { ScrollTrigger } from './animations/gsap';
import { createLenis } from './animations/lenis';
import { trackActiveChapter } from './animations/navigation';
import { ChapterRail } from './components/ChapterRail';
import { CinematicVideo } from './components/CinematicVideo';
import { Navbar } from './components/Navbar';
import { LenisContext } from './hooks/useLenis';
import { useReducedMotion } from './hooks/useReducedMotion';
import { ArchitectureSection } from './sections/ArchitectureSection';
import { CaseSection } from './sections/CaseSection';
import { DialSection } from './sections/DialSection';
import { DurabilitySection } from './sections/DurabilitySection';
import { FinalHeroSection } from './sections/FinalHeroSection';
import { HeroSection } from './sections/HeroSection';
import { MovementSection } from './sections/MovementSection';

export default function App() {
  const reducedMotion = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  // Smooth scrolling only when motion is welcome; native scroll otherwise.
  useLayoutEffect(() => {
    if (reducedMotion) return;
    const { lenis: instance, destroy } = createLenis();
    setLenis(instance);
    return () => {
      destroy();
      setLenis(null);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const stop = trackActiveChapter();
    // Web fonts can change text heights; re-measure once they settle.
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return stop;
  }, [reducedMotion]);

  return (
    <LenisContext.Provider value={lenis}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <ChapterRail />
      {!reducedMotion && <CinematicVideo />}
      <main id="main" className="relative z-10">
        <HeroSection reducedMotion={reducedMotion} />
        <DialSection reducedMotion={reducedMotion} />
        <ArchitectureSection reducedMotion={reducedMotion} />
        <MovementSection reducedMotion={reducedMotion} />
        <CaseSection reducedMotion={reducedMotion} />
        <DurabilitySection reducedMotion={reducedMotion} />
        <FinalHeroSection reducedMotion={reducedMotion} />
      </main>
    </LenisContext.Provider>
  );
}
