import React, { useRef } from 'react';

import usePageSeo from '../hooks/usePageSeo';
import useHomeScroll from '../hooks/useHomeScroll';
import About from '../sections/About';
import FilmProgramme from '../sections/FilmProgramme';
import Home from '../sections/Home';
import Shop from '../sections/Shop';

const HomePage = () => {
  const page = useRef(null);
  usePageSeo({
    url: 'https://jackmillermedia.com/',
  });

  useHomeScroll(page);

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
