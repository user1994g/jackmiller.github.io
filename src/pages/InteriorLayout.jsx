import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';


// Keep the same reading rhythm on every project. Only the opening and its
// still move; playback controls and in-page links never wait on a transition.
export const Interior = ({ children, className = '' }) => {
  const main = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = gsap.context(() => {
      const title = main.current.querySelector('h1');
      if (title) gsap.from(title, { y: 14, opacity: 0.4, duration: 0.58, ease: 'power3.out', clearProps: 'transform,opacity' });
      const portrait = main.current.querySelector('.edition-portrait img');
      if (portrait) gsap.from(portrait, { clipPath: 'inset(0 18% 0 0)', duration: 0.68, ease: 'power3.out', clearProps: 'clipPath' });
      const planes = main.current.querySelectorAll('.edition-cube path');
      if (planes.length) gsap.from(planes, { y: (i) => 110 - i * 11, duration: 0.75, stagger: 0.012, ease: 'power3.out' });
    }, main);
    return () => context.revert();
  }, []);

  return (
    <main id="main-content" ref={main} className={`folio-page ${className}`}>{children}</main>
  );
};

export const Opening = ({ title, label, children }) => (
  <header className="edition-opening studio-wrap">
    <div>
      <p className="edition-label">{label}</p>
      <h1>{title}</h1>
    </div>
    <div className="edition-intro">{children}</div>
  </header>
);

export const FilmCredits = ({ items }) => (
  <dl className="edition-credits" aria-label="Film facts">
    {items.map(([label, value]) => (
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    ))}
  </dl>
);
