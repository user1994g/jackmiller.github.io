import React, { useEffect, useRef } from 'react';

import usePageSeo from '../hooks/usePageSeo';
import About from '../sections/About';
import FilmProgramme from '../sections/FilmProgramme';
import Home from '../sections/Home';
import Shop from '../sections/Shop';

const HomePage = () => {
  const page = useRef(null);
  usePageSeo({
    url: 'https://jackmillermedia.com/',
  });

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The content starts visible. Add its one-time entrance as it crosses the viewport.
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('edition-in-view');
        observer.unobserve(target);
      }
    }, { threshold: .12 });
    page.current.querySelectorAll('.film-list > a, .edition-stills__spread figure, .edition-profile figure')
      .forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <main id="main-content" ref={page} className="App studio-page folio-home" role="main">
      <Home />
      <FilmProgramme />
      <Shop />
      <About />
    </main>
  );
};

export default HomePage;
