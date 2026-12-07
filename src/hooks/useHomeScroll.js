import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function useHomeScroll(ref) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 48rem)');
    let context;

    const configure = () => {
      context?.revert();
      context = undefined;
      if (reduced.matches) return;
      const wide = desktop.matches;
      context = gsap.context(() => {
        // Use stationary containers as triggers; leave the film player and all
        // click targets alone. Scrolling backwards winds the scenes back too.
        const scene = (trigger, start, end) => gsap.timeline({
          defaults: { duration: 1, ease: 'none' },
          scrollTrigger: { trigger, start, end, scrub: wide ? .3 : true },
        });
        const films = root.querySelector('.film-list');
        if (films) {
          const winding = scene(films, 'top bottom', 'bottom 30%');
          winding.fromTo(films.querySelectorAll('.programme-reels__wheel'),
            { rotation: 0, transformOrigin: '50% 50%' }, { rotation: 330 }, 0);
        }
        root.querySelectorAll('.film-list > a').forEach(row => {
          const shot = row.querySelector('.film-list__still');
          const credit = row.querySelector('.film-list__credit');
          const tl = scene(row, 'top 97%', 'top 52%');
          // Open the matte like a cinema shutter; the still itself never shrinks.
          tl.fromTo(shot, { clipPath: wide ? 'inset(17% 0% 17% 0%)' : 'inset(8% 0% 8% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.out' }, 0);
          tl.fromTo(credit, { x: wide ? 24 : 0, y: wide ? 0 : 8 }, { x: 0, y: 0 }, 0);
        });
        root.querySelectorAll('.edition-stills__spread figure, .edition-profile figure').forEach((print, i) => {
          const image = print.querySelector('img');
          const tl = scene(print, 'top 98%', 'top 56%');
          tl.fromTo(image, {
            y: wide ? 38 : 14, rotation: wide ? (i % 2 ? 1.6 : -1.6) : 0,
            transformOrigin: '50% 80%',
          }, { y: 0, rotation: 0, ease: 'power1.out' }, 0);
        });
      }, root);
    };

    configure();
    reduced.addEventListener('change', configure);
    desktop.addEventListener('change', configure);
    return () => {
      reduced.removeEventListener('change', configure);
      desktop.removeEventListener('change', configure);
      context?.revert();
    };
  }, [ref]);
}
