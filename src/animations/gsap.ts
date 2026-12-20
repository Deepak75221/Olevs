import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Mobile browsers resize the viewport as the address bar moves. Chapters are
// sized in lvh/vh, so recalculating on those resizes only causes jumps.
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: 'none' });

export { gsap, ScrollTrigger };
